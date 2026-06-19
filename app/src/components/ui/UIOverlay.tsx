/* ====================================
   BlockForge AI — UI Components
   ==================================== */

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useStore } from '@/store';
import type { BuildStyle, BuildSize } from '@/lib/types';

/* ─── Suggestions ─── */
const SUGGESTIONS = [
  { emoji: '🏰', text: 'A medieval castle on a hill' },
  { emoji: '🌴', text: 'A floating island with waterfalls' },
  { emoji: '🏙️', text: 'A cyberpunk tower with neon lights' },
  { emoji: '🏯', text: 'A Japanese pagoda garden' },
  { emoji: '⛏️', text: 'An underground dwarven hall' },
  { emoji: '🌋', text: 'A volcano fortress' },
];

/* ─── Landing Hero ─── */
export function LandingHero() {
  const setPhase = useStore((s) => s.setPhase);

  return (
    <div className="landing-hero" id="landing-hero">
      <h1 className="landing-logo">
        BLOCK<span style={{ color: 'var(--accent-primary-light)' }}>FORGE</span>
        <br />
        <span style={{ fontSize: '0.5em', color: 'var(--accent-secondary)' }}>AI</span>
      </h1>
      <p className="landing-tagline">
        Describe it. Watch it build. Explore it.
      </p>
      <button
        className="btn-primary landing-cta"
        onClick={() => setPhase('prompting')}
        id="cta-start-building"
      >
        Start Building <span className="cta-arrow">→</span>
      </button>
    </div>
  );
}

/* ─── Prompt Panel ─── */
export function PromptPanel() {
  const {
    promptText, setPromptText,
    style, setStyle,
    size, setSize,
    startGeneration,
    isGenerating,
  } = useStore();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  const handleSubmit = useCallback(() => {
    if (promptText.trim().length >= 3 && !isGenerating) {
      startGeneration();
    }
  }, [promptText, isGenerating, startGeneration]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  }, [handleSubmit]);

  return (
    <div className="prompt-panel" id="prompt-panel">
      <div className="prompt-card glass-panel">
        <h2>🔮 What do you want to build?</h2>

        <textarea
          ref={textareaRef}
          className="input-field prompt-textarea"
          placeholder="Describe your world... e.g. 'a floating castle above the clouds'"
          value={promptText}
          onChange={(e) => setPromptText(e.target.value)}
          onKeyDown={handleKeyDown}
          maxLength={200}
          id="prompt-input"
        />

        <div className="suggestions-row">
          {SUGGESTIONS.map((s, i) => (
            <button
              key={i}
              className="chip"
              onClick={() => setPromptText(s.text)}
              style={{ animationDelay: `${0.3 + i * 0.05}s`, animation: 'fadeUp 0.4s var(--ease-out-expo) backwards' }}
              id={`suggestion-${i}`}
            >
              {s.emoji} {s.text}
            </button>
          ))}
        </div>

        <div className="style-size-row">
          <div className="selector-group">
            <label htmlFor="style-select">Style</label>
            <select
              id="style-select"
              value={style}
              onChange={(e) => setStyle(e.target.value as BuildStyle)}
            >
              <option value="classic">Classic</option>
              <option value="fantasy">Fantasy</option>
              <option value="medieval">Medieval</option>
              <option value="scifi">Sci-Fi</option>
              <option value="modern">Modern</option>
              <option value="steampunk">Steampunk</option>
            </select>
          </div>
          <div className="selector-group">
            <label htmlFor="size-select">Size</label>
            <select
              id="size-select"
              value={size}
              onChange={(e) => setSize(e.target.value as BuildSize)}
            >
              <option value="small">Small (~800 blocks)</option>
              <option value="medium">Medium (~2,000 blocks)</option>
              <option value="epic">Epic (~4,000 blocks)</option>
            </select>
          </div>
        </div>

        <button
          className="btn-primary generate-btn"
          onClick={handleSubmit}
          disabled={promptText.trim().length < 3 || isGenerating}
          id="generate-button"
        >
          {isGenerating ? '⏳ Generating...' : '⛏️ Generate'}
        </button>
      </div>
    </div>
  );
}

