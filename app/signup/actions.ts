"use server";

import { headers } from "next/headers";
import { after } from "next/server";
import { ObjectId } from "mongodb";
import { usersCollection, type UserDoc } from "../lib/collections";
import { allowPublicAction } from "../lib/rate-limit";
import { createVerificationToken } from "../lib/auth/tokens";
import {
  isAuthConfigured,
  isGoogleEnabled,
  isSignupEmailConfigured,
  roleForEmail,
} from "../lib/auth/config";
import { sendMail } from "../lib/mailer";
import {
  confirmHtml,
  confirmSubject,
  confirmText,
} from "../lib/signup-email";
import {
  existingAccountHtml,
  existingAccountSubject,
  existingAccountText,
} from "../lib/signup-existing-email";
import { resolveEmailOrigin } from "../lib/site-origin";
import { site } from "../lib/content";
import { getT } from "../lib/messages";
import { accountMessages } from "../lib/messages/account";

export interface SignupState {
  error?: string;
  /** Every address that got as far as the lookup ends here, whether an account
      was created, an existing unconfirmed one had its link reissued, or a
      confirmed one was told by email that it already exists. The three are
      deliberately indistinguishable: see the note on `signup`. */
  checkEmail?: boolean;
  values?: { email?: string; fullName?: string };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Where the confirmation link points. AUTH_URL wins when it is set, so a
    deployed link always carries the canonical host; the Origin header is the
    local fallback. See resolveEmailOrigin for why that order and not the
    reverse. */
async function siteOrigin(): Promise<string> {
  const headerStore = await headers();
  return resolveEmailOrigin({
    configured: process.env.AUTH_URL,
    originHeader: headerStore.get("origin"),
    fallback: site.url,
  });
}

/**
 * Issue a confirmation token and email the link.
 *
 * Best-effort, like every other mail this app sends: a failure is logged and
 * the caller still reports "check your email", because the alternative is
 * leaving a half-created account behind with no way to finish. The user can
 * submit the form again to get a fresh link.
 */
async function sendConfirmationEmail(
  userId: ObjectId,
  email: string,
  fullName: string,
): Promise<void> {
  const token = await createVerificationToken(userId);
  const origin = await siteOrigin();

  const input = {
    name: fullName,
    verifyUrl: `${origin}/auth/confirm?token=${token}`,
    firmName: site.name,
  };

  await sendMail({
    to: email,
    subject: confirmSubject(),
    html: confirmHtml(input),
    text: confirmText(input),
    logPrefix: "[signup]",
  });
}

/**
 * Tell the address itself that it already has an account.
 *
 * The form cannot say this, so the detail goes where only the owner can read
 * it. They submitted a signup form and are owed an explanation for why no
 * confirmation link came.
 *
 * Best-effort, like the confirmation link: the caller shows the same screen
 * either way, because a visible send failure would confirm the address exists
 * just as loudly as the old error message did.
 */
async function sendExistingAccountEmail(
  email: string,
  name: string,
): Promise<void> {
  const origin = await siteOrigin();
  const input = {
    name,
    loginUrl: `${origin}/login`,
    resetUrl: `${origin}/forgot-password`,
    firmName: site.name,
  };

  await sendMail({
    to: email,
    subject: existingAccountSubject(),
    html: existingAccountHtml(input),
    text: existingAccountText(input),
    logPrefix: "[signup]",
  });
}

type ExistingAccount = Pick<UserDoc, "_id" | "name" | "emailVerified">;

/**
 * The half of a signup that depends on whether the address is known. Runs
 * after the response, so a failure is logged and never shown.
 */
async function completeSignup(
  existing: ExistingAccount | null,
  email: string,
  fullName: string,
): Promise<void> {
  try {
    /* Already registered and confirmed. No second account, and the form says
       nothing about it: the old "an account with this email already exists"
       answered a stranger's question about who banks with this firm. The real
       owner is told the same thing by email, where only they can read it. */
    if (existing?.emailVerified) {
      await sendExistingAccountEmail(email, existing.name ?? fullName);
      return;
    }

    /* Registered but never confirmed. Only the link is reissued, which is what
       the real owner needs when the first message went to spam. The name and
       any password hash from before stay ALONE: whoever posts this form has
       not proved they own the address. */
    if (existing) {
      await sendConfirmationEmail(existing._id, email, existing.name ?? fullName);
      return;
    }

    const userId = new ObjectId();
    const users = await usersCollection();
    await users.insertOne({
      _id: userId,
      name: fullName,
      email,
      // Confirmation is a security boundary: guest enquiries may only be
      // claimed once this address has been proved, and `authorize` refuses to
      // sign in an account where this is still null.
      emailVerified: null,
      image: null,
      role: roleForEmail(email),
      // Chosen on /auth/confirm by whoever holds the emailed link, never here:
      // a password typed into this form could be a stranger's.
      passwordHash: null,
      createdAt: new Date(),
    });

    await sendConfirmationEmail(userId, email, fullName);
  } catch (err) {
    // 11000 = duplicate key: two signups for the same address raced and the
    // unique index caught the loser. The winner's confirmation email is out.
    if ((err as { code?: number } | null)?.code === 11000) return;
    console.error("[signup] could not create the account:", err);
  }
}

export async function signup(
  _prev: SignupState,
  formData: FormData,
): Promise<SignupState> {
  const t = (await getT(accountMessages)).errors;
  // Capped: the name rides in the session cookie and the admin inbox.
  const fullName = String(formData.get("full_name") ?? "").trim().slice(0, 120);
  const email = String(formData.get("email") ?? "").trim();
  const values = { email, fullName };

  if (fullName.length < 2) return { error: t.tellName, values };
  if (!EMAIL_RE.test(email) || email.length > 254)
    return { error: t.emailInvalid, values };

  if (!isAuthConfigured()) return { error: t.notConfigured, values };

  /* Refuse before writing anything. The confirmation link is the second half
     of this flow, not a nicety: without it the account is created, cannot be
     confirmed, and therefore can never sign in: while the form cheerfully
     says "check your email". Better to say so than to leave a dead account
     behind and blame the user's inbox. */
  if (!isSignupEmailConfigured()) {
    return {
      error: isGoogleEnabled()
        ? t.signupNoEmailGoogle
        : t.signupNoEmail,
      values,
    };
  }

  const allowed = await allowPublicAction({
    action: "signup",
    identity: email,
    ip: { max: 5, windowSeconds: 60 * 60 },
    identityLimit: { max: 3, windowSeconds: 60 * 60 },
  });
  if (!allowed) {
    return {
      error:
        t.tooManySignups,
      values,
    };
  }

  // Emails are stored lowercased: the unique index on them is the account
  // boundary, and Auth.js' adapter looks accounts up by exact match.
  const normalisedEmail = email.toLowerCase();

  /* The lookup is the only thing the visitor waits for, and it is the same for
     every address. Everything that differs (a new account, a fresh link, a
     note to a confirmed one) runs after the response is sent, so neither the
     message nor the clock says which case it was. */
  let existing: ExistingAccount | null;
  try {
    const users = await usersCollection();
    existing = await users.findOne(
      { email: normalisedEmail },
      { projection: { name: 1, emailVerified: 1 } },
    );
  } catch (err) {
    console.error("[signup] could not read the accounts:", err);
    return { error: t.signupFailed, values };
  }

  after(() => completeSignup(existing, normalisedEmail, fullName));
  return { checkEmail: true, values };
}
