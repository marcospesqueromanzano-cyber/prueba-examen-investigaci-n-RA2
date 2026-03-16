"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Always call the API — the server decides the auth mode (local or Supabase)
      // based on DESKTOP_MODE env var and whether the user has a passwordHash
      const res = await fetch("/api/auth/login", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ email, password }),
      });

      const json = await res.json() as { success: boolean; error?: string };

      if (!json.success) {
        setError(json.error ?? "Email o contraseña incorrectos");
        return;
      }

      router.push("/game/dashboard");
      router.refresh();
    } catch {
      setError("Error al iniciar sesión. Inténtalo de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gaming-bg flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm"
      >
        <div className="text-center mb-8">
          <Link href="/">
            <h1 className="text-4xl font-gaming font-black mb-2" style={{ textShadow: "0 0 20px rgba(0,240,255,0.3)" }}>
              <span className="text-gaming-primary">LIFE</span>
              <span className="text-gaming-secondary">QUEST</span>
            </h1>
          </Link>
          <p className="text-gaming-muted font-body text-sm">Continúa tu aventura</p>
        </div>

        <div className="bg-gaming-card border border-gaming-border rounded-2xl p-6">
          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="aventurero@email.com"
              required
              autoComplete="email"
            />
            <Input
              label="Contraseña"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              autoComplete="current-password"
            />

            {error && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-xs text-gaming-danger bg-gaming-danger/10 border border-gaming-danger/20 rounded-lg px-3 py-2"
              >
                {error}
              </motion.p>
            )}

            <Button type="submit" loading={loading} className="w-full" size="lg">
              Iniciar Sesión ⚔️
            </Button>
          </form>
        </div>

        <p className="text-center text-sm text-gaming-muted mt-4 font-body">
          ¿Sin cuenta?{" "}
          <Link href="/auth/register" className="text-gaming-primary hover:underline font-semibold">
            Crear personaje
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
