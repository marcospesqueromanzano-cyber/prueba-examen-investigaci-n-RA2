import { HTMLAttributes } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  glow?: "primary" | "secondary" | "accent" | "none";
}

export function Card({ glow = "none", className = "", children, ...props }: CardProps) {
  const glowStyles = {
    primary:   "border-gaming-primary/30 shadow-glow-primary",
    secondary: "border-gaming-secondary/30 shadow-glow-secondary",
    accent:    "border-gaming-accent/30 shadow-glow-accent",
    none:      "border-gaming-border",
  };

  return (
    <div
      className={`bg-gaming-card border rounded-xl p-5 ${glowStyles[glow]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
