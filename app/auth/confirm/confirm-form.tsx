"use client";

import { confirmEmailAction, type ConfirmState } from "./actions";
import { useFormAction } from "../../components/use-form-action";
import { validatePassword } from "../../lib/account-validation";
import { PasswordInput } from "../../components/password-input";
import { useT } from "../../components/locale-link";
import { accountMessages } from "../../lib/messages/account";

const initialState: ConfirmState = {};

export function ConfirmForm({ token, next }: { token: string; next?: string }) {
  const t = useT(accountMessages);
  const [state, formProps, isPending] = useFormAction(confirmEmailAction, initialState, {
    check: (form) => {
      const password = String(form.get("password"));
      const error = validatePassword(password, password, t.errors);
      return error ? { error } : null;
    },
    offline: () => ({ error: t.errors.offline }),
  });

  return (
    <form {...formProps} noValidate className="flex flex-col gap-5">
      {state.error && (
        <p
          role="alert"
          className="rounded-none border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {state.error}
        </p>
      )}
      <input type="hidden" name="token" value={token} />
      {next && <input type="hidden" name="next" value={next} />}
      <p className="text-sm text-ink">
        Choose a password to finish setting up your account. You will be signed in straight away.
      </p>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-ink">
          {t.password}{" "}
          <span className="font-normal text-muted">{t.signup.passwordHint}</span>
        </label>
        <PasswordInput
          id="password"
          name="password"
          autoComplete="new-password"
          minLength={8}
        />
      </div>
      <button
        type="submit"
        disabled={isPending}
        className="inline-flex h-12 cursor-pointer items-center justify-center rounded-none bg-primary-500 px-7 text-sm font-semibold text-white transition-colors duration-200 hover:bg-primary-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-default disabled:opacity-60"
      >
        {isPending ? "Confirming…" : "Confirm my email"}
      </button>
    </form>
  );
}
