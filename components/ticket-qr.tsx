"use client";

import { QRCodeSVG } from "qrcode.react";

// The white box keeps the code scannable in dark mode.
export function TicketQr({ code, label }: { code: string; label: string }) {
  return (
    <div
      role="img"
      aria-label={label}
      className="inline-block rounded-md bg-white p-3"
    >
      <QRCodeSVG value={code} size={176} level="M" />
    </div>
  );
}