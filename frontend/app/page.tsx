'use client';

import { LandingHero } from '@/components/LandingHero';
import { Card } from '@/components/ui/Card';
import { Wallet, Activity, Users, ShoppingBag } from 'lucide-react';

export default function Home() {
  const features = [
    {
      title: "Connect Wallet",
      description: "Link your Hedera wallet securely to start tracking and earning.",
      icon: Wallet,
      variant: "neon" as const
    },
    {
      title: "Track Activity",
      description: "Sync with smart devices to log steps, distance, and calories.",
      icon: Activity,
      variant: "glass" as const
    },
    {
      title: "Social Hub",
      description: "Challenge friends, join squads, and compete on global leaderboards.",
      icon: Users,
      variant: "glass" as const
    },
    {
      title: "Marketplace",
      description: "Trade exclusive digital sneakers and power-ups.",
      icon: ShoppingBag,
      variant: "glass" as const
    }
  ];

  return (
    <main className="min-h-screen bg-background text-foreground overflow-hidden">
      <LandingHero />

      <section className="container mx-auto px-4 py-20 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold mb-4">
            Why <span className="text-neon-blue">HederaFit?</span>
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Experience the next generation of fitness tracking powered by blockchain technology.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Card
              key={index}
              variant={feature.variant}
              className="flex flex-col items-center text-center p-8 group hover:border-neon-green/50 transition-colors"
            >
              <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-6 group-hover:bg-neon-green/10 transition-colors">
                <feature.icon className="w-8 h-8 text-neon-green" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-white">{feature.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                {feature.description}
              </p>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}

