"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useCreateQuest } from "@/hooks/useQuests";
import { CATEGORY_ICONS, CATEGORY_LABELS, DIFFICULTY_LABELS, DIFFICULTY_COLORS, DIFFICULTY_BASE_XP } from "@/lib/constants";
import type { QuestCategory, QuestDifficulty } from "@/types";

const CATEGORIES = ["FITNESS", "MIND", "SOCIAL", "CAREER", "CREATIVE", "WELLNESS"] as QuestCategory[];
const DIFFICULTIES = ["TRIVIAL", "EASY", "MEDIUM", "HARD", "EPIC", "LEGENDARY"] as QuestDifficulty[];

export default function NewQuestPage() {
  const router = useRouter();
  const { createQuest, creating } = useCreateQuest();

  const [step, setStep] = useState(0);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<QuestCategory>("MIND");
  const [difficulty, setDifficulty] = useState<QuestDifficulty>("MEDIUM");
  const [xpReward, setXpReward] = useState(DIFFICULTY_BASE_XP.MEDIUM);
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurringType, setRecurringType] = useState<"DAILY" | "WEEKLY">("DAILY");
  const [dueDate, setDueDate] = useState("");
  const [error, setError] = useState("");

  const baseXP  = DIFFICULTY_BASE_XP[difficulty];
  const minXP   = Math.floor(baseXP * 0.5);
  const maxXP   = Math.floor(baseXP * 1.5);

  const handleDifficultyChange = (diff: QuestDifficulty) => {
    setDifficulty(diff);
    setXpReward(DIFFICULTY_BASE_XP[diff]);
  };

  const nextStep = () => {
    if (step === 0 && !title.trim()) {
      setError("El título es obligatorio");
      return;
    }
    setError("");
    setStep(step + 1);
  };

  const handleSubmit = async () => {
    if (!title.trim()) { setError("El título es obligatorio"); return; }
    setError("");

    const quest = await createQuest({
      title:        title.trim(),
      description:  description.trim() || undefined,
      category,
      difficulty,
      xpReward,
      isRecurring,
      recurringType: isRecurring ? recurringType : undefined,
      dueDate:       dueDate || undefined,
    });

    if (quest) {
      router.push("/game/quests");
    } else {
      setError("Error al crear la misión");
    }
  };

  const diffColor = DIFFICULTY_COLORS[difficulty];

  return (
    <div className="max-w-lg mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => router.back()} className="text-gaming-muted hover:text-gaming-text transition-colors">
          ← Volver
        </button>
        <h1 className="text-xl font-gaming font-black text-gaming-text">Nueva Misión</h1>
      </div>

      {/* Step indicators */}
      <div className="flex gap-2 mb-6">
        {["Básico", "Detalles", "Opciones"].map((s, i) => (
          <div key={s} className="flex-1">
            <div className={`h-1 rounded-full transition-all ${i <= step ? "bg-gaming-primary" : "bg-gaming-border"}`} />
            <p className={`text-[10px] font-gaming text-center mt-1 ${i === step ? "text-gaming-primary" : "text-gaming-muted"}`}>{s}</p>
          </div>
        ))}
      </div>

      <Card>
        <AnimatePresence mode="wait">
          {/* Step 0: Title + Description */}
          {step === 0 && (
            <motion.div key="s0" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
              <Input
                label="Título de la misión *"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej: Correr 5km en el parque"
                maxLength={80}
              />
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-gaming font-semibold text-gaming-muted uppercase tracking-wide">
                  Descripción (opcional)
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe tu misión con más detalle..."
                  maxLength={300}
                  rows={3}
                  className="w-full bg-gaming-surface border border-gaming-border rounded-xl px-4 py-2.5 text-sm font-body text-gaming-text placeholder-gaming-muted/50 focus:outline-none focus:border-gaming-primary/60 focus:ring-1 focus:ring-gaming-primary/30 transition-all resize-none"
                />
              </div>
            </motion.div>
          )}

          {/* Step 1: Category + Difficulty + XP */}
          {step === 1 && (
            <motion.div key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
              {/* Category */}
              <div>
                <label className="text-xs font-gaming font-semibold text-gaming-muted uppercase tracking-wide block mb-2">Categoría</label>
                <div className="grid grid-cols-3 gap-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`flex flex-col items-center gap-1 p-3 rounded-xl border transition-all ${
                        category === cat
                          ? "border-gaming-primary/60 bg-gaming-primary/10 text-gaming-primary"
                          : "border-gaming-border bg-gaming-surface text-gaming-muted hover:border-gaming-muted"
                      }`}
                    >
                      <span className="text-xl">{CATEGORY_ICONS[cat]}</span>
                      <span className="text-[10px] font-gaming">{CATEGORY_LABELS[cat]}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Difficulty */}
              <div>
                <label className="text-xs font-gaming font-semibold text-gaming-muted uppercase tracking-wide block mb-2">Dificultad</label>
                <div className="grid grid-cols-3 gap-2">
                  {DIFFICULTIES.map((diff) => {
                    const color = DIFFICULTY_COLORS[diff];
                    return (
                      <button
                        key={diff}
                        type="button"
                        onClick={() => handleDifficultyChange(diff)}
                        className={`flex flex-col items-center gap-0.5 p-2 rounded-xl border transition-all ${
                          difficulty === diff ? "bg-opacity-20" : "opacity-60 hover:opacity-80"
                        }`}
                        style={{
                          borderColor: difficulty === diff ? color : "#2A2A3E",
                          backgroundColor: difficulty === diff ? `${color}20` : undefined,
                          color: difficulty === diff ? color : "#64748B",
                        }}
                      >
                        <span className="text-xs font-gaming font-bold">{DIFFICULTY_LABELS[diff]}</span>
                        <span className="text-[10px] font-gaming">{DIFFICULTY_BASE_XP[diff]} XP</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* XP Slider */}
              <div>
                <label className="text-xs font-gaming font-semibold text-gaming-muted uppercase tracking-wide block mb-2">
                  XP Personalizado
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={minXP}
                    max={maxXP}
                    value={xpReward}
                    onChange={(e) => setXpReward(Number(e.target.value))}
                    className="flex-1 accent-gaming-primary"
                  />
                  <span className="font-gaming font-bold text-lg w-16 text-right" style={{ color: diffColor }}>
                    {xpReward} XP
                  </span>
                </div>
                <p className="text-[10px] text-gaming-muted mt-1">Rango: {minXP}–{maxXP} XP</p>
              </div>
            </motion.div>
          )}

          {/* Step 2: Recurring + Due date */}
          {step === 2 && (
            <motion.div key="s2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
              {/* Recurring toggle */}
              <div className="flex items-center justify-between p-4 bg-gaming-surface rounded-xl border border-gaming-border">
                <div>
                  <p className="font-body font-semibold text-gaming-text text-sm">¿Misión recurrente?</p>
                  <p className="text-xs text-gaming-muted">Se repetirá automáticamente</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsRecurring(!isRecurring)}
                  className={`w-12 h-6 rounded-full transition-all relative ${isRecurring ? "bg-gaming-primary" : "bg-gaming-border"}`}
                >
                  <span
                    className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${isRecurring ? "left-7" : "left-1"}`}
                  />
                </button>
              </div>

              {isRecurring && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="space-y-2">
                  <label className="text-xs font-gaming font-semibold text-gaming-muted uppercase tracking-wide block">Frecuencia</label>
                  <div className="flex gap-2">
                    {(["DAILY", "WEEKLY"] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setRecurringType(type)}
                        className={`flex-1 py-2 rounded-xl text-sm font-gaming border transition-all ${
                          recurringType === type
                            ? "border-gaming-primary/60 bg-gaming-primary/10 text-gaming-primary"
                            : "border-gaming-border text-gaming-muted hover:border-gaming-muted"
                        }`}
                      >
                        {type === "DAILY" ? "🔄 Diaria" : "📅 Semanal"}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Due date */}
              <Input
                label="Fecha límite (opcional)"
                type="datetime-local"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />

              {/* Summary */}
              <div className="bg-gaming-surface rounded-xl p-4 border border-gaming-border space-y-1.5">
                <p className="text-xs font-gaming text-gaming-muted uppercase tracking-wide mb-2">Resumen de misión</p>
                <p className="font-body font-semibold text-gaming-text">{title || "Sin título"}</p>
                <p className="text-xs text-gaming-muted">{CATEGORY_ICONS[category]} {CATEGORY_LABELS[category]} · {DIFFICULTY_LABELS[difficulty]}</p>
                <p className="text-sm font-gaming font-bold" style={{ color: DIFFICULTY_COLORS[difficulty] }}>+{xpReward} XP</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {error && (
          <p className="text-xs text-gaming-danger bg-gaming-danger/10 border border-gaming-danger/20 rounded-lg px-3 py-2 mt-4">{error}</p>
        )}

        <div className="flex gap-3 mt-6">
          {step > 0 && (
            <Button variant="ghost" onClick={() => setStep(step - 1)} className="flex-1">← Atrás</Button>
          )}
          {step < 2 ? (
            <Button onClick={nextStep} className="flex-1">Siguiente →</Button>
          ) : (
            <Button onClick={handleSubmit} loading={creating} className="flex-1">
              ¡Crear Misión! ⚔️
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
