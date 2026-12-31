"use server";

/* "Request a copy" on the Founders Hub.

   A visitor fills in the form and we record who they are and what they want.
   Nothing is emailed automatically: a team member reads the request in
   /admin/toolkits and sends the file by hand, then marks it sent.

   Deliberately public (no auth). Abuse is bounded per address AND per IP, and
   the request only ever records what was typed in. */

import { revalidatePath } from "next/cache";
import { findRequestableResourceBySlug } from "../lib/toolkit-content";
import { createRequest } from "../lib/toolkit-requests";
import { validateToolkitRequest } from "../lib/toolkit-request-validation";
import { allowPublicAction } from "../lib/rate-limit";
import { getT } from "../lib/messages";
import { toolkitMessages } from "../lib/messages/toolkits";

export interface RequestState {
  status: "idle" | "sent" | "error";
  message?: string;
  /** Field-level errors, keyed by input name, so each one renders in place. */
  errors?: Record<string, string>;
}

export async function submitResourceRequestAction(
  _prev: RequestState,
  formData: FormData,
): Promise<RequestState> {
  const slug = String(formData.get("slug") ?? "").trim();
  const field = (key: string) => String(formData.get(key) ?? "");
  const { errors: failed, values } = validateToolkitRequest({
    name: field("name"),
    phone: field("phone"),
    email: field("email"),
    website: field("website"),
    purpose: field("purpose"),
  });

  const t = (await getT(toolkitMessages)).errors;
  const errors = Object.fromEntries(Object.entries(failed).map(([key, code]) => [key, t[code]]));

  if (Object.keys(errors).length > 0) {
    return { status: "error", message: t.checkFields, errors };
  }

  // Resolve the slug server-side rather than trusting a posted title.
  const resource = findRequestableResourceBySlug(slug);
  if (!resource) {
    return {
      status: "error",
      message: t.gone,
    };
  }

  /* Capped per address and per IP, using the same helper as the contact form
     and signup. Counting only by address, which is what this did, bounded
     nothing: the address is chosen by whoever is submitting, so varying it
     made the limit disappear entirely. The IP axis is the one that actually
     costs an abuser something.

     Fails open on purpose. Nothing here is a credential, so a transient
     database fault should cost a few spare rows rather than turn away
     genuine requests. */
  const allowed = await allowPublicAction({
    action: "toolkit-request",
    identity: values.email,
    ip: { max: 20, windowSeconds: 60 * 60 },
    identityLimit: { max: 5, windowSeconds: 60 * 60 },
  });
  if (!allowed) {
    return {
      status: "error",
      message: t.rateLimited,
    };
  }

  try {
    await createRequest({
      resourceTitle: resource.title,
      ...values,
    });
  } catch (err) {
    console.error("[toolkits] could not record request:", err);
    return {
      status: "error",
      message: t.saveFailed,
    };
  }

  revalidatePath("/admin/toolkits");
  return { status: "sent" };
}
