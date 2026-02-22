"use client";

import { useState } from "react";
import { ethers } from "ethers";

export default function VerifyPage() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);

  const verify = async () => {
    const email = localStorage.getItem("pendingEmail");
    const password = localStorage.getItem("pendingPassword");

    if (!email || !password) {
      alert("Aucune inscription en attente");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/verify-code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });

      const data = await res.json();

      if (!data.success) {
        alert(data.error);
        setLoading(false);
        return;
      }

      // Créer un wallet pour l'utilisateur
      const wallet = ethers.Wallet.createRandom();

      localStorage.setItem("userEvm", wallet.address);
      localStorage.setItem("email", email);

      // nettoyer
      localStorage.removeItem("pendingEmail");
      localStorage.removeItem("pendingPassword");

      alert("Compte vérifié et créé !");
      window.location.href = "/dashboard";

    } catch (err) {
      console.log(err);
      alert("Erreur");
    }

    setLoading(false);
  };

  return (
    <div style={{ padding: "60px" }}>
      <h1>Vérifier votre email</h1>

      <p>Un code vous a été envoyé par email.</p>

      <input
        type="text"
        placeholder="Code"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        style={{ display: "block", padding: 10, width: 200 }}
      />

      <button
        onClick={verify}
        disabled={loading}
        style={{ marginTop: 30, padding: "10px 25px", fontSize: 16 }}
      >
        {loading ? "Vérification..." : "Confirmer"}
      </button>
    </div>
  );
}