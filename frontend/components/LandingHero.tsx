import React from 'react';
import { motion } from 'framer-motion';
import { Button } from './ui/Button';
import { ArrowRight, Activity, Zap, Trophy } from 'lucide-react';

export const LandingHero = () => {
    return (
        <div className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
            {/* Background Elements */}
            <div className="absolute inset-0 bg-hero-glow opacity-40" />
            <div className="absolute inset-0 bg-cyber-grid opacity-20" />

            {/* Floating Orbs */}
            <motion.div
                animate={{
                    y: [0, -20, 0],
                    opacity: [0.5, 0.8, 0.5]
                }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-1/4 left-1/4 w-64 h-64 bg-neon-green/20 rounded-full blur-[100px]"
            />
            <motion.div
                animate={{
                    y: [0, 20, 0],
                    opacity: [0.3, 0.6, 0.3]
                }}
                transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
                className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-neon-blue/20 rounded-full blur-[120px]"
            />

            <div className="relative z-10 container mx-auto px-4 text-center">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                >
                    <span className="inline-block py-1 px-3 rounded-full bg-glass-200 border border-neon-green/30 text-neon-green text-sm font-medium mb-6 backdrop-blur-md">
                        🚀 The Future of Fitness is Here
                    </span>

                    <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight">
                        MOVE TO <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-green via-neon-blue to-neon-purple animate-glow">EARN</span>
                        <br />
                        <span className="text-white">ON HEDERA</span>
                    </h1>

                    <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto text-balance">
                        Join the revolution. Track your workouts, compete with friends, and earn
                        real rewards powered by the Hedera network.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                        <Button size="lg" className="group">
                            Start Earning Now
                            <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </Button>
                        <Button variant="secondary" size="lg">
                            View Marketplace
                        </Button>
                    </div>

                    {/* Stats / Trust Indicators */}
                    <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 border-t border-white/10 pt-8">
                        {[
                            { label: 'Active Users', value: '10K+', icon: Activity },
                            { label: 'Total Earned', value: '$2M+', icon: Zap },
                            { label: 'Challenges', value: '500+', icon: Trophy },
                            { label: 'Network', value: 'Hedera', icon: Activity }, // Using Activity as placeholder if needed
                        ].map((stat, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.5 + index * 0.1 }}
                                className="flex flex-col items-center"
                            >
                                <stat.icon className="w-6 h-6 text-neon-green mb-2" />
                                <span className="text-2xl font-bold text-white">{stat.value}</span>
                                <span className="text-sm text-gray-500">{stat.label}</span>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            </div>
        </div>
    );
};
