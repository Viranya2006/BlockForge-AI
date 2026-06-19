# BlockForge AI — Executive Summary

## One-Liner

**BlockForge AI** is a browser-based AI world generator that transforms natural-language prompts into cinematic Minecraft-style voxel builds — rendered in real-time 3D with dramatic block-assembly animations and cinematic camera flythroughs.

---

## The Hook (10-Second Pitch)

> Type "a floating cyberpunk castle above the clouds" → watch thousands of blocks fly into place → a cinematic camera sweeps around your creation → you walk through it.

That's the entire product. It's **AI meets Minecraft meets cinema**.

---

## Why This Wins

| Factor | Why It Matters |
|---|---|
| **Instant Wow** | 3D block-assembly animation is viscerally impressive — blocks physically flying into position is inherently shareable |
| **Universal Appeal** | Minecraft is the most-sold game ever. Everyone understands blocks. |
| **AI-Native** | The prompt-to-world pipeline demonstrates practical generative AI in a tangible, visual way |
| **Demo-Perfect** | The entire experience runs in a browser. No install. Type → watch → explore. |
| **Viral Potential** | Every generation is a short-form video. Screen recordings are inherently compelling. |

---

## Core Experience Flow

```
┌──────────────────┐     ┌──────────────────┐     ┌──────────────────┐
│  1. LANDING PAGE │────▶│  2. ENTER PROMPT  │────▶│  3. AI GENERATES │
│  Cinematic hero  │     │  "Build a..."     │     │  Build plan JSON │
│  with rotating   │     │  with suggestions │     │  streamed from   │
│  showcase build  │     │  & style picker   │     │  Gemini API      │
└──────────────────┘     └──────────────────┘     └──────────────────┘
                                                           │
                                                           ▼
┌──────────────────┐     ┌──────────────────┐     ┌──────────────────┐
│  6. EXPORT       │◀────│  5. EXPLORE       │◀────│  4. BLOCK BUILD  │
│  Screenshot /    │     │  WASD walk around │     │  Blocks fly into │
│  Blueprint save  │     │  the completed    │     │  position with   │
│  Share link      │     │  world            │     │  particles & SFX │
└──────────────────┘     └──────────────────┘     └──────────────────┘
```

---

## Visual Identity

Inspired by the reference images:

- **Lighting**: Golden-hour warmth, volumetric god rays, soft atmospheric fog
- **Palette**: Rich earth tones (warm greens, deep browns, sunset oranges) with magical accent glows (lantern amber, crystal cyan, enchantment purple)
- **Style**: Voxel-first with shader-quality post-processing (bloom, depth-of-field, ambient occlusion)
- **Scale**: Builds should feel epic — the camera should emphasize scale through dramatic angles
- **Mood**: Wonder, magic, creativity — like stepping into a living storybook

---

## Target Users

| Persona | Motivation |
|---|---|
| **Minecraft Enthusiasts** | "I want to see my dream build come to life" |
| **Content Creators** | "This makes amazing short-form content" |
| **AI Curious** | "I want to see what AI can generate" |
| **Hackathon Judges** | "Show me something technically impressive and visually stunning" |
| **Casual Visitors** | "I saw this on social media and want to try it" |

---

## Technical Strategy

| Decision | Choice | Rationale |
|---|---|---|
| **Framework** | Next.js (React) | SSR for landing page SEO, rich component ecosystem |
| **3D Engine** | Three.js + React Three Fiber | Industry-standard WebGL, massive ecosystem |
| **AI Backend** | Google Gemini API | Structured JSON output for build plans |
| **Styling** | Vanilla CSS + CSS Variables | Maximum control for custom design system |
| **State** | Zustand | Lightweight, perfect for game-like state |
| **Animation** | GSAP + Three.js shaders | Professional-grade animation timeline control |

---

## MVP Scope (What We Build)

1. ✅ Cinematic landing page with 3D hero
2. ✅ Prompt input with smart suggestions
3. ✅ AI build plan generation (Gemini)
4. ✅ Procedural voxel terrain (flat + hills)
5. ✅ Block-assembly animation (the money shot)
6. ✅ Cinematic camera flythrough
7. ✅ Basic WASD world exploration
8. ✅ Screenshot export

## What We Defer

- ❌ Multiplayer
- ❌ Build marketplace / sharing backend
- ❌ Mobile optimization
- ❌ Complex biomes (ocean, cave systems)
- ❌ Entity AI (mobs, NPCs)
- ❌ Sound design (can fake with simple SFX)

---

## Risk Mitigation

| Risk | Mitigation |
|---|---|
| AI generates invalid builds | Pre-validate JSON schema; fallback to template builds |
| Performance with large builds | Cap block count at ~5,000; use instanced meshes; LOD |
| Loading time | Lazy load 3D scene; show loading animation with progress |
| Gemini API latency | Stream response; show "thinking" animation; fake progress |
| Browser compatibility | Target Chrome/Edge/Firefox; graceful WebGL2 fallback |

---

## Success Metrics

- **10-second rule**: Visitor is visually impressed within 10 seconds of landing
- **30-second rule**: User has entered a prompt and sees generation begin within 30 seconds
- **2-minute rule**: Complete experience (prompt → build → explore) under 2 minutes
- **Share test**: Would someone screen-record this and share it?
