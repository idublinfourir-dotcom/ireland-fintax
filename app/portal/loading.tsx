"use client";

import { Spinner } from "../components/spinner";
import { useT } from "../components/locale-link";
import { accountMessages } from "../lib/messages/account";

export default function Loading() {
  const t = useT(accountMessages);
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-screen items-center justify-center bg-surface-muted"
    >
      <span className="flex items-center gap-3 text-sm font-medium text-muted">
        <Spinner className="h-5 w-5 text-primary-500" />
        {t.loading}
      </span>
    </div>
  );
}
