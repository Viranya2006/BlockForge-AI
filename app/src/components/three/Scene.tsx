/* ====================================
   BlockForge AI — 3D Scene (R3F)
   ==================================== */

'use client';

import { useRef, useMemo, useEffect, useCallback, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Sky, OrbitControls, PointerLockControls } from '@react-three/drei';
import {
  EffectComposer,
  Bloom,
  Vignette,
} from '@react-three/postprocessing';
import * as THREE from 'three';
import { useStore } from '@/store';
import { getBlockInfo, BLOCK_TYPES } from '@/lib/blockTypes';
import type { Block, BuildPlan, CameraWaypoint } from '@/lib/types';

/* ─── Constants ─── */
const BLOCK_SIZE = 1;
const TERRAIN_SIZE = 24; // radius in blocks
const TERRAIN_HEIGHT_VARIATION = 2;

/* ─── Terrain Component ─── */
function Terrain() {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const { count, matrices, colors } = useMemo(() => {
    const positions: { matrix: THREE.Matrix4; color: THREE.Color }[] = [];
    const mat = new THREE.Matrix4();
    const grassColor = new THREE.Color('#5d8c3e');
    const dirtColor = new THREE.Color('#8b6914');
    const stoneColor = new THREE.Color('#7f7f7f');

    for (let x = -TERRAIN_SIZE; x <= TERRAIN_SIZE; x++) {
      for (let z = -TERRAIN_SIZE; z <= TERRAIN_SIZE; z++) {
        // Slight height variation using simple noise
        const h = Math.floor(
          Math.sin(x * 0.3) * Math.cos(z * 0.3) * TERRAIN_HEIGHT_VARIATION +
          Math.sin(x * 0.1 + z * 0.15) * 0.5
        );

        // Top block (grass)
        mat.makeTranslation(x * BLOCK_SIZE, h * BLOCK_SIZE, z * BLOCK_SIZE);
        positions.push({ matrix: mat.clone(), color: grassColor.clone() });

        // Fill blocks below
        for (let y = h - 1; y >= h - 2; y--) {
          mat.makeTranslation(x * BLOCK_SIZE, y * BLOCK_SIZE, z * BLOCK_SIZE);
          positions.push({ matrix: mat.clone(), color: y >= h - 1 ? dirtColor.clone() : stoneColor.clone() });
        }
      }
    }

    const matrices = new Float32Array(positions.length * 16);
    const colors = new Float32Array(positions.length * 3);
    positions.forEach((p, i) => {
      p.matrix.toArray(matrices, i * 16);
      colors[i * 3] = p.color.r;
      colors[i * 3 + 1] = p.color.g;
      colors[i * 3 + 2] = p.color.b;
    });

    return { count: positions.length, matrices, colors };
  }, []);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    for (let i = 0; i < count; i++) {
      const m = new THREE.Matrix4();
      m.fromArray(matrices, i * 16);
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, new THREE.Color(colors[i * 3], colors[i * 3 + 1], colors[i * 3 + 2]));
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [count, matrices, colors]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} receiveShadow>
      <boxGeometry args={[BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE]} />
      <meshStandardMaterial roughness={0.9} metalness={0} />
    </instancedMesh>
  );
}

