import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import { verifyPayment } from "@/lib/payment";

type SearchParams = Promise<{ tx_ref?: string | string[] }>;

function Notice({
  tone,
  title,
  children,
}: {
  tone: "good" | "wait" | "bad";
  title: string;
  children: ReactNode;
}) {
  const styles = {
    good: "border-green-700 bg-green-100 text-green-950",
    wait: "border-amber-700 bg-amber-100 text-amber-950",
    bad: "border-red-700 bg-red-100 text-red-950",
  }[tone];

  return (
    <div className={`max-w-xl rounded-lg border-2 p-5 ${styles}`}>
      <p className="text-xl font-semibold">{title}</p>
      <div className="mt-2 flex flex-col gap-3 text-sm">{children}</div>
    </div>
  );
}

async function PaymentResult({ searchParams }: { searchParams: SearchParams }) {
  const { tx_ref } = await searchParams;
  const txRef = typeof tx_ref === "string" ? tx_ref.trim() : "";

  if (!txRef) {
    return (
      <Notice tone="wait" title="No payment reference found">
        <p>
          If you cancelled the payment, nothing was charged. You can check your
          orders to try again.
        </p>
        <Link href="/orders" className={buttonVariants({ size: "sm" })}>
          My orders
        </Link>
      </Notice>
    );
  }

  const result = await verifyPayment(txRef);

  if (result.kind === "unknown") {
    return (
      <Notice tone="bad" title="We don't recognise this payment">
        <p>Check your orders to see where things stand.</p>
        <Link href="/orders" className={buttonVariants({ size: "sm" })}>
          My orders
        </Link>
      </Notice>
    );
  }

  if (result.kind === "unavailable") {
    return (
      <Notice tone="wait" title="We couldn't check your payment right now">
        <p>
          This is usually temporary. If you paid, your order will be confirmed
          automatically within a few minutes.
        </p>
        <div className="flex gap-3">
          <Link
            href={`/payment/return?tx_ref=${encodeURIComponent(txRef)}`}
            className={buttonVariants({ size: "sm" })}
          >
            Check again
          </Link>
          <Link
            href="/orders"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            My orders
          </Link>
        </div>
      </Notice>
    );
  }

  const { orderId, orderStatus, paymentStatus } = result.payment;

  if (orderStatus === "PAID") {
    return (
      <Notice tone="good" title="Payment received">
        <p>Thank you. Your tickets have been issued.</p>
        <Link href={`/orders/${orderId}`} className={buttonVariants({ size: "sm" })}>
          View my order
        </Link>
      </Notice>
    );
  }

  if (paymentStatus === "NEEDS_REFUND") {
    return (
      <Notice tone="bad" title="We received your payment but couldn't use it">
        <p>
          The order was no longer available (for example, it was cancelled or
          expired). Please contact the organizer and quote this reference:{" "}
          <span className="font-mono">{txRef}</span>
        </p>
        <Link
          href="/orders"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          My orders
        </Link>
      </Notice>
    );
  }

  if (paymentStatus === "FAILED") {
    return (
      <Notice tone="bad" title="The payment did not go through">
        <p>You haven&apos;t been charged for this attempt.</p>
        <Link href={`/orders/${orderId}`} className={buttonVariants({ size: "sm" })}>
          Back to my order
        </Link>
      </Notice>
    );
  }

  return (
    <Notice tone="wait" title="Waiting for confirmation">
      <p>
        We haven&apos;t received confirmation yet. This can take a minute, and
        we keep checking automatically.
      </p>
      <div className="flex gap-3">
        <Link
          href={`/payment/return?tx_ref=${encodeURIComponent(txRef)}`}
          className={buttonVariants({ size: "sm" })}
        >
          Check again
        </Link>
        <Link
          href={`/orders/${orderId}`}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          View my order
        </Link>
      </div>
    </Notice>
  );
}

export default function PaymentReturnPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Payment</h1>
      <Suspense fallback={<p className="text-sm">Checking your payment…</p>}>
        <PaymentResult searchParams={searchParams} />
      </Suspense>
    </div>
  );
}