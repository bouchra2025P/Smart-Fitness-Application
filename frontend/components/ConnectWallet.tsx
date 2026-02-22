"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Clipboard, Wallet } from "lucide-react";
import { ethers } from "ethers";

export function ConnectWallet() {
  const [address, setAddress] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const evm = localStorage.getItem("evmAddress");
    if (evm) {
      setAddress(evm);
      setConnected(true);
    }

    // Listen to account changes
    if ((window as any).ethereum) {
      (window as any).ethereum.on("accountsChanged", (accounts: string[]) => {
        if (accounts && accounts.length > 0) {
          localStorage.setItem("evmAddress", accounts[0]);
          setAddress(accounts[0]);
          setConnected(true);
        } else {
          localStorage.removeItem("evmAddress");
          setAddress(null);
          setConnected(false);
        }
      });
    }
  }, []);

  const connect = async () => {
    try {
      if (typeof window === "undefined" || !(window as any).ethereum) {
        alert("No injected wallet found. Install MetaMask or a compatible wallet.");
        return;
      }

      const ethereum = (window as any).ethereum;
      const accounts: string[] = await ethereum.request({ method: "eth_requestAccounts" });
      if (accounts && accounts.length > 0) {
        const evm = accounts[0];
        localStorage.setItem("evmAddress", evm);
        setAddress(evm);
        setConnected(true);

        // Optionally initialize a provider on window for other modules (not required)
        try {
          // ethers v6 BrowserProvider
          (window as any).__EVMPROVIDER = new ethers.BrowserProvider(ethereum);
        } catch (err) {
          // ignore
        }
      }
    } catch (err: any) {
      console.error("Connect wallet error:", err);
      alert("Erreur lors de la connexion au wallet: " + (err.message || err));
    }
  };

  const disconnect = () => {
    localStorage.removeItem("evmAddress");
    setAddress(null);
    setConnected(false);
  };

  const copy = async () => {
    if (!address) return;
    await navigator.clipboard.writeText(address);
    alert("Adresse copiée");
  };

  return (
    <div className="flex items-center gap-2">
      {connected && address ? (
        <div className="flex items-center gap-2">
          <button className="hidden sm:inline-flex items-center gap-2 bg-white/5 px-3 py-1 rounded text-sm" title={address}>
            <Wallet className="w-4 h-4" /> {address.slice(0, 6)}...{address.slice(-4)}
          </button>
          <Button variant="ghost" size="sm" onClick={copy} title="Copy address">
            <Clipboard className="w-4 h-4" />
          </Button>
          <Button variant="secondary" size="sm" onClick={disconnect}>
            Disconnect
          </Button>
        </div>
      ) : (
        <Button variant="neon" size="sm" onClick={connect}>
          Connect Wallet
        </Button>
      )}
    </div>
  );
}
