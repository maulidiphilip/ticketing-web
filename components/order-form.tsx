"use client";

import { useState, useTransition } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatMwk } from "@/lib/format";
import { createOrder } from "@/lib/order-actions";

type Option = {
  id: string;
  name: string;
  price: number;
  quantityAvailable: number;
};

const MAX_PER_TYPE = 10;
const MAX_LINES = 5;

export function OrderForm({
  eventId,
  ticketTypes,
}: {
  eventId: string;
  ticketTypes: Option[];
}) {
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const selected = ticketTypes.filter((t) => (quantities[t.id] ?? 0) > 0);
  const total = selected.reduce(
    (sum, t) => sum + t.price * (quantities[t.id] ?? 0),
    0,
  );
  const ticketCount = selected.reduce(
    (sum, t) => sum + (quantities[t.id] ?? 0),
    0,
  );
  const canAddNewLine = selected.length < MAX_LINES;

  function change(id: string, delta: number, max: number) {
    setQuantities((previous) => {
      const next = Math.min(max, Math.max(0, (previous[id] ?? 0) + delta));
      return { ...previous, [id]: next };
    });
  }

  function handleSubmit() {
    setError(null);
    const items = selected.map((t) => ({
      ticketTypeId: t.id,
      quantity: quantities[t.id] ?? 0,
    }));
    startTransition(async () => {
      const result = await createOrder(eventId, items);
      if (result?.error) setError(result.error);
    });
  }

  return (
    <div className="flex max-w-xl flex-col gap-4">
      <ul className="flex flex-col gap-3">
        {ticketTypes.map((t) => {
          const quantity = quantities[t.id] ?? 0;
          const max = Math.min(MAX_PER_TYPE, t.quantityAvailable);
          const soldOut = t.quantityAvailable <= 0;
          const plusDisabled =
            pending || quantity >= max || (quantity === 0 && !canAddNewLine);

          return (
            <li
              key={t.id}
              className="flex items-center justify-between gap-4 rounded-lg border p-4"
            >
              <div>
                <p className="font-medium">{t.name}</p>
                <p className="text-sm">{formatMwk(t.price)}</p>
                {!soldOut && (
                  <p className="text-xs">{t.quantityAvailable} available</p>
                )}
              </div>

              {soldOut ? (
                <Badge variant="outline">Sold out</Badge>
              ) : (
                <div className="flex items-center gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    aria-label={`Remove one ${t.name} ticket`}
                    disabled={pending || quantity === 0}
                    onClick={() => change(t.id, -1, max)}
                  >
                    −
                  </Button>
                  <span
                    className="w-6 text-center text-lg font-semibold"
                    aria-live="polite"
                  >
                    {quantity}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    aria-label={`Add one ${t.name} ticket`}
                    disabled={plusDisabled}
                    onClick={() => change(t.id, 1, max)}
                  >
                    +
                  </Button>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {error && (
        <p
          role="alert"
          className="rounded-md bg-red-100 px-3 py-2 text-sm text-red-900"
        >
          {error}
        </p>
      )}

      <div className="flex flex-col gap-2">
        <p className="text-sm">
          {ticketCount === 0
            ? "Choose how many tickets you want."
            : `${ticketCount} ticket${ticketCount === 1 ? "" : "s"} · ${formatMwk(total)}`}
        </p>
        <Button
          type="button"
          onClick={handleSubmit}
          disabled={pending || ticketCount === 0}
          className="h-11"
        >
          {pending ? "Reserving…" : "Reserve tickets"}
        </Button>
        <p className="text-xs">
          Reserved tickets are held for 15 minutes while you pay.
        </p>
      </div>
    </div>
  );
}
