"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { AvatarSelector } from "@/components/game/AvatarSelector";

const STEPS = ["Cuenta", "Personaje", "Avatar"];

export default function RegisterPage() {
  const [step, setStep] = useState(0);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [avatarEmoji, setAvatarEmoji] = useState("⚔️");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const nextStep = () => {
    setError("");
    if (step === 0) {
      if (!email || !password) { setError("Completa todos los campos"); return; }
      if (password.length < 6)  { setError("La contraseña debe tener al menos 6 caracteres"); return; }
    }
    if (step === 1) {
      if (!username || !displayName) { setError("Completa todos los campos"); return; }
      if (username.length < 3)       { setError("El username debe tener al menos 3 caracteres"); return; }
      if (!/^[a-z0-9_]+$/i.test(username)) { setError("Username solo puede contener letras, números y _"); return; }
    }
    setStep(step + 1);
  };

  const handleRegister = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ email, password, username: username.toLowerCase(), displayName, avatarUrl: avatarEmoji }),
      });
      const json = await res.json() as { success: boolean; error?: string };
      if (!json.success) {
        setError(json.error ?? "Error al registrarse");
        setStep(json.error?.includes("username") ? 1 : 0);
        return;
      }

      // Auto-login
      const { createClient } = await import("@/lib/supabase/client");
      const supabase = createClient();
      await supabase.auth.signInWithPassword({ email, password });
      router.push("/game/dashboard");
    } catch {
      setError("Error al crear la cuenta. Inténtalo de nuevo.");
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
            <h1 className="text-4xl font-gaming font-black mb-2">
              <span className="text-gaming-primary">LIFE</span>
              <span className="text-gaming-secondary">QUEST</span>
            </h1>
          </Link>
          <p className="text-gaming-muted font-body text-sm">Crea tu personaje</p>
        </div>

        {/* Step indicators */}
        <div className="flex gap-2 mb-6">
          {STEPS.map((s, i) => (
            <div key={s} className="flex-1">
              <div
                className={`h-1 rounded-full transition-all duration-500 ${
                  i <= step ? "bg-gaming-primary" : "bg-gaming-border"
                }`}
              />
              <p className={`text-[10px] font-gaming text-center mt-1 ${
                i === step ? "text-gaming-primary" : "text-gaming-muted"
              }`}>
                {s}
              </p>
            </div>
          ))}
        </div>

        <div className="bg-gaming-card border border-gaming-border rounded-2xl p-6">
          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div key="step0" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                <h2 className="font-gaming font-bold text-gaming-text">Acceso</h2>
                <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="aventurero@email.com" autoComplete="email" />
                <Input label="Contraseña" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoComplete="new-password" />
              </motion.div>
            )}

            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                <h2 className="font-gaming font-bold text-gaming-text">Tu Personaje</h2>
                <Input label="Username" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="guerrero123" autoComplete="username" />
                <Input label="Nombre en pantalla" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="El Gran Guerrero" />
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                <h2 className="font-gaming font-bold text-gaming-text">Elige tu Avatar</h2>
                <div className="flex justify-center mb-2">
                  <div className="w-16 h-16 text-4xl flex items-center justify-center bg-gaming-surface border-2 border-gaming-primary rounded-xl">
                    {avatarEmoji}
                  </div>
                </div>
                <AvatarSelector selected={avatarEmoji} onSelect={setAvatarEmoji} />
              </motion.div>
            )}
          </AnimatePresence>

          {error && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xs text-gaming-danger bg-gaming-danger/10 border border-gaming-danger/20 rounded-lg px-3 py-2 mt-4"
            >
              {error}
            </motion.p>
          )}

          <div className="mt-6 flex gap-3">
            {step > 0 && (
              <Button variant="ghost" onClick={() => setStep(step - 1)} className="flex-1">
                ← Atrás
              </Button>
            )}
            {step < 2 ? (
              <Button onClick={nextStep} className="flex-1" size="md">
                Siguiente →
              </Button>
            ) : (
              <Button onClick={handleRegister} loading={loading} className="flex-1">
                ¡Comenzar! 🚀
              </Button>
            )}
          </div>
        </div>

        <p className="text-center text-sm text-gaming-muted mt-4 font-body">
          ¿Ya tienes cuenta?{" "}
          <Link href="/auth/login" className="text-gaming-primary hover:underline font-semibold">
            Iniciar sesión
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
