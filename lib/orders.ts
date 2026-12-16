import "server-only";
import { redirect } from "next/navigation";
import { ApiError, apiFetch } from "@/lib/api";
import { getSession } from "@/lib/session";
import type { Order } from "@/lib/types";

function loginUrl(nextPath: string): string {
  return `/login?next=${encodeURIComponent(nextPath)}`;
}

export async function getMyOrders(): Promise<Order[]> {
  const session = await getSession();
  if (!session) redirect(loginUrl("/orders"));

  try {
    return await apiFetch<Order[]>("/api/orders", {
      token: session.accessToken,
    });
  } catch (e) {
    if (e instanceof ApiError && e.status === 401)
      redirect(loginUrl("/orders"));
    throw e;
  }
}

// Returns null when the order does not exist or is not the caller's.
export async function getOrder(id: string): Promise<Order | null> {
  const nextPath = `/orders/${id}`;
  const session = await getSession();
  if (!session) redirect(loginUrl(nextPath));

  try {
    return await apiFetch<Order>(`/api/orders/${id}`, {
      token: session.accessToken,
    });
  } catch (e) {
    if (e instanceof ApiError) {
      if (e.status === 401) redirect(loginUrl(nextPath));
      if (e.status === 404 || e.status === 400) return null;
    }
    throw e;
  }
}
