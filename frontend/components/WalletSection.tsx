"use client";

import { useEffect, useState } from "react";
import { getEvmAddress, getFITXBalance } from "@/lib/hedera/tokens";
import { BACKEND_URL } from "@/lib/config";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export function WalletSection() {
  const [evm, setEvm] = useState<string | null>(null);
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const a = getEvmAddress();
    setEvm(a);
    if (a) refresh();
  }, []);

  const refresh = async () => {
    if (!evm) return;
    setLoading(true);
    try {
      const b = await getFITXBalance();
      setBalance(b);
    } catch (err) {
      console.error(err);
      setBalance(null);
    } finally {
      setLoading(false);
    }
  };

  const copy = async () => {
    if (!evm) return;
    await navigator.clipboard.writeText(evm);
    alert("Adresse copiée");
  };

  const requestTestTokens = async () => {
    if (!evm) {
      alert("Connectez un wallet d'abord (Connect Wallet)");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${BACKEND_URL}/mint-test`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ evmAddress: evm, amount: 20 }),
      });

      const data = await res.json();
      if (!data.success) {
        alert("Erreur mint: " + (data.error || "unknown"));
      } else {
        alert("Mint envoyé — tx: " + (data.txHash || "n/a"));
        // refresh balance after a short delay
        setTimeout(() => refresh(), 3000);
      }
    } catch (err) {
      console.error(err);
      alert("Erreur réseau lors du mint");
    } finally {
      setLoading(false);
    }
  };

  // --- Dev-only: Fund RewardEngine contract ---
  const fundRewardEngine = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${BACKEND_URL}/mint-test`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ evmAddress: "0xa025c7077ec74471d5c1AF802B05934a0D48F0D1", amount: 200 }),
      });
      const data = await res.json();
      if (!data.success) {
        alert("Erreur mint RewardEngine: " + (data.error || "unknown"));
      } else {
        alert("Mint envoyé à RewardEngine — tx: " + (data.txHash || "n/a"));
      }
    } catch (err) {
      console.error(err);
      alert("Erreur réseau lors du mint RewardEngine");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card variant="glass" className="p-6 space-y-6">
      <h2 className="text-xl font-bold">Wallet Management</h2>

      <div className="bg-white/5 p-4 rounded-lg">
        <p className="text-sm text-gray-400">Adresse</p>
        <div className="flex items-center gap-3 mt-2">
          <code className="bg-black/20 px-3 py-2 rounded text-sm text-neon-blue break-all">
            {evm ?? "—"}
          </code>
          <Button onClick={copy} size="sm" variant="ghost">
            Copy
          </Button>
        </div>
      </div>

      <div className="bg-white/5 p-4 rounded-lg flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <p className="text-sm text-gray-400">FITX balance</p>
          <p className="text-2xl font-mono text-neon-green">
            {loading ? "…" : balance !== null ? `${balance} FITX` : "—"}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
          <Button onClick={refresh} size="sm" variant="neon">
            Refresh
          </Button>
          <Button onClick={requestTestTokens} size="sm" variant="primary">
            Request 20 FITX (test)
          </Button>
          <Button onClick={fundRewardEngine} size="sm" variant="secondary">
            Fund RewardEngine (dev)
          </Button>
        </div>
      </div>

      <div className="text-xs text-gray-500">
        <p>Note: pour le dev, l'opérateur backend doit être admin du token FITX.</p>
        <p>
          Dev: Utilisez le bouton "Fund RewardEngine" pour créditer le contrat de récompense si les
          rewards échouent (erreur balance).
        </p>
      </div>
    </Card>
  );
}
