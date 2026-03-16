import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function LandingPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) redirect("/game/dashboard");

  return (
    <div className="min-h-screen bg-gaming-bg flex flex-col items-center justify-center px-4 relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gaming-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gaming-secondary/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 text-center max-w-2xl">
        <div className="mb-4 inline-block px-4 py-1.5 border border-gaming-primary/30 rounded-full bg-gaming-primary/5">
          <span className="text-xs font-gaming text-gaming-primary uppercase tracking-widest">⚡ Beta — Únete ahora</span>
        </div>

        <h1 className="text-6xl md:text-8xl font-gaming font-black mb-4" style={{ textShadow: "0 0 40px rgba(0,240,255,0.3)" }}>
          <span className="text-gaming-primary">LIFE</span>
          <span className="text-gaming-secondary">QUEST</span>
        </h1>

        <p className="text-lg md:text-xl text-gaming-muted font-body mb-2">
          Convierte tu vida en un RPG épico
        </p>
        <p className="text-sm text-gaming-muted/70 font-body mb-10">
          Completa misiones diarias · Sube de nivel · Compite en el ranking global
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/auth/register"
            className="px-8 py-3.5 rounded-xl font-gaming font-bold text-gaming-bg bg-gaming-primary hover:bg-gaming-primary/90 transition-all"
            style={{ boxShadow: "0 0 20px rgba(0,240,255,0.3)" }}
          >
            Comenzar Aventura →
          </Link>
          <Link
            href="/auth/login"
            className="px-8 py-3.5 rounded-xl font-gaming font-bold text-gaming-primary border border-gaming-primary/40 hover:bg-gaming-primary/10 transition-all"
          >
            Iniciar Sesión
          </Link>
        </div>

        {/* Feature highlights */}
        <div className="grid grid-cols-3 gap-4 mt-16 text-center">
          {[
            { icon: "⚔️", title: "Misiones Épicas",  desc: "Convierte tareas en aventuras" },
            { icon: "📈", title: "Sube de Nivel",    desc: "Sistema RPG infinito de XP" },
            { icon: "🏆", title: "Ranking Global",   desc: "Compite con el mundo" },
          ].map((f) => (
            <div key={f.title} className="p-4 rounded-xl border border-gaming-border bg-gaming-card">
              <div className="text-3xl mb-2">{f.icon}</div>
              <p className="text-xs font-gaming font-bold text-gaming-text mb-1">{f.title}</p>
              <p className="text-xs text-gaming-muted font-body">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
