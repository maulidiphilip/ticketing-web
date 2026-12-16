import "server-only";
import { redirect } from "next/navigation";
import { ApiError, apiFetch } from "@/lib/api";
import { getSession } from "@/lib/session";
import type { Ticket } from "@/lib/types";

const LOGIN_URL = `/login?next=${encodeURIComponent("/tickets")}`;

// All of the caller's tickets, sorted by event date.
export async function getMyTickets(): Promise<Ticket[]> {
  const session = await getSession();
  if (!session) redirect(LOGIN_URL);

  try {
    return await apiFetch<Ticket[]>("/api/tickets", {
      token: session.accessToken,
    });
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) redirect(LOGIN_URL);
    throw e;
  }
}