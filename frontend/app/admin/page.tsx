"use client";

import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Shield, Users, Activity, Database, Plus, ShoppingBag, Server, AlertTriangle } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

export default function AdminPage() {
  const stats = [
    { label: "Total Users", value: "12,450", icon: Users, color: "text-neon-blue" },
    { label: "Active Runners", value: "3,208", icon: Activity, color: "text-neon-green" },
    { label: "Token Volume", value: "450K ℏ", icon: Database, color: "text-neon-purple" },
    { label: "System Health", value: "99.9%", icon: Server, color: "text-neon-yellow" },
  ];

  const logs = [
    { type: "warning", msg: "High latency detected in eu-west-1", time: "2m ago" },
    { type: "success", msg: "New partner 'CyberKicks' added", time: "15m ago" },
    { type: "info", msg: "Daily backup completed successfully", time: "1h ago" },
    { type: "error", msg: "Failed login attempt: IP 192.168.x.x", time: "3h ago" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-end gap-4">
        <div>
          <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
            <Shield className="w-10 h-10 text-neon-pink" />
            Admin <span className="text-neon-pink">Command Center</span>
          </h1>
          <p className="text-gray-400">System monitoring and management console</p>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" className="text-neon-yellow border border-neon-yellow/20">
            <AlertTriangle className="w-4 h-4 mr-2" /> System Status: Normal
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <Card key={i} variant="glass" className="p-6 flex items-center gap-4">
            <div className={`p-3 rounded-xl bg-white/5 ${stat.color}`}>
              <stat.icon className="w-8 h-8" />
            </div>
            <div>
              <p className="text-gray-400 text-xs uppercase tracking-wider">{stat.label}</p>
              <h3 className="text-2xl font-bold text-white">{stat.value}</h3>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Actions */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-bold text-white mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link href="/admin/add-partner">
              <Card variant="neon" className="p-6 group cursor-pointer hover:bg-white/5 transition-colors">
                <div className="flex items-start justify-between mb-4">
                  <Users className="w-8 h-8 text-neon-blue group-hover:scale-110 transition-transform" />
                  <Plus className="w-5 h-5 text-gray-400" />
                </div>
                <h3 className="text-lg font-bold mb-1">Add Partner</h3>
                <p className="text-sm text-gray-400">Onboard new brand partners and sponsors.</p>
              </Card>
            </Link>

            <Link href="/admin/add-product">
              <Card variant="neon" className="p-6 group cursor-pointer hover:bg-white/5 transition-colors">
                <div className="flex items-start justify-between mb-4">
                  <ShoppingBag className="w-8 h-8 text-neon-purple group-hover:scale-110 transition-transform" />
                  <Plus className="w-5 h-5 text-gray-400" />
                </div>
                <h3 className="text-lg font-bold mb-1">Add Product</h3>
                <p className="text-sm text-gray-400">List new NFTs or items in the marketplace.</p>
              </Card>
            </Link>
          </div>
        </div>

        {/* System Logs */}
        <div>
          <h2 className="text-xl font-bold text-white mb-4">System Logs</h2>
          <Card variant="glass" className="p-4 space-y-4">
            {logs.map((log, i) => (
              <div key={i} className="flex gap-3 items-start pb-3 border-b border-white/5 last:border-0 last:pb-0">
                <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${log.type === 'warning' ? 'bg-neon-yellow' :
                    log.type === 'success' ? 'bg-neon-green' :
                      log.type === 'error' ? 'bg-neon-pink' : 'bg-neon-blue'
                  }`} />
                <div>
                  <p className="text-sm text-gray-200">{log.msg}</p>
                  <p className="text-[10px] text-gray-500 mt-1">{log.time}</p>
                </div>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </div>
  );
}