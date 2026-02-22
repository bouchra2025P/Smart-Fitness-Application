"use client";

import { useState } from "react";
import { BACKEND_URL } from "@/lib/config";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Plus, Package, Tag, Layers, Image as ImageIcon, Sparkles, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function AddProductPage() {
  const [name, setName] = useState("");
  const [ipfsHash, setIpfsHash] = useState("");
  const [price, setPrice] = useState<number | "">("");
  const [stock, setStock] = useState<number | "">("");
  const [loading, setLoading] = useState(false);

  const save = async () => {
    if (!name || !ipfsHash || !price || !stock) {
      alert("Veuillez remplir tous les champs");
      return;
    }

    setLoading(true);
    try {
      // Convert price to wei (multiply by 10^18)
      const priceInWei = (Number(price) * Math.pow(10, 18)).toString();

      const res = await fetch(`${BACKEND_URL}/add-product`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, ipfsHash, price: priceInWei, stock: Number(stock) }),
      });

      const data = await res.json();

      if (!data.success) {
        alert("Erreur lors de l'ajout du produit : " + (data.error || "unknown"));
        return;
      }

      alert("Produit ajouté avec succès ! (TX: " + (data.txHash || "n/a") + ")");
      setName("");
      setIpfsHash("");
      setPrice("");
      setStock("");
    } catch (err) {
      console.error(err);
      alert("Erreur réseau lors de l'ajout du produit");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="flex items-center gap-4">
        <Link href="/admin">
          <Button variant="ghost" size="sm" className="rounded-full">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Package className="w-8 h-8 text-neon-pink" />
            Add <span className="text-neon-pink">New Product</span>
          </h1>
          <p className="text-gray-400">List a new item on the decentralized marketplace.</p>
        </div>
      </div>

      <Card variant="glass" className="p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-32 bg-neon-pink/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />

        <div className="space-y-6 relative z-10">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
              <Tag className="w-4 h-4 text-neon-blue" /> Product Name
            </label>
            <Input
              placeholder="e.g. Neon Strider X1"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-black/40 border-white/10 focus:border-neon-pink"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-neon-purple" /> IPFS Image Hash
            </label>
            <Input
              placeholder="ipfs://Qm..."
              value={ipfsHash}
              onChange={(e) => setIpfsHash(e.target.value)}
              className="bg-black/40 border-white/10 focus:border-neon-purple font-mono text-xs"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-neon-yellow" /> Price (FITX)
              </label>
              <Input
                type="number"
                placeholder="10"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="bg-black/40 border-white/10 focus:border-neon-yellow"
              />
              <p className="text-xs text-gray-500">Entrez le prix en FITX (ex: 10 pour 10 FITX)</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                <Layers className="w-4 h-4 text-neon-green" /> Initial Stock
              </label>
              <Input
                type="number"
                placeholder="100"
                value={stock}
                onChange={(e) => setStock(Number(e.target.value))}
                className="bg-black/40 border-white/10 focus:border-neon-green"
              />
            </div>
          </div>

          <div className="pt-4">
            <Button
              onClick={save}
              variant="neon"
              className="w-full py-6 text-lg font-bold shadow-lg shadow-neon-pink/20"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center gap-2 animate-pulse">
                  <Sparkles className="w-5 h-5" /> Minting on Hedera...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Plus className="w-5 h-5" /> Publish Product
                </span>
              )}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}