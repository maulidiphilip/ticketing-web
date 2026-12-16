"use client";

import { useRouter } from "next/navigation";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";

function subscribe(onChange: () => void) {
  const id = setInterval(onChange, 1000);
  return () => clearInterval(id);
}

function getNow(): number | null {
  return Math.floor(Date.now() / 1000);
}

function getServerNow(): number | null {
  return null;
}

export function Countdown({ expiresAt }: { expiresAt: string }) {
  const router = useRouter();
  const now = useSyncExternalStore<number | null>(
    subscribe,
    getNow,
    getServerNow,
  );

  if (now === null) return <p className="text-sm">Checking time left…</p>;

  const remaining = Math.floor(new Date(expiresAt).getTime() / 1000) - now;

  if (remaining <= 0) {
    return (
      <div className="flex flex-col items-start gap-2">
        <p className="text-sm font-medium">
          The hold on your tickets has run out.
        </p>
        <Button variant="outline" size="sm" onClick={() => router.refresh()}>
          Refresh status
        </Button>
      </div>
    );
  }

  const minutes = Math.floor(remaining / 60);
  const seconds = String(remaining % 60).padStart(2, "0");

  return (
    <p className="text-sm">
      Your tickets are held for{" "}
      <span className="text-lg font-semibold">
        {minutes}:{seconds}
      </span>
    </p>
  );
}