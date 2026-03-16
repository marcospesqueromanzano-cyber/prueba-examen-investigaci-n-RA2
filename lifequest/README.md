# LifeQuest 🎮

**Gamifica tu vida. Convierte tus tareas diarias en misiones épicas.**

LifeQuest es una aplicación web fullstack con estética RPG oscura futurista donde los usuarios completan tareas diarias para ganar XP, subir de nivel infinitamente y competir con otros jugadores.

---

## Stack Técnico

| Capa        | Tecnología                                 |
|-------------|-------------------------------------------|
| Frontend    | Next.js 14 (App Router) + TypeScript       |
| Estilos     | Tailwind CSS + Framer Motion               |
| Backend     | Next.js API Routes + Server Actions        |
| Base de datos | Supabase (PostgreSQL)                    |
| ORM         | Prisma                                     |
| Auth        | Supabase Auth (email/password)             |
| Estado      | Zustand + SWR                              |
| Hosting     | Vercel (recomendado)                       |

---

## Instalación Rápida

```bash
# 1. Clonar e instalar dependencias
npm install

# 2. Configurar variables de entorno
cp .env.local.example .env.local
# Edita .env.local con tus credenciales de Supabase

# 3. Inicializar base de datos
npx prisma generate
npx prisma db push

# 4. Sembrar datos iniciales (logros + usuario demo)
npm run db:seed

# 5. Iniciar en desarrollo
npm run dev
```

---

## Configuración de Supabase

1. Crea un proyecto en [supabase.com](https://supabase.com)
2. Copia las credenciales en `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `DATABASE_URL` (Connection string de PostgreSQL)
3. En Supabase Dashboard → Authentication → Settings:
   - Habilita Email/Password auth
   - Configura Site URL: `http://localhost:3000`

---

## Sistema de Juego

### Niveles (Infinito)
```
XP para subir de Nivel N → N+1 = floor(100 × N^1.25)
```
- Nivel 1→2: 100 XP
- Nivel 10→11: ~562 XP
- Nivel 50→51: ~3,500 XP
- Nivel 100→101: ~7,943 XP

### Categorías de Misiones
| Icono | Categoría | Descripción |
|-------|-----------|-------------|
| 💪 | FITNESS | Ejercicio, deporte, salud física |
| 🧠 | MIND | Estudio, lectura, aprendizaje |
| 👥 | SOCIAL | Relaciones, networking |
| 💼 | CAREER | Trabajo, proyectos profesionales |
| 🎨 | CREATIVE | Arte, música, escritura |
| 🌿 | WELLNESS | Meditación, descanso, autocuidado |

### Dificultades y XP Base
| Dificultad | XP Base | Ejemplos |
|------------|---------|---------|
| Trivial    | 10 XP   | Beber agua, 5 min walk |
| Fácil      | 25 XP   | Leer 15 min, estiramientos |
| Medio      | 50 XP   | Gym, estudiar 1h |
| Difícil    | 100 XP  | Proyecto complejo, 5km run |
| Épico      | 250 XP  | Presentación, lanzar algo |
| Legendario | 500 XP  | Primer cliente, maratón |

### Multiplicadores de Racha
| Racha | Multiplicador |
|-------|--------------|
| 3+ días | x1.10 |
| 7+ días | x1.25 |
| 14+ días | x1.50 |
| 30+ días | x2.00 |

### Títulos de Rango
| Nivel | Título |
|-------|--------|
| 1 | Novato |
| 5 | Aprendiz |
| 10 | Aventurero |
| 20 | Guerrero |
| 30 | Veterano |
| 50 | Maestro |
| 75 | Campeón |
| 100 | Leyenda |
| 150 | Héroe Mítico |
| 200 | Dios Ascendido |

---

## Estructura del Proyecto

```
lifequest/
├── prisma/
│   ├── schema.prisma          # Modelos de base de datos
│   └── seed.ts                # Datos iniciales
├── src/
│   ├── app/
│   │   ├── auth/              # Login + Registro
│   │   ├── game/              # Páginas del juego
│   │   │   ├── dashboard/     # HUD principal
│   │   │   ├── quests/        # Misiones (lista + crear)
│   │   │   ├── profile/       # Perfil del jugador
│   │   │   ├── leaderboard/   # Ranking global
│   │   │   └── achievements/  # Logros
│   │   └── api/               # API Routes
│   ├── components/
│   │   ├── ui/                # Button, Card, Input, Skeleton
│   │   ├── game/              # XPBar, QuestCard, LevelUpModal...
│   │   └── layout/            # Sidebar, TopBar, MobileNav
│   ├── lib/
│   │   ├── game-engine/       # Lógica XP, niveles, logros, rachas
│   │   └── supabase/          # Clientes server/client
│   ├── hooks/                 # usePlayer, useQuests, useSound...
│   ├── stores/                # Zustand game store
│   └── types/                 # TypeScript types
└── public/
    ├── sounds/                # SFX del juego
    └── manifest.json          # PWA manifest
```

---

## Comandos Disponibles

```bash
npm run dev          # Servidor de desarrollo
npm run build        # Build de producción
npm run start        # Servidor de producción
npm run db:push      # Aplicar schema a BD
npm run db:migrate   # Crear migración
npm run db:generate  # Generar Prisma Client
npm run db:seed      # Sembrar datos iniciales
npm run db:studio    # Abrir Prisma Studio
```

---

## Deploy en Vercel

1. Conecta tu repositorio en [vercel.com](https://vercel.com)
2. Añade las variables de entorno desde `.env.local.example`
3. Deploy automático en cada push

---

## Sonidos (Opcional)

Coloca los siguientes archivos en `public/sounds/`:
- `xp-gain.mp3` — Sonido al ganar XP
- `quest-complete.mp3` — Misión completada
- `level-up.mp3` — Subida de nivel
- `achievement.mp3` — Logro desbloqueado
- `click.mp3` — Click de botón
- `streak.mp3` — Racha activa

Fuente recomendada: [freesound.org](https://freesound.org)

---

Hecho con ⚔️ y mucho XP.
