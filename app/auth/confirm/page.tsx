import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Container, PageHero } from "../../components/ui";
import { ConfirmForm } from "./confirm-form";

export const metadata: Metadata = {
  title: "Confirm your email",
  robots: { index: false, follow: false },
  // The address carries the token: leaving this page by any link must not
  // pass it on as a referrer (to analytics, or to another site).
  referrer: "no-referrer",
};

/* The signup email links here with a single-use `token`. Opening the link
   spends nothing: the token is redeemed only when the form posts it with a
   password (see ./actions.ts), so a mail scanner that opens links in advance
   cannot use it up. English only, like the email that links here. */

export default async function ConfirmEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; next?: string }>;
}) {
  const { token, next } = await searchParams;
  if (!token) {
    console.error("[auth] confirm: opened with no token");
    redirect("/login?notice=confirm");
  }

  return (
    <>
      <PageHero
        eyebrow="Your account"
        title="Confirm your email."
        lede="Choose a password and your account is ready."
        image="tower"
      />
      <Container className="py-16 sm:py-20">
        <div className="mx-auto max-w-md rounded-none border border-line bg-surface p-6 shadow-sm shadow-navy-900/5 sm:p-8">
          <ConfirmForm token={token} next={next} />
        </div>
      </Container>
    </>
  );
}