/* ─── Generation Overlay ─── */
export function GenerationOverlay() {
  const { generationProgress, statusMessage, error, setPhase } = useStore();
  const circumference = 2 * Math.PI * 52;
  const dashOffset = circumference - (generationProgress / 100) * circumference;

  if (error) {
    return (
      <div className="generation-overlay" id="generation-error">
        <div className="generation-content glass-panel" style={{ padding: 'var(--space-2xl)' }}>
          <p style={{ color: 'var(--accent-danger)', fontSize: 'var(--text-h3)', marginBottom: 'var(--space-md)' }}>
            ⚠️ Something went wrong
          </p>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-lg)' }}>
            {error}
          </p>
          <button className="btn-primary" onClick={() => setPhase('prompting')} id="retry-button">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="generation-overlay" id="generation-overlay">
      <div className="generation-content">
        <div className="progress-ring-container">
          <svg className="progress-ring" viewBox="0 0 120 120" width="120" height="120">
            <circle className="progress-ring-bg" cx="60" cy="60" r="52" />
            <circle
              className="progress-ring-fill"
              cx="60" cy="60" r="52"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
            />
          </svg>
          <div className="progress-percentage">
            {Math.floor(generationProgress)}%
          </div>
        </div>
        <p className="status-text">{statusMessage}</p>
      </div>
    </div>
  );
}

/* ─── Build HUD ─── */
export function BuildHUD({ onToggleAnalytics }: { onToggleAnalytics: () => void }) {
  const { buildPlan, blocksPlaced, totalBlocks, setPhase, setIsAssembling, setCameraMode } = useStore();
  const progress = totalBlocks > 0 ? (blocksPlaced / totalBlocks) * 100 : 0;

  return (
    <div className="build-hud" id="build-hud">
      <div className="build-info glass-panel">
        <div className="build-name">{buildPlan?.name || 'Building...'}</div>
        <div className="block-counter">
          <span>{blocksPlaced.toLocaleString()} / {totalBlocks.toLocaleString()}</span>
          <div className="counter-bar">
            <div className="counter-bar-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 'var(--space-sm)', pointerEvents: 'auto' }}>
        <button className="btn-ghost" onClick={onToggleAnalytics} title="Show Generation Vitals">
          📊 Stats
        </button>
        <button
          className="btn-ghost"
          onClick={() => {
            setIsAssembling(false);
            setPhase('flythrough');
            setCameraMode('flythrough');
          }}
          id="skip-assembly"
        >
          Skip →
        </button>
      </div>
    </div>
  );
}

