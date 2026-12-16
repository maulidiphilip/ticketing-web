import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Countdown } from "@/components/countdown";
import { OrderActions } from "@/components/order-actions";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDateTime, formatMwk, orderStatusLabel } from "@/lib/format";
import { getOrder } from "@/lib/orders";

async function OrderDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await getOrder(id);
  if (!order) notFound();

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <div>
        <Link href="/orders" className="text-sm underline">
          ← My orders
        </Link>
        <h1 className="mt-2 text-2xl font-semibold">{order.eventTitle}</h1>
        <div className="mt-2 flex items-center gap-3 text-sm">
          <Badge variant={order.status === "PAID" ? "default" : "secondary"}>
            {orderStatusLabel(order.status)}
          </Badge>
          <span>Placed {formatDateTime(order.createdAt)}</span>
        </div>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Ticket</TableHead>
            <TableHead>Price</TableHead>
            <TableHead>Qty</TableHead>
            <TableHead>Subtotal</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {order.items.map((item) => (
            <TableRow key={item.ticketTypeId}>
              <TableCell className="font-medium">{item.ticketTypeName}</TableCell>
              <TableCell>{formatMwk(item.unitPrice)}</TableCell>
              <TableCell>{item.quantity}</TableCell>
              <TableCell>{formatMwk(item.lineTotal)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <p className="text-lg font-semibold">
        Total: {formatMwk(order.totalAmount)}
      </p>

      {order.status === "PENDING" && (
        <div className="flex flex-col gap-4 rounded-lg border p-4">
          <Countdown expiresAt={order.expiresAt} />
          <OrderActions orderId={order.id} />
        </div>
      )}

      {order.status === "PAID" && (
        <div className="rounded-lg border-2 border-green-700 bg-green-100 p-4 text-green-950">
          <p className="text-lg font-semibold">Payment received</p>
          <p className="mt-1 text-sm">
            Your tickets have been issued for this order.
          </p>
          <Link
            href="/tickets"
            className={`${buttonVariants({ size: "sm" })} mt-3`}
          >
            View my tickets
          </Link>
        </div>
      )}

      {(order.status === "CANCELLED" || order.status === "EXPIRED") && (
        <div className="rounded-lg border p-4 text-sm">
          <p>
            {order.status === "CANCELLED"
              ? "This order was cancelled and the tickets were released."
              : "The hold on these tickets ran out and they were released."}
          </p>
          <Link
            href={`/events/${order.eventId}`}
            className="mt-2 inline-block underline"
          >
            Go back to the event to order again
          </Link>
        </div>
      )}
    </div>
  );
}

export default function OrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<p className="text-sm">Loading order…</p>}>
      <OrderDetails params={params} />
    </Suspense>
  );
}