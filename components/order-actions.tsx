"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { cancelOrder, startPayment } from "@/lib/order-actions";

export function OrderActions({ orderId }: { orderId: string }) {
  const [error, setError] = useState<string | null>(null);
  const [redirecting, setRedirecting] = useState(false);
  const [pending, startTransition] = useTransition();
  const busy = pending || redirecting;

  function pay() {
    setError(null);
    startTransition(async () => {
      const result = await startPayment(orderId);
      if ("error" in result) {
        setError(result.error);
        return;
      }
      setRedirecting(true);
      window.location.assign(result.checkoutUrl);
    });
  }

  function cancel() {
    if (!window.confirm("Cancel this order and release your tickets?")) return;
    setError(null);
    startTransition(async () => {
      const result = await cancelOrder(orderId);
      if (result?.error) setError(result.error);
    });
  }

  return (
    <div className="flex flex-col gap-3">
      {error && (
        <p
          role="alert"
          className="rounded-md bg-red-100 px-3 py-2 text-sm text-red-900"
        >
          {error}
        </p>
      )}
      <div className="flex gap-3">
        <Button onClick={pay} disabled={busy} className="h-11">
          {redirecting
            ? "Opening payment page…"
            : pending
              ? "Please wait…"
              : "Pay now"}
        </Button>
        <Button variant="outline" onClick={cancel} disabled={busy} className="h-11">
          Cancel order
        </Button>
      </div>
    </div>
  );
}