/* ─── Explore HUD ─── */
export function ExploreHUD({ onToggleAnalytics }: { onToggleAnalytics: () => void }) {
  const { buildPlan, totalBlocks, reset, setScreenshotMode } = useStore();
  const [showControls, setShowControls] = useState(true);
  const [screenshotFlash, setScreenshotFlash] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowControls(false), 6000);
    return () => clearTimeout(timer);
  }, []);

  const handleScreenshot = useCallback(() => {
    // Hide UI overlays
    setScreenshotMode(true);
    setScreenshotFlash(true);

    setTimeout(() => {
      // Capture WebGL canvas
      const canvas = document.querySelector('canvas');
      if (canvas) {
        const link = document.createElement('a');
        link.download = `blockforge-${buildPlan?.name?.replace(/\s+/g, '-').toLowerCase() || 'build'}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      }
      setScreenshotFlash(false);

      // Restore UI overlays after delay
      setTimeout(() => {
        setScreenshotMode(false);
      }, 350);
    }, 200);
  }, [buildPlan, setScreenshotMode]);

  return (
    <div className="explore-hud" id="explore-hud">
      {/* Screenshot flash */}
      {screenshotFlash && (
        <div style={{
          position: 'absolute', inset: 0,
          background: 'white', opacity: 0.8,
          animation: 'fadeIn 0.05s',
          pointerEvents: 'none',
          zIndex: 999,
        }} />
      )}

      <div className="explore-top">
        <div className="explore-info-card glass-panel">
          <h3>{buildPlan?.name || 'Build'}</h3>
          <p>{totalBlocks.toLocaleString()} blocks</p>
        </div>
      </div>

      <div className="crosshair" />

      <div className="explore-bottom">
        <div
          className="controls-hint"
          style={{ opacity: showControls ? 1 : 0 }}
        >
          <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> to move<br />
          <kbd>Mouse</kbd> to look<br />
          Click to lock cursor
        </div>

        <div className="action-bar">
          <button className="action-btn" onClick={onToggleAnalytics} title="Show Generation Vitals" id="btn-analytics">
            📊
          </button>
          <button className="action-btn" onClick={handleScreenshot} title="Take Photo Render" id="btn-screenshot">
            📸
          </button>
          <button className="action-btn" onClick={reset} title="New Build" id="btn-new-build">
            🔄
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Collapsible Analytics Panel Component ─── */
export function AnalyticsPanel({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { buildPlan, apiTime, voxelTime, rawJsonPlan, totalBlocks } = useStore();
  
  if (!buildPlan) return null;

  let structuresList = 'N/A';
  try {
    const layout = JSON.parse(rawJsonPlan);
    if (layout.structures && Array.isArray(layout.structures)) {
      const counts: Record<string, number> = {};
      layout.structures.forEach((s: any) => {
        counts[s.type] = (counts[s.type] || 0) + 1;
      });
      structuresList = Object.entries(counts)
        .map(([type, count]) => `${count}x ${type}`)
        .join(', ');
    }
  } catch (e) {}

  return (
    <div className={`analytics-panel glass-panel ${isOpen ? 'open' : 'closed'}`} id="analytics-panel">
      <div className="analytics-header">
        <h3>📊 Generation Analytics</h3>
        <button className="btn-close-analytics" onClick={onClose}>✕</button>
      </div>
      <div className="analytics-body">
        <div className="analytics-section">
          <div className="analytics-section-title">Vitals</div>
          <div className="analytics-grid">
            <div className="analytics-card">
              <span className="analytics-label">Block Count</span>
              <span className="analytics-value gold">{totalBlocks.toLocaleString()}</span>
            </div>
            <div className="analytics-card">
              <span className="analytics-label">Assembly</span>
              <span className="analytics-value">{buildPlan.assemblyPattern}</span>
            </div>
          </div>
        </div>
        <div className="analytics-section">
          <div className="analytics-section-title">Performance</div>
          <div className="analytics-grid">
            <div className="analytics-card">
              <span className="analytics-label">Gemini API Time</span>
              <span className="analytics-value">{apiTime}ms</span>
            </div>
            <div className="analytics-card">
              <span className="analytics-label">Voxel Compile</span>
              <span className="analytics-value">{voxelTime}ms</span>
            </div>
          </div>
        </div>
        <div className="analytics-section">
          <div className="analytics-section-title">Structures Layout</div>
          <div className="analytics-card" style={{ width: '100%' }}>
            <span className="analytics-label">Detected Elements</span>
            <span className="analytics-value" style={{ fontSize: '0.8rem' }}>{structuresList}</span>
          </div>
        </div>
        <div className="analytics-section">
          <div className="analytics-section-title">AI Layout Plan JSON</div>
          <div className="analytics-json-container">
            {rawJsonPlan}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Loading Screen ─── */
export function LoadingScreen({ progress = 0 }: { progress: number }) {
  return (
    <div className={`loading-screen ${progress >= 100 ? 'loaded' : ''}`} id="loading-screen">
      <div className="loading-text">BLOCKFORGE AI</div>
      <div className="loading-bar-track">
        <div className="loading-bar-fill" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}

/* ─── Main UI Overlay ─── */
export default function UIOverlay() {
  const { phase, isScreenshotMode } = useStore();
  const [analyticsOpen, setAnalyticsOpen] = useState(false);

  // Close analytics panel when reset or phase changes
  useEffect(() => {
    setAnalyticsOpen(false);
  }, [phase]);

  const toggleAnalytics = useCallback(() => {
    setAnalyticsOpen((prev) => !prev);
  }, []);

  return (
    <div className={`ui-overlay screenshot-hide ${isScreenshotMode ? 'hidden' : ''}`} id="ui-overlay">
      {phase === 'landing' && <LandingHero />}
      {phase === 'prompting' && <PromptPanel />}
      {phase === 'generating' && <GenerationOverlay />}
      {phase === 'assembling' && <BuildHUD onToggleAnalytics={toggleAnalytics} />}
      {phase === 'exploring' && <ExploreHUD onToggleAnalytics={toggleAnalytics} />}

      {/* Analytics side panel */}
      {(phase === 'assembling' || phase === 'exploring') && (
        <AnalyticsPanel isOpen={analyticsOpen} onClose={() => setAnalyticsOpen(false)} />
      )}
    </div>
  );
}