/* ─── Build Blocks (Instanced per type) ─── */
function BuildBlocks({ plan }: { plan: BuildPlan }) {
  const { phase, setBlocksPlaced, setAssemblyProgress, setPhase, setIsAssembling, setCameraMode } = useStore();
  const groupRef = useRef<THREE.Group>(null);
  const meshRefs = useRef<Map<string, THREE.InstancedMesh>>(new Map());
  const particleGeoRef = useRef<THREE.BufferGeometry>(null);

  const animStateRef = useRef({
    startTime: 0,
    started: false,
    completed: false,
    revealedCount: 0,
    landedCount: 0,
  });

  const activeParticles = useRef<{
    x: number; y: number; z: number;
    vx: number; vy: number; vz: number;
    r: number; g: number; b: number;
    age: number; maxAge: number;
  }[]>([]);

  // Group blocks by type
  const blocksByType = useMemo(() => {
    const groups: Record<string, Block[]> = {};
    plan.blocks.forEach((block) => {
      if (!groups[block.type]) groups[block.type] = [];
      groups[block.type].push(block);
    });
    return groups;
  }, [plan]);

  // Sort blocks for assembly order (bottom-up, center-out)
  const sortedBlocks = useMemo(() => {
    const sorted = [...plan.blocks].sort((a, b) => {
      if (a.y !== b.y) return a.y - b.y;
      const distA = a.x * a.x + a.z * a.z;
      const distB = b.x * b.x + b.z * b.z;
      return distA - distB;
    });
    return sorted;
  }, [plan]);

  // Block index lookup: for each block, what's its index within its type group?
  const blockTypeIndex = useMemo(() => {
    const typeCounters: Record<string, number> = {};
    const lookup = new Map<string, number>();
    sortedBlocks.forEach((block) => {
      if (!typeCounters[block.type]) typeCounters[block.type] = 0;
      const key = `${block.x},${block.y},${block.z}`;
      lookup.set(key, typeCounters[block.type]);
      typeCounters[block.type]++;
    });
    return lookup;
  }, [sortedBlocks]);

  // Set up instanced meshes — initially all hidden (scale 0)
  useEffect(() => {
    const dummy = new THREE.Matrix4();
    const zeroScale = new THREE.Matrix4().makeScale(0, 0, 0);

    Object.entries(blocksByType).forEach(([type, blocks]) => {
      const mesh = meshRefs.current.get(type);
      if (!mesh) return;

      blocks.forEach((block, i) => {
        dummy.makeTranslation(
          block.x * BLOCK_SIZE,
          block.y * BLOCK_SIZE,
          block.z * BLOCK_SIZE
        );
        // Start hidden
        const hidden = zeroScale.clone().setPosition(
          block.x * BLOCK_SIZE,
          block.y * BLOCK_SIZE + 15, // Start above
          block.z * BLOCK_SIZE
        );
        mesh.setMatrixAt(i, hidden);

        const info = getBlockInfo(type);
        mesh.setColorAt(i, new THREE.Color(info.color));
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    });

    // Reset animation state
    animStateRef.current = { startTime: 0, started: false, completed: false, revealedCount: 0, landedCount: 0 };
    activeParticles.current = [];
  }, [blocksByType]);

  // Assembly animation frame loop
  useFrame((state, delta) => {
    const anim = animStateRef.current;
    const elapsed = anim.started ? state.clock.elapsedTime - anim.startTime : 0;
    const totalBlocks = sortedBlocks.length;
    const duration = Math.max(6, Math.min(15, totalBlocks / 200)); // 6-15 seconds based on block count
    const t = anim.started ? Math.min(elapsed / duration, 1) : 0;

    // Handle pre-assembled state for landing & prompting phases
    const showAssembled = phase === 'landing' || phase === 'prompting';
    if (showAssembled && !anim.completed) {
      const dummy = new THREE.Matrix4();
      let allFound = true;

      Object.entries(blocksByType).forEach(([type, blocks]) => {
        const mesh = meshRefs.current.get(type);
        if (!mesh) {
          allFound = false;
          return;
        }

        blocks.forEach((block, i) => {
          dummy.identity();
          dummy.setPosition(
            block.x * BLOCK_SIZE,
            block.y * BLOCK_SIZE,
            block.z * BLOCK_SIZE
          );
          mesh.setMatrixAt(i, dummy);
        });
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      });

      if (allFound && Object.keys(blocksByType).length > 0) {
        anim.completed = true;
        anim.started = true;
        anim.revealedCount = totalBlocks;
        anim.landedCount = totalBlocks;
        setBlocksPlaced(totalBlocks);
        setAssemblyProgress(1.0);
      }
    }

    if (phase === 'assembling' && !anim.completed) {
      if (!anim.started) {
        anim.started = true;
        anim.startTime = state.clock.elapsedTime;
      }

      // Custom easing: slow start, fast middle, slow end
      // y = 3t² - 2t³ (smoothstep)
      const eased = t * t * (3 - 2 * t);
      const targetRevealed = Math.floor(eased * totalBlocks);

      // Reveal blocks up to targetRevealed
      const dummy = new THREE.Matrix4();

      for (let i = anim.revealedCount; i < targetRevealed && i < totalBlocks; i++) {
        const block = sortedBlocks[i];
        const mesh = meshRefs.current.get(block.type);
        if (!mesh) continue;

        const key = `${block.x},${block.y},${block.z}`;
        const typeIdx = blockTypeIndex.get(key);
        if (typeIdx === undefined) continue;

        // Animate to final position
        const finalX = block.x * BLOCK_SIZE;
        const finalY = block.y * BLOCK_SIZE;
        const finalZ = block.z * BLOCK_SIZE;

        // Slight overshoot then settle
        const blockT = Math.min((elapsed - (i / totalBlocks) * duration) * 4, 1);
        const bounce = blockT >= 1 ? 1 : 1 - Math.pow(1 - blockT, 3) * (1 + 2.5 * Math.max(0, 1 - blockT));

        const scale = Math.min(bounce * 1.05, 1);
        const yOffset = (1 - bounce) * 8;

        dummy.makeScale(scale, scale, scale);
        dummy.setPosition(finalX, finalY + yOffset, finalZ);
        mesh.setMatrixAt(typeIdx, dummy);
      }

      // Trigger impact particles for blocks that have landed
      for (let i = anim.landedCount; i < targetRevealed && i < totalBlocks; i++) {
        const block = sortedBlocks[i];
        const blockT = (elapsed - (i / totalBlocks) * duration) * 4;
        if (blockT >= 1) {
          // Spawn impact particles
          const info = getBlockInfo(block.type);
          const color = new THREE.Color(info.color);
          const pCount = 5;
          for (let p = 0; p < pCount; p++) {
            const theta = Math.random() * Math.PI * 2;
            const speed = Math.random() * 1.8 + 0.6;
            activeParticles.current.push({
              x: block.x * BLOCK_SIZE,
              y: block.y * BLOCK_SIZE + 0.4,
              z: block.z * BLOCK_SIZE,
              vx: Math.cos(theta) * speed * 0.7,
              vy: (Math.random() * 1.8 + 0.6) * speed * 0.7,
              vz: Math.sin(theta) * speed * 0.7,
              r: color.r,
              g: color.g,
              b: color.b,
              age: 0,
              maxAge: Math.random() * 0.35 + 0.2,
            });
          }
          anim.landedCount = i + 1;
        } else {
          break;
        }
      }

      // Update all dirty meshes
      meshRefs.current.forEach((mesh) => {
        mesh.instanceMatrix.needsUpdate = true;
      });

      anim.revealedCount = targetRevealed;
      setBlocksPlaced(targetRevealed);
      setAssemblyProgress(t);

      // Assembly complete
      if (t >= 1 && !anim.completed) {
        anim.completed = true;

        // Ensure all blocks at final position
        Object.entries(blocksByType).forEach(([type, blocks]) => {
          const mesh = meshRefs.current.get(type);
          if (!mesh) return;
          blocks.forEach((block, i) => {
            dummy.identity();
            dummy.setPosition(
              block.x * BLOCK_SIZE,
              block.y * BLOCK_SIZE,
              block.z * BLOCK_SIZE
            );
            mesh.setMatrixAt(i, dummy);
          });
          mesh.instanceMatrix.needsUpdate = true;
        });

        setIsAssembling(false);

        // Transition to flythrough
        setTimeout(() => {
          setPhase('flythrough');
          setCameraMode('flythrough');
        }, 1000);
      }
    }

    // Update active particles (even if completed/not assembling, to let them fade out)
    const deltaSeconds = Math.min(delta, 0.1);
    const particles = activeParticles.current;
    const gravity = 9.8;
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.age += deltaSeconds;
      if (p.age >= p.maxAge) {
        particles.splice(i, 1);
        continue;
      }
      p.vy -= gravity * deltaSeconds;
      p.x += p.vx * deltaSeconds;
      p.y += p.vy * deltaSeconds;
      p.z += p.vz * deltaSeconds;
    }

    const particleGeo = particleGeoRef.current;
    if (particleGeo) {
      const maxRenderParticles = 400;
      const positions = new Float32Array(maxRenderParticles * 3);
      const colors = new Float32Array(maxRenderParticles * 3);

      for (let i = 0; i < maxRenderParticles; i++) {
        if (i < particles.length) {
          const p = particles[i];
          positions[i * 3] = p.x;
          positions[i * 3 + 1] = p.y;
          positions[i * 3 + 2] = p.z;
          colors[i * 3] = p.r;
          colors[i * 3 + 1] = p.g;
          colors[i * 3 + 2] = p.b;
        } else {
          positions[i * 3 + 1] = -9999;
        }
      }

      let posAttr = particleGeo.getAttribute('position') as THREE.BufferAttribute;
      let colAttr = particleGeo.getAttribute('color') as THREE.BufferAttribute;

      if (!posAttr) {
        particleGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        particleGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      } else {
        (posAttr.array as Float32Array).set(positions);
        posAttr.needsUpdate = true;
        if (colAttr) {
          (colAttr.array as Float32Array).set(colors);
          colAttr.needsUpdate = true;
        }
      }
    }
  });

  return (
    <group ref={groupRef}>
      {Object.entries(blocksByType).map(([type, blocks]) => {
        const info = getBlockInfo(type);
        return (
          <instancedMesh
            key={type}
            ref={(el) => { if (el) meshRefs.current.set(type, el); }}
            args={[undefined, undefined, blocks.length]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[BLOCK_SIZE * 0.98, BLOCK_SIZE * 0.98, BLOCK_SIZE * 0.98]} />
            <meshStandardMaterial
              roughness={0.85}
              metalness={info.emissive ? 0.2 : 0}
              emissive={info.emissive ? new THREE.Color(info.emissive) : undefined}
              emissiveIntensity={info.emissiveIntensity ?? 0}
            />
          </instancedMesh>
        );
      })}

      {/* Assembly impact particles */}
      <points>
        <bufferGeometry ref={particleGeoRef} />
        <pointsMaterial
          size={0.15}
          vertexColors
          transparent
          opacity={0.8}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </group>
  );
}



/* ─── Ambient Dust Particles ─── */
function AmbientParticles() {
  const pointsRef = useRef<THREE.Points>(null);
  const geoRef = useRef<THREE.BufferGeometry>(null);

  const particleData = useMemo(() => {
    const count = 80;
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 50;
      positions[i * 3 + 1] = Math.random() * 25;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 50;
      speeds[i] = Math.random() * 0.3 + 0.1;
    }

    return { count, positions, speeds };
  }, []);

  useEffect(() => {
    if (!geoRef.current) return;
    geoRef.current.setAttribute('position', new THREE.Float32BufferAttribute(particleData.positions, 3));
  }, [particleData]);

  useFrame((state) => {
    if (!geoRef.current) return;
    const posAttr = geoRef.current.getAttribute('position') as THREE.BufferAttribute;
    if (!posAttr) return;
    const arr = posAttr.array as Float32Array;
    const t = state.clock.elapsedTime;

    for (let i = 0; i < particleData.count; i++) {
      const idx = i * 3;
      arr[idx + 1] += particleData.speeds[i] * 0.01;
      arr[idx] += Math.sin(t * 0.5 + i) * 0.003;
      arr[idx + 2] += Math.cos(t * 0.3 + i * 1.5) * 0.003;

      if (arr[idx + 1] > 30) {
        arr[idx + 1] = -2;
        arr[idx] = (Math.random() - 0.5) * 50;
        arr[idx + 2] = (Math.random() - 0.5) * 50;
      }
    }
    posAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry ref={geoRef} />
      <pointsMaterial
        size={0.08}
        color="#ffe4b5"
        transparent
        opacity={0.25}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

/* ─── Ground Height Helper ─── */
const getGroundHeightAt = (x: number, z: number, plan: BuildPlan | null) => {
  const blockX = Math.round(x);
  const blockZ = Math.round(z);

  // Start with terrain height
  let maxY = Math.floor(
    Math.sin(blockX * 0.3) * Math.cos(blockZ * 0.3) * TERRAIN_HEIGHT_VARIATION +
    Math.sin(blockX * 0.1 + blockZ * 0.15) * 0.5
  );

  // Check if any build block is under the user
  if (plan) {
    plan.blocks.forEach((block) => {
      if (block.x === blockX && block.z === blockZ) {
        if (block.y > maxY) {
          // If the block is solid (not water/lava/vine/glass)
          if (
            block.type !== 'water' &&
            block.type !== 'lava' &&
            block.type !== 'vine' &&
            block.type !== 'glass' &&
            !block.type.startsWith('stained_glass')
          ) {
            maxY = block.y;
          }
        }
      }
    });
  }

  return maxY + 0.5; // top surface of block
};

/* ─── Camera Controller ─── */
function CameraController() {
  const { phase, cameraMode, buildPlan, setCameraMode, setPhase } = useStore();
  const { camera } = useThree();
  const orbitRef = useRef<any>(null);
  const pointerLockRef = useRef<any>(null);
  const flythroughRef = useRef({
    active: false,
    startTime: 0,
    waypoints: [] as CameraWaypoint[],
    totalDuration: 0,
  });
  const moveRef = useRef({ forward: false, backward: false, left: false, right: false, jump: false });
  const velocityRef = useRef(new THREE.Vector3());
  const verticalVelocityRef = useRef(0);

  // Start flythrough when phase changes
  useEffect(() => {
    if (phase === 'flythrough' && buildPlan) {
      const waypoints = buildPlan.cameraWaypoints;
      const totalDuration = waypoints.reduce((sum, wp) => sum + wp.duration, 0);
      flythroughRef.current = {
        active: true,
        startTime: -1, // Will be set on first frame
        waypoints,
        totalDuration,
      };
    }
  }, [phase, buildPlan]);

  // Handle keyboard for FPS mode
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase !== 'exploring') return;
      switch (e.code) {
        case 'KeyW': moveRef.current.forward = true; break;
        case 'KeyS': moveRef.current.backward = true; break;
        case 'KeyA': moveRef.current.left = true; break;
        case 'KeyD': moveRef.current.right = true; break;
        case 'Space': moveRef.current.jump = true; break;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyW': moveRef.current.forward = false; break;
        case 'KeyS': moveRef.current.backward = false; break;
        case 'KeyA': moveRef.current.left = false; break;
        case 'KeyD': moveRef.current.right = false; break;
        case 'Space': moveRef.current.jump = false; break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [phase]);

  useFrame((state, delta) => {
    // ─── Flythrough Mode ───
    if (phase === 'flythrough' && flythroughRef.current.active) {
      const ft = flythroughRef.current;
      if (ft.startTime < 0) ft.startTime = state.clock.elapsedTime;

      const elapsed = state.clock.elapsedTime - ft.startTime;
      const t = elapsed / ft.totalDuration;

      if (t >= 1) {
        ft.active = false;
        // Spawn on ground facing center
        const spawnX = 14;
        const spawnZ = 14;
        const spawnY = getGroundHeightAt(spawnX, spawnZ, buildPlan) + 1.62;
        camera.position.set(spawnX, spawnY, spawnZ);
        camera.lookAt(new THREE.Vector3(0, 3, 0));

        setPhase('exploring');
        setCameraMode('fps');
        return;
      }

      // Find current waypoint segment
      let accum = 0;
      let segIdx = 0;
      for (let i = 0; i < ft.waypoints.length; i++) {
        if (elapsed < accum + ft.waypoints[i].duration) {
          segIdx = i;
          break;
        }
        accum += ft.waypoints[i].duration;
      }

      const wp = ft.waypoints[segIdx];
      const nextWp = ft.waypoints[Math.min(segIdx + 1, ft.waypoints.length - 1)];
      const segT = (elapsed - accum) / wp.duration;
      const smoothT = segT * segT * (3 - 2 * segT); // smoothstep

      // Interpolate position
      camera.position.lerpVectors(
        new THREE.Vector3(...wp.position),
        new THREE.Vector3(...nextWp.position),
        smoothT
      );

      // Look at interpolated target
      const target = new THREE.Vector3().lerpVectors(
        new THREE.Vector3(...wp.target),
        new THREE.Vector3(...nextWp.target),
        smoothT
      );
      camera.lookAt(target);
      return;
    }

    // ─── FPS Mode ───
    if (phase === 'exploring' && pointerLockRef.current?.isLocked) {
      const speed = 7;
      const jumpStrength = 5.5;
      const gravity = 16.0;
      const eyeHeight = 1.62;

      const move = moveRef.current;
      const direction = new THREE.Vector3();

      camera.getWorldDirection(direction);
      direction.y = 0;
      direction.normalize();

      const right = new THREE.Vector3().crossVectors(direction, camera.up).normalize();

      velocityRef.current.set(0, 0, 0);

      if (move.forward) velocityRef.current.add(direction);
      if (move.backward) velocityRef.current.sub(direction);
      if (move.right) velocityRef.current.add(right);
      if (move.left) velocityRef.current.sub(right);

      // Horizontal movement
      if (velocityRef.current.length() > 0) {
        velocityRef.current.normalize().multiplyScalar(speed * delta);
        camera.position.add(velocityRef.current);
      }

      // Vertical movement (gravity + jumping)
      const currentGroundY = getGroundHeightAt(camera.position.x, camera.position.z, buildPlan);
      const isGrounded = camera.position.y <= currentGroundY + eyeHeight + 0.05;

      if (isGrounded) {
        verticalVelocityRef.current = 0;
        camera.position.y = currentGroundY + eyeHeight;
        
        if (move.jump) {
          verticalVelocityRef.current = jumpStrength;
        }
      } else {
        verticalVelocityRef.current -= gravity * delta;
        camera.position.y += verticalVelocityRef.current * delta;

        // Prevent falling through ground
        if (camera.position.y < currentGroundY + eyeHeight) {
          camera.position.y = currentGroundY + eyeHeight;
          verticalVelocityRef.current = 0;
        }
      }
    }
  });

  // Handle skip-flythrough click
  useEffect(() => {
    const handleClick = () => {
      if (phase === 'flythrough') {
        flythroughRef.current.active = false;
        
        const spawnX = 14;
        const spawnZ = 14;
        const spawnY = getGroundHeightAt(spawnX, spawnZ, buildPlan) + 1.62;
        camera.position.set(spawnX, spawnY, spawnZ);
        camera.lookAt(new THREE.Vector3(0, 3, 0));

        setPhase('exploring');
        setCameraMode('fps');
      }
    };
    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, [phase, setPhase, setCameraMode, buildPlan, camera]);

  return (
    <>
      {/* Orbit mode for landing / prompting */}
      {(phase === 'landing' || phase === 'prompting' || phase === 'generating' || phase === 'assembling') && (
        <OrbitControls
          ref={orbitRef}
          autoRotate
          autoRotateSpeed={0.4}
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 6}
          maxPolarAngle={Math.PI / 2.5}
          target={[0, 4, 0]}
        />
      )}

      {/* Pointer lock for exploration */}
      {phase === 'exploring' && (
        <PointerLockControls ref={pointerLockRef} />
      )}
    </>
  );
}

/* ─── Scene Lighting ─── */
function SceneLighting() {
  return (
    <>
      <ambientLight intensity={0.6} color="#b8c4e0" />
      <directionalLight
        position={[40, 50, 30]}
        intensity={2.0}
        color="#ffecd2"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.1}
        shadow-camera-far={100}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
      />
      <directionalLight
        position={[-15, 20, -20]}
        intensity={0.4}
        color="#99aacc"
      />
      {/* Rim light from behind for edge definition */}
      <directionalLight
        position={[-30, 15, -30]}
        intensity={0.3}
        color="#ffcc88"
      />
    </>
  );
}

/* ─── Post Processing ─── */
function Effects() {
  const blendFunction = 13; // BlendFunction.SCREEN

  return (
    <EffectComposer>
      <Bloom
        intensity={0.4}
        luminanceThreshold={0.6}
        luminanceSmoothing={0.9}
        mipmapBlur
      />
      <Vignette offset={0.3} darkness={0.6} />
    </EffectComposer>
  );
}

/* ─── Main Scene Export ─── */
export default function Scene3D() {
  const { phase, buildPlan } = useStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="canvas-container">
      <Canvas
        shadows
        camera={{
          position: [30, 22, 30],
          fov: 50,
          near: 0.1,
          far: 500,
        }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1,
        }}
        dpr={[1, 1.5]}
      >
        {/* Sky */}
        <Sky
          distance={450000}
          sunPosition={[80, 30, 50]}
          inclination={0.49}
          azimuth={0.25}
          turbidity={6}
          rayleigh={1.5}
        />

        {/* Fog */}
        <fog attach="fog" args={['#a8c4d8', 60, 180]} />

        {/* Lighting */}
        <SceneLighting />

        {/* Terrain */}
        <Terrain />

        {/* Build Blocks */}
        {buildPlan && <BuildBlocks plan={buildPlan} />}

        {/* Particles */}
        <AmbientParticles />

        {/* Camera */}
        <CameraController />

        {/* Post Processing */}
        <Effects />
      </Canvas>
    </div>
  );
}
