'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { UserPlus, Mail, Lock, User, Check, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { ethers } from 'ethers';
import { registerUser } from '@/lib/blockchain/users';
import { getEvmAddress } from '@/lib/hedera/tokens';
import { BACKEND_URL } from '@/lib/config';

export default function RegisterPage() {
    const [step, setStep] = useState(1); // 1: Details, 2: Verification
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [verificationCode, setVerificationCode] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSendCode = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!email || !fullName || !password) {
            alert('Veuillez remplir tous les champs.');
            return;
        }

        setLoading(true);
        try {
            const res = await fetch(`${BACKEND_URL}/send-code`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });
            const data = await res.json();

            if (data.success) {
                setStep(2);

                // Auto-fill code if available (dev mode)
                if (data.devCode) {
                    setVerificationCode(String(data.devCode));
                }

                // Show alert
                const message = data.devCode
                    ? `Code envoyé!\n\n🔐 Code: ${data.devCode}\n\nLe code a été automatiquement rempli.`
                    : `Code envoyé à ${email}. Vérifiez votre email.`;

                // Small delay to ensure state updates don't conflict with alert blocking
                setTimeout(() => alert(message), 100);

            } else {
                throw new Error(data.error || 'Erreur envoi code');
            }
        } catch (err: any) {
            console.error('Send code error:', err);
            alert('Erreur: ' + (err.message || String(err)));
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyAndRegister = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validate verification code
        if (!verificationCode || verificationCode.trim().length !== 6) {
            alert('Veuillez entrer le code de vérification à 6 chiffres.');
            return;
        }

        const evm = getEvmAddress();
        if (!evm) {
            alert('Veuillez connecter votre wallet avant de créer un compte.');
            return;
        }

        setLoading(true);
        try {
            console.log('Verifying code with:', { email, code: verificationCode });

            // 1. Verify Code
            const res = await fetch(`${BACKEND_URL}/verify-code`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, code: verificationCode })
            });
            const data = await res.json();

            console.log('Verify response:', data);

            if (!data.success) {
                throw new Error(data.error || 'Code incorrect');
            }

            // 2. Register on Blockchain
            // Normalize email
            const normalizedEmail = email.toLowerCase().trim();
            // Hash email for privacy (keccak256)
            const emailHash = ethers.id(normalizedEmail);
            console.log("Registering with email hash:", emailHash);

            // Use the standard users.ts library
            // registerUser(emailHash, hederaID, weight, height, goal)
            await registerUser(emailHash, "", 0, 0, "");

            // 3. Register on Backend (Persistence)
            try {
                const regRes = await fetch(`${BACKEND_URL}/register`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        email: normalizedEmail,
                        evmAddress: evm,
                        name: fullName
                    })
                });
                const regData = await regRes.json();
                if (!regData.success) {
                    throw new Error(regData.error || "Backend registration failed");
                }
                console.log("Backend registration success:", regData);
            } catch (backendErr: any) {
                console.error("Backend registration error:", backendErr);
                // Optional: decide if we want to block here or just warn
                // For now, we throw to ensure consistency
                throw new Error("Erreur enregistrement backend: " + backendErr.message);
            }

            // 4. Confirm Referral (Reward Inviter)
            try {
                const referralRes = await fetch(`${BACKEND_URL}/confirm-registration`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: normalizedEmail })
                });
                const referralData = await referralRes.json();
                if (referralData.success && referralData.rewarded) {
                    alert(`🎉 Félicitations ! Votre parrain a reçu ${referralData.amount} FITX grâce à votre inscription !`);
                }
            } catch (refErr) {
                console.warn("Referral confirmation failed:", refErr);
            }

            alert('Compte vérifié et enregistré on-chain avec succès !');
            // Reset or redirect
            setStep(1);
            setFullName(''); setEmail(''); setPassword(''); setVerificationCode('');

        } catch (err: any) {
            console.error('Register error:', err);
            alert('Erreur: ' + (err.message || String(err)));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center">
            <Card variant="glass" className="w-full max-w-md p-8">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold mb-2">Create Account</h1>
                    <p className="text-gray-400">Join the HederaFit revolution</p>
                </div>

                {step === 1 ? (
                    <form className="space-y-4" onSubmit={handleSendCode}>
                        <div className="space-y-2">
                            <label className="text-sm text-gray-400">Full Name</label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                <input
                                    type="text"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:border-neon-green/50 transition-colors text-white"
                                    placeholder="John Doe"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm text-gray-400">Email</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:border-neon-green/50 transition-colors text-white"
                                    placeholder="john@example.com"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm text-gray-400">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:border-neon-green/50 transition-colors text-white"
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>

                        <Button className="w-full mt-6" size="lg" type="submit" isLoading={loading}>
                            <ArrowRight className="w-5 h-5 mr-2" />
                            Next: Verify Email
                        </Button>
                    </form>
                ) : (
                    <form className="space-y-4" onSubmit={handleVerifyAndRegister}>
                        <div className="text-center mb-4">
                            <p className="text-sm text-gray-300">Enter the code sent to <span className="text-neon-blue">{email}</span></p>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm text-gray-400">Verification Code</label>
                            <div className="relative">
                                <Check className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                <input
                                    type="text"
                                    value={verificationCode}
                                    onChange={(e) => setVerificationCode(e.target.value)}
                                    className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:border-neon-green/50 transition-colors text-white text-center tracking-widest text-xl"
                                    placeholder="123456"
                                />
                            </div>
                        </div>

                        <div className="flex gap-2 mt-6">
                            <Button variant="ghost" className="flex-1" onClick={() => setStep(1)} disabled={loading}>
                                Back
                            </Button>
                            <Button className="flex-[2]" size="lg" type="submit" isLoading={loading}>
                                <UserPlus className="w-5 h-5 mr-2" />
                                Verify & Create
                            </Button>
                        </div>
                    </form>
                )}

                <div className="mt-6 text-center text-sm text-gray-400">
                    Already have an account?{' '}
                    <Link href="/login" className="text-neon-blue hover:text-neon-green transition-colors">
                        Sign In
                    </Link>
                </div>
            </Card>
        </div>
    );
}
