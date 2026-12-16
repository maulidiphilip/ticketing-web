import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { TicketQr } from "@/components/ticket-qr";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { formatDateTime, isInPast } from "@/lib/format";
import { getMyTickets } from "@/lib/tickets";
import type { TicketStatus } from "@/lib/types";

const statusLabels: Record<TicketStatus, string> = {
  VALID: "Valid",
  CHECKED_IN: "Used",
  VOID: "Void",
};

async function TicketsList() {
  await connection();
  const tickets = await getMyTickets();

  if (tickets.length === 0) {
    return (
      <div className="flex flex-col items-start gap-3 text-sm">
        <p>
          You don&apos;t have any tickets yet. Tickets appear here once an order
          is paid.
        </p>
        <Link href="/" className={buttonVariants({ size: "sm" })}>
          Browse events
        </Link>
      </div>
    );
  }

  return (
    <ul className="grid gap-6 sm:grid-cols-2">
      {tickets.map((ticket) => {
        const started = isInPast(ticket.startsAt);
        return (
          <li
            key={ticket.id}
            className="flex flex-col gap-4 rounded-lg border p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">{ticket.eventTitle}</h2>
                <p className="text-sm">
                  {formatDateTime(ticket.startsAt)} (Malawi time)
                </p>
                <p className="text-sm">
                  {ticket.venue}, {ticket.city}
                </p>
              </div>
              <Badge
                variant={
                  ticket.status === "VALID"
                    ? "default"
                    : ticket.status === "CHECKED_IN"
                      ? "secondary"
                      : "outline"
                }
              >
                {statusLabels[ticket.status]}
              </Badge>
            </div>

            <p className="text-sm font-medium">
              {ticket.ticketTypeName} · ticket {ticket.itemIndex}
              {started && ticket.status === "VALID" && (
                <span className="ml-2 font-normal">(event has started)</span>
              )}
            </p>

            {ticket.status === "VALID" && (
              <div className="flex flex-col items-start gap-2">
                <TicketQr
                  code={ticket.code}
                  label={`QR code for your ${ticket.ticketTypeName} ticket to ${ticket.eventTitle}`}
                />
                <p className="text-xs">
                  Code, if the scanner can&apos;t read the QR:
                </p>
                <p className="font-mono text-xs break-all">{ticket.code}</p>
              </div>
            )}

            {ticket.status === "CHECKED_IN" && (
              <p className="text-sm">
                This ticket was used
                {ticket.checkedInAt
                  ? ` at ${formatDateTime(ticket.checkedInAt)}`
                  : ""}
                .
              </p>
            )}

            {ticket.status === "VOID" && (
              <p className="text-sm">
                This ticket is no longer valid and can&apos;t be used for entry.
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export default function TicketsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">My tickets</h1>
        <p className="mt-1 text-sm">
          Show the QR code at the door. Each ticket can be used once.
        </p>
      </div>
      <Suspense fallback={<p className="text-sm">Loading tickets…</p>}>
        <TicketsList />
      </Suspense>
    </div>
  );
}