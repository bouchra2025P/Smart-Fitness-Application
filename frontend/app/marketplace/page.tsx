"use client";

import { useEffect, useState } from "react";
import { fetchProducts } from "@/lib/hedera/marketplace";
import { buyProduct } from "@/lib/hedera/buy";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ShoppingBag, Tag, Package, Zap, Shield, Activity, Wallet } from "lucide-react";
import { motion } from "framer-motion";

interface Product {
  id: number;
  name: string;
  price: number;
  priceInWei: string; // String because BigInt can't be serialized to JSON
  stock: number;
  partner: string;
  type: string;
  rarity: string;
  stats: Record<string, string>;
  image?: string;
}

const RARITY_COLORS: Record<string, string> = {
  Common: "text-gray-400 border-gray-400",
  Rare: "text-neon-blue border-neon-blue",
  Epic: "text-neon-purple border-neon-purple",
  Legendary: "text-neon-yellow border-neon-yellow",
  Mythic: "text-neon-pink border-neon-pink",
};

export default function MarketplacePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingId, setLoadingId] = useState<number | null>(null);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    fetchProducts().then((data: any) => setProducts(data)).catch(console.error);
  }, []);


  const handleBuy = async (id: number) => {
    try {
      setLoadingId(id);

      const product = products.find(p => p.id === id);
      if (!product) throw new Error("Product not found");

      // Check if MetaMask is available
      if (typeof window === "undefined" || !(window as any).ethereum) {
        alert("❌ MetaMask non détecté. Veuillez installer MetaMask pour acheter des produits.");
        setLoadingId(null);
        return;
      }

      // Get current FITX balance from blockchain
      const { getFITXBalance } = await import("@/lib/hedera/tokens");
      const currentBalance = await getFITXBalance();

      if (currentBalance < product.price) {
        alert(`❌ Solde insuffisant !\n\nVous avez: ${currentBalance.toFixed(2)} FITX\nPrix: ${product.price} FITX\n\nVeuillez obtenir plus de tokens FITX.`);
        setLoadingId(null);
        return;
      }

      // Call the real buyProduct function with blockchain interaction
      // Convert frontend ID to blockchain ID (blockchain products have +100 offset)
      const blockchainId = product.id > 100 ? product.id - 100 : product.id;

      console.log(`🛒 Purchasing product ${product.name}...`);
      console.log(`   Frontend ID: ${id}`);
      console.log(`   Blockchain ID: ${blockchainId}`);
      console.log(`   Price: ${product.price} FITX`);
      console.log(`   Price in Wei: ${product.priceInWei}`);

      const success = await buyProduct(blockchainId, product.priceInWei, 1);

      if (success) {
        // Refresh balance from blockchain
        const newBalance = await getFITXBalance();

        alert(`✅ Achat réussi !\n\n${product.name}\nPrix: ${product.price} FITX\n\nNouveau solde: ${newBalance.toFixed(2)} FITX\n\nVérifiez MetaMask pour voir vos transactions.`);

        // Trigger balance update event for other components
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent('balanceUpdate', { detail: newBalance }));
        }
      } else {
        throw new Error("Transaction failed");
      }
    } catch (err: any) {
      console.error("❌ Purchase error:", err);

      // User-friendly error messages
      let errorMessage = "Erreur lors de l'achat";

      if (err.code === 4001) {
        errorMessage = "❌ Transaction annulée par l'utilisateur";
      } else if (err.message?.includes("insufficient funds")) {
        errorMessage = "❌ Fonds insuffisants pour les frais de gas";
      } else if (err.message?.includes("allowance exceeded")) {
        errorMessage = "❌ Erreur d'approbation. Veuillez réessayer.";
      } else if (err.message) {
        errorMessage = `❌ Erreur: ${err.message}`;
      }

      alert(errorMessage);
    } finally {
      setLoadingId(null);
    }
  };


  const filteredProducts = filter === "All" ? products : products.filter(p => p.type === filter);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-end gap-4">
        <div>
          <h1 className="text-4xl font-bold mb-2">
            NFT <span className="text-neon-blue">Marketplace</span>
          </h1>
          <p className="text-gray-400">Decentralized Trading on Hedera Hashgraph</p>
        </div>
        <div className="flex gap-2">
          {["All", "Sneaker", "Gear", "Consumable"].map((f) => (
            <Button
              key={f}
              variant={filter === f ? "neon" : "ghost"}
              size="sm"
              onClick={() => setFilter(f)}
            >
              {f}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredProducts.map((p, i) => (
          <Card key={i} variant="glass" className="group relative overflow-hidden flex flex-col">
            {/* Image Container */}
            <div className={`aspect-square bg-black/40 rounded-xl mb-4 flex items-center justify-center group-hover:bg-black/60 transition-colors relative overflow-hidden border ${RARITY_COLORS[p.rarity].split(' ')[1]} border-opacity-20`}>
              <div className="absolute inset-0 bg-gradient-to-tr from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity z-10" />

              {p.image ? (
                <img
                  src={p.image}
                  alt={p.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              ) : (
                <>
                  {p.type === "Sneaker" && <Activity className={`w-12 h-12 ${RARITY_COLORS[p.rarity].split(' ')[0]}`} />}
                  {p.type === "Gear" && <Shield className={`w-12 h-12 ${RARITY_COLORS[p.rarity].split(' ')[0]}`} />}
                  {p.type === "Consumable" && <Zap className={`w-12 h-12 ${RARITY_COLORS[p.rarity].split(' ')[0]}`} />}
                </>
              )}

              {/* Rarity Tag */}
              <div className={`absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${RARITY_COLORS[p.rarity]} bg-black/80 backdrop-blur-md z-20`}>
                {p.rarity}
              </div>

              {/* Price Tag */}
              <div className="absolute bottom-2 right-2 bg-black/80 backdrop-blur-md border border-white/10 px-3 py-1 rounded-full flex items-center gap-1 z-20">
                <Zap className="w-3 h-3 text-neon-yellow" />
                <span className="text-xs font-bold text-white">{p.price} FITX</span>
              </div>
            </div>

            <div className="flex-1">
              <h3 className="font-bold text-lg text-white mb-1 group-hover:text-neon-blue transition-colors">{p.name}</h3>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-2 mb-4">
                {Object.entries(p.stats).map(([key, value]) => (
                  <div key={key} className="bg-white/5 rounded px-2 py-1 flex justify-between items-center">
                    <span className="text-[10px] text-gray-400 uppercase">{key}</span>
                    <span className="text-xs font-mono text-neon-green">{value}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 text-xs text-gray-400 mb-4">
                <span className="flex items-center gap-1">
                  <Package className="w-3 h-3" /> {p.stock} left
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Tag className="w-3 h-3" /> {p.partner}
                </span>
              </div>
            </div>

            <Button
              onClick={() => handleBuy(p.id)}
              disabled={loadingId === p.id || p.stock === 0}
              variant={loadingId === p.id ? "ghost" : "primary"}
              className="w-full mt-auto"
            >
              {loadingId === p.id ? (
                <span className="flex items-center gap-2">
                  <Wallet className="w-3 h-3 animate-pulse" /> Signing...
                </span>
              ) : p.stock === 0 ? (
                "Sold Out"
              ) : (
                "Buy with FITX"
              )}
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
