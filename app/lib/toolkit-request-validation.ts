/* Field checks for the "Request a copy" form (toolkits/actions.ts). Pure, so
   the tests reach them without the server. An error is a key of
   toolkitMessages.errors. */

import type { ToolkitMessages } from "./messages/toolkits.ts";

export type RequestFields = Record<"name" | "phone" | "email" | "website" | "purpose", string>;
export type RequestErrors = Partial<Record<keyof RequestFields, keyof ToolkitMessages["errors"]>>;

/* Permissive on purpose: the real test of an address is whether mail arrives.
   This rejects obvious nonsense, and the characters that would add a tag or a
   second recipient to the admin's mailto link. */
const EMAIL_RE = /^[^\s@<>?&,;%]+@[^\s@<>?&,;%]+\.[^\s@<>?&,;%]{2,}$/;
/* Digits, spaces and the usual punctuation; at least 7 digits once stripped. */
const PHONE_RE = /^[+()\d][\d\s().-]{5,}$/;
/* The start of a tag; "< 85,000" is ordinary text. */
const TAG_RE = /<[a-z/!?]/i;

const LIMITS = { name: 120, phone: 40, email: 254, website: 200, purpose: 1000 };

/**
 * Normalise an organisation website. People type "acme.ie" far more often than
 * "https://acme.ie", so the scheme is optional on the way in and always present
 * on the way out. Only http(s) is ever returned: the admin list renders this
 * as a clickable link, so a `javascript:` or `data:` value must never survive.
 * Returns null when it is not a usable address.
 */
function normaliseWebsite(raw: string): string | null {
  const withScheme = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  let url: URL;
  try {
    url = new URL(withScheme);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  // A bare word ("acme") is a typo rather than a site: require a dotted host.
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(url.hostname)) return null;

  return url.toString();
}

/** Phone and website are optional: empty passes, anything typed is checked. */
export function validateToolkitRequest(raw: RequestFields): {
  errors: RequestErrors;
  values: RequestFields;
} {
  const name = raw.name.trim();
  const phone = raw.phone.trim();
  const email = raw.email.trim();
  let website = raw.website.trim();
  const purpose = raw.purpose.trim();
  const errors: RequestErrors = {};

  if (!name) errors.name = "nameMissing";
  else if (name.length > LIMITS.name) errors.name = "nameLong";
  else if (TAG_RE.test(name)) errors.name = "plainText";

  if (phone.length > LIMITS.phone) errors.phone = "phoneLong";
  else if (phone && (!PHONE_RE.test(phone) || phone.replace(/\D/g, "").length < 7))
    errors.phone = "phoneInvalid";

  if (!email) errors.email = "emailMissing";
  else if (email.length > LIMITS.email) errors.email = "emailLong";
  else if (!EMAIL_RE.test(email)) errors.email = "emailInvalid";

  if (website.length > LIMITS.website) errors.website = "websiteLong";
  else if (website) {
    const parsed = normaliseWebsite(website);
    if (parsed) website = parsed;
    else errors.website = "websiteInvalid";
  }

  if (!purpose) errors.purpose = "purposeMissing";
  else if (purpose.length > LIMITS.purpose) errors.purpose = "purposeLong";
  else if (TAG_RE.test(purpose)) errors.purpose = "plainText";

  return { errors, values: { name, phone, email, website, purpose } };
}
