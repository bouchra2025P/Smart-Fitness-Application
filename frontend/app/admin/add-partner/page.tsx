"use client";

import { useState } from "react";
import { BACKEND_URL } from "@/lib/config";
import { getEvmAddress } from "@/lib/hedera/tokens";
import { Mail, Send } from "lucide-react";

export default function AddPartnerPage() {
  const [inviteEmail, setInviteEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleInvite = async () => {
    if (!inviteEmail) {
      alert("Veuillez entrer un email.");
      return;
    }

    const inviterAddress = getEvmAddress();
    if (!inviterAddress) {
      alert("Veuillez connecter votre wallet pour inviter des amis.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${BACKEND_URL}/invite`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: inviteEmail, inviterAddress }),
      });
      const data = await res.json();

      if (data.success) {
        alert(`Invitation envoyée à ${inviteEmail} !`);
        setInviteEmail("");
      } else {
        alert("Erreur: " + data.error);
      }
    } catch (err) {
      console.error(err);
      alert("Erreur réseau");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12">
      {/* Section: Parrainage */}
      <section className="space-y-6 max-w-lg mx-auto p-6 bg-gradient-to-br from-neon-purple/10 to-neon-blue/10 rounded-xl border border-neon-purple/30 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-20 bg-neon-purple/20 blur-3xl rounded-full -mr-10 -mt-10 pointer-events-none"></div>

        <div className="relative z-10">
          <h2 className="text-2xl font-bold flex items-center gap-2 text-white">
            <Mail className="w-6 h-6 text-neon-purple" />
            Inviter un ami
          </h2>
          <p className="text-gray-400 text-sm mt-1">
            Invitez un ami à rejoindre HederaFit. S'il s'inscrit, vous recevez <span className="text-neon-green font-bold">50 FITX</span> !
          </p>

          <div className="mt-6 space-y-4">
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input
                type="email"
                placeholder="Email de votre ami"
                className="w-full bg-black/40 border border-white/20 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:border-neon-purple transition-colors text-white"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
              />
            </div>

            <button
              onClick={handleInvite}
              disabled={loading}
              className="w-full bg-neon-purple hover:bg-neon-purple/80 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-neon-purple/20"
            >
              {loading ? (
                <span className="animate-pulse">Envoi en cours...</span>
              ) : (
                <>
                  <Send className="w-5 h-5" /> Envoyer l'invitation
                </>
              )}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}