"use client";

import { useEffect, useRef, useState } from "react";
import { getEvmAddress } from '@/lib/hedera/tokens';

export function AutoRewardShoes({ device, steps, pressure }) {
  const [logs, setLogs] = useState([]);
  const lastRewardedRef = useRef(0);
  const [demoMode, setDemoMode] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (localStorage.getItem('demoMode') === 'true') || (process.env.NEXT_PUBLIC_DEMO_MODE === 'true');
  });

  useEffect(() => {
    if (!device) {
      console.log("❌ AutoReward OFF (no device)");
      return;
    }

    console.log("✅ AutoReward ON", demoMode ? "(Demo mode)" : "");

    const threshold = demoMode ? 5 : 50;
    const intervalMs = demoMode ? 1000 : 3000;

    const interval = setInterval(async () => {
      const userEvm = getEvmAddress();

      if (!userEvm) {
        console.log("⚠️ Aucun evmAddress dans localStorage");
        return;
      }

      const delta = steps - lastRewardedRef.current;

      if (delta >= threshold && pressure > 40) {
        console.log(`🎉 Conditions OK (delta=${delta}, threshold=${threshold}) → Envoi on-chain`);

        try {
          // call on-chain reward function
          const { sendStepsToBlockchain } = await import("@/lib/hedera/rewardEngine");

          const res = await sendStepsToBlockchain({
            hederaID: null,
            steps: delta,
            pressure,
          });

          if (!res || !res.success) {
            console.log("❌ On-chain reward error or missing success response", res);
            return;
          }

          setLogs(prev => [
            `+${Math.floor(delta / 50)} FITX → tx: ${res.txHash}`,
            ...prev,
          ]);

          lastRewardedRef.current = steps;

        } catch (err) {
          console.error("❌ Erreur reward on-chain:", err);
        }
      }
    }, intervalMs);

    return () => clearInterval(interval);
  }, [device, steps, pressure, demoMode]);

  return (
    <div className="bg-white/5 p-4 rounded mt-4 border border-white/10">
      <h3 className="font-bold text-gray-200">Rewards automatiques</h3>
      <div className="flex items-center justify-between mt-2">
        <p className="text-sm text-gray-400">Dernier step récompensé : <span className="font-mono text-neon-blue">{lastRewardedRef.current}</span></p>
        <div className="flex items-center gap-2">
          <label className="text-xs text-gray-500">Demo</label>
          <button
            className={`text-xs px-2 py-1 rounded transition-colors ${demoMode ? 'bg-neon-green text-black font-bold' : 'bg-white/10 text-gray-400 hover:bg-white/20'}`}
            onClick={() => {
              const next = !demoMode;
              setDemoMode(next);
              try { localStorage.setItem('demoMode', next ? 'true' : 'false'); } catch (e) { }
            }}
          >{demoMode ? 'ON' : 'OFF'}</button>
        </div>
      </div>

      <div className="mt-3 space-y-1 max-h-40 overflow-y-auto custom-scrollbar">
        {logs.map((l, i) => (
          <p key={i} className="text-neon-green/80 text-xs font-mono">{l}</p>
        ))}
      </div>
    </div>
  );
}