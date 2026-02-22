"use client";

import { BACKEND_URL } from "@/lib/config";

// On lit le solde FITX via le backend
export async function getFITXBalance(): Promise<number> {
  const evmAddress =
    typeof window !== "undefined"
      ? localStorage.getItem("evmAddress")
      : null;

  if (!evmAddress) {
    console.warn("⚠️ Aucun evmAddress dans localStorage");
    return 0;
  }

  try {
    const res = await fetch(`${BACKEND_URL}/balance`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ evmAddress }),
    });

    const data = await res.json();

    if (!data.success) {
      console.warn("⚠️ /balance error:", data.error);
      return 0;
    }

    return data.balance; // déjà divisé par 1e18 côté backend
  } catch (err) {
    console.error("❌ getFITXBalance error:", err);
    return 0;
  }
}

export function getEvmAddress(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("evmAddress");
}