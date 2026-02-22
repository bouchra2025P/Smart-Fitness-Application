import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface CardProps extends HTMLMotionProps<'div'> {
    variant?: 'glass' | 'neon' | 'solid';
    hoverEffect?: boolean;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
    ({ className, variant = 'glass', hoverEffect = true, children, ...props }, ref) => {
        const variants = {
            glass: 'bg-glass-100 backdrop-blur-xl border border-glass-200',
            neon: 'bg-black/40 border border-neon-green/30 shadow-[0_0_15px_rgba(57,255,20,0.1)]',
            solid: 'bg-dark-800 border border-dark-700',
        };

        return (
            <motion.div
                ref={ref}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                whileHover={hoverEffect ? { y: -5, transition: { duration: 0.2 } } : undefined}
                className={cn(
                    'rounded-2xl p-6 transition-all duration-300',
                    variants[variant],
                    className
                )}
                {...props}
            >
                {children}
            </motion.div>
        );
    }
);

Card.displayName = 'Card';
