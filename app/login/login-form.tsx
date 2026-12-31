"use client";

import Link from "../components/locale-link";
import { login, type AuthState } from "./actions";
import { useFormAction } from "../components/use-form-action";
import { PasswordInput } from "../components/password-input";
import { GoogleButton } from "../components/google-button";
import { useT } from "../components/locale-link";
import { accountMessages } from "../lib/messages/account";

const inputClasses =
  "w-full rounded-none border border-line bg-canvas px-4 py-3 text-[15px] text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-500";

const initialState: AuthState = {};
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginForm({
  next,
  notice,
  googleEnabled,
}: {
  next?: string;
  notice?: string;
  googleEnabled: boolean;
}) {
  const t = useT(accountMessages);
  const [state, formProps, isPending] = useFormAction(login, initialState, {
    check: (form) => {
      const values = { email: String(form.get("email")).trim() };
      if (!values.email || !form.get("password")) return { error: t.errors.enterBoth, values };
      return EMAIL_RE.test(values.email) ? null : { error: t.errors.emailInvalid, values };
    },
    offline: (form) => ({ error: t.errors.offline, values: { email: String(form.get("email")) } }),
  });
  const email = state.values?.email ?? "";

  return (
    <div className="flex flex-col gap-5">
      {notice && (
        <p className="rounded-none border border-primary-300 bg-primary-50 px-4 py-3 text-sm text-primary-600">
          {notice}
        </p>
      )}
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
        <input type="hidden" name="next" value={next ?? ""} />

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
            defaultValue={email}
            className={inputClasses}
            placeholder={t.emailPlaceholder}
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1.5 block text-sm font-medium text-ink"
          >
            {t.password}
          </label>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-none bg-primary-500 px-7 text-sm font-semibold text-white transition-colors duration-200 hover:bg-primary-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-default disabled:opacity-60"
        >
          {isPending ? t.login.signingIn : t.login.signIn}
        </button>

        {/* Both entry points live in this footer row. "Forgot your password?"
            is deliberately NOT beside the password label: there it competes
            with the label for attention and gets clicked by people who have
            simply mistyped. */}
        <div className="flex flex-col gap-1.5 text-sm text-muted">
          <p>
            {t.login.newHere}{" "}
            <Link
              href="/signup"
              className="font-medium text-primary-500 transition-colors duration-200 hover:text-primary-600"
            >
              {t.login.createAccount}
            </Link>
          </p>
          <p>
            <Link
              href="/forgot-password"
              className="font-medium text-primary-500 transition-colors duration-200 hover:text-primary-600"
            >
              {t.login.forgot}
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
}
