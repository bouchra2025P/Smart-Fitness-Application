"use client";

import { useEffect, useState } from "react";
import { getFITXBalance } from "@/lib/hedera/tokens";
import { getLocalBalance } from "@/lib/localBalance";
import { ConnectShoes } from "@/components/bluetooth/ConnectShoes";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Activity, Wallet, Zap, Trophy } from "lucide-react";
import { motion } from "framer-motion";
import { WalletSection } from "@/components/WalletSection";

export default function DashboardPage() {
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchBalance = async () => {
    try {
      // Try to get blockchain balance first
      const result = await getFITXBalance();
      setBalance(result);
    } catch (err) {
      console.log("Blockchain unavailable, using local balance");
      // Fallback to local balance
      const localBal = getLocalBalance();
      setBalance(localBal);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const evmAddress = localStorage.getItem("evmAddress");

    if (!evmAddress) {
      // Even without wallet, show local balance
      setBalance(getLocalBalance());
      setLoading(false);
      return;
    }

    fetchBalance();

    // Listen for balance updates
    const handleBalanceUpdate = (event: any) => {
      setBalance(event.detail);
    };

    window.addEventListener('balanceUpdate', handleBalanceUpdate);

    return () => {
      window.removeEventListener('balanceUpdate', handleBalanceUpdate);
    };
  }, []);

  const stats = [
    { label: "FITX Balance", value: loading ? "..." : balance, icon: Wallet, color: "text-neon-green" },
    { label: "Daily Steps", value: "8,432", icon: Activity, color: "text-neon-blue" },
    { label: "Calories", value: "420", icon: Zap, color: "text-neon-pink" },
    { label: "Rank", value: "#42", icon: Trophy, color: "text-neon-purple" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-end gap-4">
        <div>
          <h1 className="text-4xl font-bold mb-2">
            Dashboard <span className="text-neon-green">Overview</span>
          </h1>
          <p className="text-gray-400">Welcome back, Runner #001</p>
        </div>
        <Button variant="neon" size="sm" onClick={fetchBalance}>
          Refresh Data
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <Card key={index} variant="glass" className="relative overflow-hidden">
            <div className={`absolute top-0 right-0 p-4 opacity-10 ${stat.color}`}>
              <stat.icon className="w-24 h-24" />
            </div>
            <div className="relative z-10">
              <div className={`p-3 rounded-lg bg-white/5 w-fit mb-4 ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <p className="text-gray-400 text-sm">{stat.label}</p>
              <h3 className="text-3xl font-bold mt-1">{stat.value}</h3>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card variant="glass">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Activity className="text-neon-blue" />
              Activity History
            </h3>
            <div className="h-64 flex items-center justify-center border border-dashed border-white/10 rounded-xl bg-black/20">
              <p className="text-gray-500">Activity Chart Placeholder</p>
            </div>
          </Card>

          <WalletSection />
        </div>

        <Card variant="neon" className="h-fit">
          <h3 className="text-xl font-bold mb-6">Device Status</h3>
          <ConnectShoes />

          <div className="mt-6 space-y-4">
            <div className="flex justify-between items-center p-3 rounded-lg bg-white/5">
              <span className="text-sm text-gray-400">Battery</span>
              <span className="text-neon-green font-mono">98%</span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-lg bg-white/5">
              <span className="text-sm text-gray-400">Signal</span>
              <span className="text-neon-blue font-mono">Strong</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}