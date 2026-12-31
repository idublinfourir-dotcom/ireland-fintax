import { unstable_rethrow } from "next/navigation";

/** A form's server action as the browser should call it. `check` runs first
    and stops the call when it returns a state (null: nothing wrong). A call
    that fails on the way (no connection) becomes `offline(form)` instead of
    Next's error page. A redirect is Next throwing on purpose: it passes. */
export function guardAction<S>(
  action: (prev: S, form: FormData) => Promise<S>,
  { check, offline }: { check?: (form: FormData) => S | null; offline: (form: FormData) => S },
) {
  return async (prev: S, form: FormData): Promise<S> => {
    const problem = check?.(form);
    if (problem) return problem;
    try {
      return await action(prev, form);
    } catch (err) {
      unstable_rethrow(err);
      return offline(form);
    }
  };
}
