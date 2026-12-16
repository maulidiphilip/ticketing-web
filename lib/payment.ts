import "server-only";
import { ApiError, apiFetch } from "@/lib/api";
import type { PaymentVerification } from "@/lib/types";

export type VerifyResult =
  | { kind: "ok"; payment: PaymentVerification }
  | { kind: "unknown" }
  | { kind: "unavailable" };

// The backend asks PayChangu directly whether the payment succeeded, and settles the order if so.
// Safe to call repeatedly.
export async function verifyPayment(txRef: string): Promise<VerifyResult> {
  try {
    const payment = await apiFetch<PaymentVerification>(
      `/api/payments/callback?tx_ref=${encodeURIComponent(txRef)}`,
    );
    return { kind: "ok", payment };
  } catch (e) {
    if (e instanceof ApiError) {
      if (e.status === 404 || e.status === 400) return { kind: "unknown" };
      return { kind: "unavailable" };
    }
    throw e;
  }
}