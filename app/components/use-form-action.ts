"use client";

import { startTransition, useActionState, type FormEvent } from "react";
import { guardAction } from "../lib/guard-action";

/**
 * `useActionState` for a form that must keep what was typed: spread the second
 * value on the <form>. See guardAction for `check` and `offline`.
 *
 * It submits from onSubmit because React empties a form submitted through
 * `action`. The server renders the bare action, so that the form still posts
 * in a browser where scripts fail.
 */
export function useFormAction<S extends object>(
  action: (prev: S, form: FormData) => Promise<S>,
  initial: S,
  guards: Parameters<typeof guardAction<S>>[1],
) {
  const [state, dispatch, isPending] = useActionState<S, FormData>(
    (typeof window === "undefined" ? action : guardAction(action, guards)) as (
      prev: Awaited<S>,
      form: FormData,
    ) => Promise<S>,
    initial as Awaited<S>,
  );
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    startTransition(() => dispatch(form));
  };
  return [state as S, { action: dispatch, onSubmit }, isPending] as const;
}
