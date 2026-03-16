import { InputHTMLAttributes, forwardRef } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = "", ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label className="text-xs font-gaming font-semibold text-gaming-muted uppercase tracking-wide">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={`w-full bg-gaming-surface border rounded-xl px-4 py-2.5 text-sm font-body text-gaming-text placeholder-gaming-muted/50 focus:outline-none focus:border-gaming-primary/60 focus:ring-1 focus:ring-gaming-primary/30 transition-all ${
            error ? "border-gaming-danger/60" : "border-gaming-border"
          } ${className}`}
          {...props}
        />
        {error && <p className="text-xs text-gaming-danger">{error}</p>}
      </div>
    );
  }
);

Input.displayName = "Input";
