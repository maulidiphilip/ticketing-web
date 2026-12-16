import Link from "next/link";
import { Suspense } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDateTime, formatMwk, orderStatusLabel } from "@/lib/format";
import { getMyOrders } from "@/lib/orders";

async function OrdersTable() {
  const orders = await getMyOrders();

  if (orders.length === 0) {
    return (
      <p className="text-sm">
        You haven&apos;t placed any orders yet.{" "}
        <Link href="/" className="underline">
          Browse events
        </Link>
      </p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Event</TableHead>
          <TableHead>Placed</TableHead>
          <TableHead>Total</TableHead>
          <TableHead>Status</TableHead>
          <TableHead />
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map((order) => (
          <TableRow key={order.id}>
            <TableCell className="font-medium">{order.eventTitle}</TableCell>
            <TableCell>{formatDateTime(order.createdAt)}</TableCell>
            <TableCell>{formatMwk(order.totalAmount)}</TableCell>
            <TableCell>
              <Badge
                variant={
                  order.status === "PAID"
                    ? "default"
                    : order.status === "PENDING"
                      ? "secondary"
                      : "outline"
                }
              >
                {orderStatusLabel(order.status)}
              </Badge>
            </TableCell>
            <TableCell>
              <Link href={`/orders/${order.id}`} className="underline">
                View
              </Link>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export default function OrdersPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">My orders</h1>
      <Suspense fallback={<p className="text-sm">Loading orders…</p>}>
        <OrdersTable />
      </Suspense>
    </div>
  );
}
