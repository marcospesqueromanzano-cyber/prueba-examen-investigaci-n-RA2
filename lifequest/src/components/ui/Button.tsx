"use client";

import { motion } from "framer-motion";
import { ButtonHTMLAttributes, forwardRef } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", loading, children, className = "", disabled, ...props }, ref) => {
    const base = "font-gaming font-semibold rounded-xl transition-all inline-flex items-center justify-center gap-2 border";

    const variants = {
      primary:   "bg-gaming-primary/10 text-gaming-primary border-gaming-primary/40 hover:bg-gaming-primary/20 disabled:opacity-50",
      secondary: "bg-gaming-secondary/10 text-gaming-secondary border-gaming-secondary/40 hover:bg-gaming-secondary/20 disabled:opacity-50",
      danger:    "bg-gaming-danger/10 text-gaming-danger border-gaming-danger/40 hover:bg-gaming-danger/20 disabled:opacity-50",
      ghost:     "bg-transparent text-gaming-muted border-gaming-border hover:text-gaming-text hover:bg-gaming-surface disabled:opacity-50",
    };

    const sizes = {
      sm: "text-xs px-3 py-1.5",
      md: "text-sm px-4 py-2",
      lg: "text-base px-6 py-3",
    };

    return (
      <motion.button
        ref={ref}
        whileHover={{ scale: disabled || loading ? 1 : 1.02 }}
        whileTap={{ scale: disabled || loading ? 1 : 0.97 }}
        disabled={disabled || loading}
        className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
        {...props}
      >
        {loading && <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />}
        {children}
      </motion.button>
    );
  }
);

Button.displayName = "Button";
