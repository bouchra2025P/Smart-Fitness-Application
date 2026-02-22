'use client';

import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { LogIn, Mail, Lock } from 'lucide-react';
import Link from 'next/link';

export default function LoginPage() {
    return (
        <div className="min-h-[80vh] flex items-center justify-center">
            <Card variant="glass" className="w-full max-w-md p-8">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold mb-2">Welcome Back</h1>
                    <p className="text-gray-400">Sign in to continue your fitness journey</p>
                </div>

                <form className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm text-gray-400">Email</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                            <input
                                type="email"
                                className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:border-neon-blue/50 transition-colors text-white"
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
                                className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:border-neon-blue/50 transition-colors text-white"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <Link href="/forgot-password" className="text-xs text-gray-400 hover:text-white transition-colors">
                            Forgot Password?
                        </Link>
                    </div>

                    <Button variant="neon" className="w-full mt-2" size="lg">
                        <LogIn className="w-5 h-5 mr-2" />
                        Sign In
                    </Button>
                </form>

                <div className="mt-6 text-center text-sm text-gray-400">
                    Don't have an account?{' '}
                    <Link href="/register" className="text-neon-green hover:text-neon-blue transition-colors">
                        Create Account
                    </Link>
                </div>
            </Card>
        </div>
    );
}
