'use client';

import dynamic from 'next/dynamic';
import { useState, useEffect } from 'react';
import UIOverlay from '@/components/ui/UIOverlay';
import { LoadingScreen } from '@/components/ui/UIOverlay';

// Dynamic import for the 3D scene (no SSR - Three.js needs browser APIs)
const Scene3D = dynamic(() => import('@/components/three/Scene'), {
  ssr: false,
  loading: () => null,
});

export default function Home() {
  const [loadProgress, setLoadProgress] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    // Simulate loading progress while Three.js initializes
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 15 + 5;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setTimeout(() => setLoaded(true), 500);
      }
      setLoadProgress(Math.min(progress, 100));
    }, 200);
    return () => clearInterval(interval);
  }, []);

  return (
    <main className="app-container" id="app-container">
      {!loaded && <LoadingScreen progress={loadProgress} />}
      <Scene3D />
      <UIOverlay />
    </main>
  );
}
