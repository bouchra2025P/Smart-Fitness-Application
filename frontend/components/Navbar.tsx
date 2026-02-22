"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "./ThemeToggle";
import { Button } from "./ui/Button";
import { ConnectWallet } from "./ConnectWallet";
import { LogOut, UserPlus, LogIn } from "lucide-react";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/marketplace", label: "Marketplace" },
  { href: "/friends", label: "find-frends" },
  { href: "/messages", label: "Messages" },
  { href: "/ai-plan", label: "Plan IA" },
  { href: "/admin", label: "Admin" }
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="fixed top-0 w-full z-50 border-b border-white/10 bg-black/20 backdrop-blur-xl supports-[backdrop-filter]:bg-black/20">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 bg-neon-green rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(57,255,20,0.5)] group-hover:shadow-[0_0_25px_rgba(57,255,20,0.8)] transition-all">
            <span className="text-black font-bold text-xl">H</span>
          </div>
          <span className="font-bold text-xl tracking-tight text-white">
            Hedera<span className="text-neon-blue">Fit</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={
                "px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 " +
                (pathname.startsWith(link.href)
                  ? "bg-white/10 text-neon-green shadow-[0_0_10px_rgba(57,255,20,0.2)]"
                  : "text-gray-400 hover:text-white hover:bg-white/5")
              }
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle />

          <div className="h-6 w-px bg-white/10 mx-2" />

          <div className="flex items-center gap-2">
            <ConnectWallet />

            <Link href="/login">
              <Button variant="ghost" size="sm" className="hidden sm:flex">
                <LogIn className="w-4 h-4 mr-2" />
                Sign In
              </Button>
            </Link>

            <Link href="/register">
              <Button variant="primary" size="sm" className="hidden sm:flex">
                <UserPlus className="w-4 h-4 mr-2" />
                Create Account
              </Button>
            </Link>

            <Button variant="secondary" size="sm" className="hidden sm:flex" title="Sign Out">
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
