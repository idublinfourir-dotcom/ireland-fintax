"use client";

import Link from "../components/locale-link";
import { signup, type SignupState } from "./actions";
import { useFormAction } from "../components/use-form-action";
import { GoogleButton } from "../components/google-button";
import { useT } from "../components/locale-link";
import { accountMessages } from "../lib/messages/account";

const inputClasses =
  "w-full rounded-none border border-line bg-canvas px-4 py-3 text-[15px] text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-500";

const initialState: SignupState = {};
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const typed = (form: FormData) => ({
  email: String(form.get("email")).trim(),
  fullName: String(form.get("full_name")).trim(),
});

export function SignupForm({ googleEnabled }: { googleEnabled: boolean }) {
  const t = useT(accountMessages);
  const [state, formProps, isPending] = useFormAction(signup, initialState, {
    check: (form) => {
      const values = typed(form);
      if (values.fullName.length < 2) return { error: t.errors.tellName, values };
      return EMAIL_RE.test(values.email) ? null : { error: t.errors.emailInvalid, values };
    },
    offline: (form) => ({ error: t.errors.offline, values: typed(form) }),
  });

  if (state.checkEmail) {
    return (
      <div className="flex flex-col items-start gap-4">
        <span className="grid h-12 w-12 place-items-center rounded-none bg-navy-900 text-primary-300">
          <svg viewBox="0 0 20 20" fill="none" className="h-5 w-5" aria-hidden="true">
            <path
              d="M3 5l7 5 7-5M3 5v10h14V5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <h2 className="font-display text-2xl font-medium tracking-tight text-ink">
          {t.signup.checkTitle}
        </h2>
        <p className="text-[15px] leading-7 text-muted">
          {/* Deliberately the same sentence for all three outcomes: a new
              account, an existing unconfirmed one whose link was reissued, and
              an address that already has a confirmed account. Naming which of
              them happened told whoever typed the address whether it banks
              here, which is the same thing the old error message gave away.
              Whatever the reader needs to know is in the message itself, where
              only the address's owner can read it. */}
          {t.signup.sentTo.split("{email}").map((part, i) =>
            i === 0 ? (
              part
            ) : (
              <span key={i}>
                <span className="font-medium text-ink">{state.values?.email}</span>
                {part}
              </span>
            ),
          )}
        </p>
        {/* Said plainly because it is the most common outcome, not an edge
            case: a first message from a new sender, carrying a link, is
            exactly what a spam filter holds back. */}
        <p className="text-sm leading-6 text-muted">
          {t.signup.cantFind}
        </p>
        <Link
          href="/login"
          className="font-medium text-primary-500 transition-colors duration-200 hover:text-primary-600"
        >
          {t.signup.goToSignIn}
        </Link>
      </div>
    );
  }

  const values = state.values ?? {};

  return (
    <div className="flex flex-col gap-5">
      {state.error && (
        <p
          role="alert"
          className="rounded-none border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {state.error}
        </p>
      )}

      <GoogleButton enabled={googleEnabled} />

      <div className="flex items-center gap-3 text-xs font-medium uppercase tracking-wide text-muted">
        <span className="h-px flex-1 bg-line" />
        {t.or}
        <span className="h-px flex-1 bg-line" />
      </div>

      <form {...formProps} noValidate className="flex flex-col gap-5">
        <div>
          <label
            htmlFor="full_name"
            className="mb-1.5 block text-sm font-medium text-ink"
          >
            {t.signup.fullName}
          </label>
          <input
            id="full_name"
            name="full_name"
            type="text"
            autoComplete="name"
            required
            defaultValue={values.fullName}
            className={inputClasses}
            placeholder={t.signup.namePlaceholder}
          />
        </div>

        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-ink">
            {t.email}
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            defaultValue={values.email}
            className={inputClasses}
            placeholder={t.emailPlaceholder}
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-none bg-primary-500 px-7 text-sm font-semibold text-white transition-colors duration-200 hover:bg-primary-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-default disabled:opacity-60"
        >
          {isPending ? t.signup.creating : t.signup.create}
        </button>

        <p className="text-sm text-muted">
          {t.signup.haveAccount}{" "}
          <Link
            href="/login"
            className="font-medium text-primary-500 transition-colors duration-200 hover:text-primary-600"
          >
            {t.signup.signIn}
          </Link>
        </p>
        {/* A new tab, so that what is typed here stays. */}
        <Link
          href="/privacy"
          target="_blank"
          className="self-start text-xs text-muted underline underline-offset-2 transition-colors duration-200 hover:text-ink"
        >
          {t.signup.privacyLink}
        </Link>
      </form>
    </div>
  );
}
