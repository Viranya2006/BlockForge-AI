/* ============================
   BlockForge AI — Zustand Store
   ============================ */

import { create } from 'zustand';
import type { AppPhase, BuildPlan, BuildStyle, BuildSize, CameraMode } from '@/lib/types';


interface AppState {
  // ── Phase ──
  phase: AppPhase;
  setPhase: (phase: AppPhase) => void;

  // ── Prompt ──
  promptText: string;
  style: BuildStyle;
  size: BuildSize;
  setPromptText: (text: string) => void;
  setStyle: (style: BuildStyle) => void;
  setSize: (size: BuildSize) => void;

  // ── Generation ──
  isGenerating: boolean;
  generationProgress: number;
  statusMessage: string;
  buildPlan: BuildPlan | null;
  error: string | null;
  setGenerating: (isGenerating: boolean) => void;
  setGenerationProgress: (progress: number) => void;
  setStatusMessage: (message: string) => void;
  setBuildPlan: (plan: BuildPlan) => void;
  setError: (error: string | null) => void;
  startGeneration: () => Promise<void>;

  // ── Assembly ──
  assemblyProgress: number;
  blocksPlaced: number;
  totalBlocks: number;
  isAssembling: boolean;
  setAssemblyProgress: (progress: number) => void;
  setBlocksPlaced: (count: number) => void;
  setTotalBlocks: (count: number) => void;
  setIsAssembling: (val: boolean) => void;

  // ── Camera ──
  cameraMode: CameraMode;
  setCameraMode: (mode: CameraMode) => void;

  // ── Analytics & Screenshot ──
  apiTime: number;
  voxelTime: number;
  rawJsonPlan: string;
  isScreenshotMode: boolean;
  setScreenshotMode: (val: boolean) => void;

  // ── Actions ──
  reset: () => void;
}

export const useStore = create<AppState>((set, get) => ({
  // ── Phase ──
  phase: 'landing',
  setPhase: (phase) => set({ phase }),

  // ── Prompt ──
  promptText: '',
  style: 'classic',
  size: 'medium',
  setPromptText: (text) => set({ promptText: text }),
  setStyle: (style) => set({ style }),
  setSize: (size) => set({ size }),

  // ── Generation ──
  isGenerating: false,
  generationProgress: 0,
  statusMessage: '',
  buildPlan: null,
  error: null,
  setGenerating: (isGenerating) => set({ isGenerating }),
  setGenerationProgress: (progress) => set({ generationProgress: progress }),
  setStatusMessage: (message) => set({ statusMessage: message }),
  setBuildPlan: (plan) => set({ buildPlan: plan }),
  setError: (error) => set({ error }),

  startGeneration: async () => {
    const { promptText, style, size } = get();
    set({
      isGenerating: true,
      generationProgress: 0,
      statusMessage: 'Analyzing your prompt...',
      error: null,
      phase: 'generating',
      buildPlan: null,
    });

    // Fake progress animation while waiting for API
    const progressInterval = setInterval(() => {
      const current = get().generationProgress;
      if (current < 85) {
        const increment = Math.random() * 8 + 2;
        set({ generationProgress: Math.min(current + increment, 85) });
      }
    }, 400);

    // Status messages
    const messages = [
      'Analyzing your prompt...',
      'Designing structure...',
      'Selecting materials...',
      'Planning block positions...',
      'Calculating assembly sequence...',
    ];
    let msgIdx = 0;
    const msgInterval = setInterval(() => {
      msgIdx = (msgIdx + 1) % messages.length;
      set({ statusMessage: messages[msgIdx] });
    }, 1800);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: promptText, style, size }),
      });

      clearInterval(progressInterval);
      clearInterval(msgInterval);

      if (!response.ok) {
        throw new Error(`Generation failed: ${response.status}`);
      }

      const plan: BuildPlan = await response.json();
      const analytics = (plan as any).analytics || { apiTime: 0, voxelTime: 0, rawJsonPlan: '{}' };

      set({
        buildPlan: plan,
        generationProgress: 100,
        statusMessage: 'Ready to build!',
        isGenerating: false,
        totalBlocks: plan.blocks.length,
        blocksPlaced: 0,
        assemblyProgress: 0,
        apiTime: analytics.apiTime,
        voxelTime: analytics.voxelTime,
        rawJsonPlan: analytics.rawJsonPlan,
      });

      // Brief pause then start assembly
      setTimeout(() => {
        set({ phase: 'assembling', isAssembling: true });
      }, 800);
    } catch (err) {
      clearInterval(progressInterval);
      clearInterval(msgInterval);
      set({
        error: err instanceof Error ? err.message : 'Generation failed',
        isGenerating: false,
        generationProgress: 0,
        statusMessage: '',
      });
    }
  },

  // ── Assembly ──
  assemblyProgress: 0,
  blocksPlaced: 0,
  totalBlocks: 0,
  isAssembling: false,
  setAssemblyProgress: (progress) => set({ assemblyProgress: progress }),
  setBlocksPlaced: (count) => set({ blocksPlaced: count }),
  setTotalBlocks: (count) => set({ totalBlocks: count }),
  setIsAssembling: (val) => set({ isAssembling: val }),

  // ── Camera ──
  cameraMode: 'orbit',
  setCameraMode: (mode) => set({ cameraMode: mode }),

  // ── Analytics & Screenshot ──
  apiTime: 0,
  voxelTime: 0,
  rawJsonPlan: '',
  isScreenshotMode: false,
  setScreenshotMode: (val) => set({ isScreenshotMode: val }),

  // ── Actions ──
  reset: () => set({
    phase: 'prompting',
    promptText: '',
    buildPlan: null,
    error: null,
    isGenerating: false,
    generationProgress: 0,
    statusMessage: '',
    assemblyProgress: 0,
    blocksPlaced: 0,
    totalBlocks: 0,
    isAssembling: false,
    cameraMode: 'orbit',
    apiTime: 0,
    voxelTime: 0,
    rawJsonPlan: '',
    isScreenshotMode: false,
  }),
}));
