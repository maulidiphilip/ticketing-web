"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { ApiError, apiFetch } from "@/lib/api";
import { getSession } from "@/lib/session";
import type { Order, PaymentStart } from "@/lib/types";

export type ActionResult = { error?: string };
export type StartPaymentResult = { checkoutUrl: string } | { error: string };

const orderSchema = z.object({
  eventId: z.guid(),
  items: z
    .array(
      z.object({
        ticketTypeId: z.guid(),
        quantity: z.number().int().min(1).max(10),
      }),
    )
    .min(1)
    .max(5),
});

const idSchema = z.guid();

function loginUrl(nextPath: string): string {
  return `/login?next=${encodeURIComponent(nextPath)}`;
}

function isHttps(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export async function createOrder(
  eventId: string,
  items: { ticketTypeId: string; quantity: number }[],
): Promise<ActionResult> {
  const parsed = orderSchema.safeParse({ eventId, items });
  if (!parsed.success) {
    return {
      error:
        "Choose between 1 and 5 ticket types, with 1 to 10 tickets of each.",
    };
  }

  const session = await getSession();
  if (!session) redirect(loginUrl(`/events/${parsed.data.eventId}`));

  let order: Order;
  try {
    order = await apiFetch<Order>("/api/orders", {
      method: "POST",
      token: session.accessToken,
      body: parsed.data,
    });
  } catch (e) {
    if (e instanceof ApiError) {
      if (e.status === 401) redirect(loginUrl(`/events/${parsed.data.eventId}`));
      if (e.status === 404) return { error: "This event could not be found." };
      return { error: e.message };
    }
    throw e;
  }

  redirect(`/orders/${order.id}`);
}

export async function cancelOrder(orderId: string): Promise<ActionResult> {
  const id = idSchema.safeParse(orderId);
  if (!id.success) return { error: "Order not found." };

  const session = await getSession();
  if (!session) redirect(loginUrl(`/orders/${id.data}`));

  try {
    await apiFetch<Order>(`/api/orders/${id.data}/cancel`, {
      method: "POST",
      token: session.accessToken,
    });
  } catch (e) {
    if (e instanceof ApiError) {
      if (e.status === 401) redirect(loginUrl(`/orders/${id.data}`));
      if (e.status === 404) return { error: "Order not found." };
      return { error: e.message };
    }
    throw e;
  }

  redirect(`/orders/${id.data}`);
}

export async function startPayment(
  orderId: string,
): Promise<StartPaymentResult> {
  const id = idSchema.safeParse(orderId);
  if (!id.success) return { error: "Order not found." };

  const session = await getSession();
  if (!session) redirect(loginUrl(`/orders/${id.data}`));

  try {
    const payment = await apiFetch<PaymentStart>(`/api/orders/${id.data}/pay`, {
      method: "POST",
      token: session.accessToken,
    });
    if (!isHttps(payment.checkoutUrl)) {
      return { error: "The payment page could not be opened. Please try again." };
    }
    return { checkoutUrl: payment.checkoutUrl };
  } catch (e) {
    if (e instanceof ApiError) {
      if (e.status === 401) redirect(loginUrl(`/orders/${id.data}`));
      if (e.status === 404) return { error: "Order not found." };
      if (e.status === 502) {
        return {
          error:
            "The payment provider could not be reached. Please try again in a moment.",
        };
      }
      return { error: e.message };
    }
    throw e;
  }
}