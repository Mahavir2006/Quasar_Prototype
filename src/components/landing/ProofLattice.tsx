'use client';

import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';

function LatticeFallback() {
  return (
    <div
      className="absolute inset-0"
      style={{ background: 'radial-gradient(ellipse at center, var(--color-bg-2) 0%, var(--color-bg-0) 70%)' }}
    >
      <svg viewBox="0 0 400 400" className="w-full h-full text-ink-3" style={{ opacity: 0.12 }}>
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>
    </div>
  );
}

export function ProofLattice() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setWebglFailed(true);
      return;
    }

    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      const id = window.requestIdleCallback(() => setMounted(true));
      return () => window.cancelIdleCallback(id);
    }

    const timer = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!mounted || webglFailed) return;
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    } catch {
      setWebglFailed(true);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 1.5, 4);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xff8a00, 0.5);
    directionalLight.position.set(2, 4, 2);
    scene.add(directionalLight);
    const pointLight = new THREE.PointLight(0xff8a00, 0.3, 0, 2);
    pointLight.position.set(-2, 2, -2);
    scene.add(pointLight);

    const nodes: THREE.Mesh[] = [];
    const baseY: number[] = [];
    const nodeGeometry = new THREE.SphereGeometry(0.02, 8, 8);
    const nodeMaterial = new THREE.MeshBasicMaterial({ color: 0x333344, transparent: true, opacity: 0.6 });
    const glowMaterial = new THREE.MeshBasicMaterial({ color: 0xff8a00, transparent: true, opacity: 0.8 });

    const gridSize = 6;
    const spacing = 0.3;

    for (let x = 0; x < gridSize; x++) {
      for (let y = 0; y < gridSize; y++) {
        for (let z = 0; z < gridSize; z++) {
          const node = new THREE.Mesh(nodeGeometry, nodeMaterial);
          const py = (y - gridSize / 2) * spacing;
          node.position.set(
            (x - gridSize / 2) * spacing,
            py,
            (z - gridSize / 2) * spacing
          );
          scene.add(node);
          nodes.push(node);
          baseY.push(py);
        }
      }
    }

    const edgeGeometry = new THREE.BufferGeometry();
    const edgePositions: number[] = [];
    for (let i = 0; i < nodes.length; i++) {
      const nodeI = nodes[i];
      if (!nodeI) continue;
      for (let j = i + 1; j < nodes.length; j++) {
        const nodeJ = nodes[j];
        if (!nodeJ) continue;
        if (nodeI.position.distanceTo(nodeJ.position) < spacing * 1.5) {
          edgePositions.push(
            nodeI.position.x, nodeI.position.y, nodeI.position.z,
            nodeJ.position.x, nodeJ.position.y, nodeJ.position.z
          );
        }
      }
    }
    edgeGeometry.setAttribute('position', new THREE.Float32BufferAttribute(edgePositions, 3));
    const edgeMaterial = new THREE.LineBasicMaterial({ color: 0x222233, transparent: true, opacity: 0.3 });
    const edges = new THREE.LineSegments(edgeGeometry, edgeMaterial);
    scene.add(edges);

    const hashRing = new THREE.Group();
    const ringRadius = 1.5;
    const hashNodes = 12;
    const ringMaterials: THREE.MeshBasicMaterial[] = [];

    for (let i = 0; i < hashNodes; i++) {
      const angle = (i / hashNodes) * Math.PI * 2;
      const mat = glowMaterial.clone();
      ringMaterials.push(mat);
      const node = new THREE.Mesh(nodeGeometry, mat);
      node.position.set(Math.cos(angle) * ringRadius, 0, Math.sin(angle) * ringRadius);
      node.scale.setScalar(1.5);
      hashRing.add(node);
    }

    const ringEdgeGeometry = new THREE.BufferGeometry();
    const ringPositions: number[] = [];
    for (let i = 0; i < hashNodes; i++) {
      const next = (i + 1) % hashNodes;
      const angle1 = (i / hashNodes) * Math.PI * 2;
      const angle2 = (next / hashNodes) * Math.PI * 2;
      ringPositions.push(
        Math.cos(angle1) * ringRadius, 0, Math.sin(angle1) * ringRadius,
        Math.cos(angle2) * ringRadius, 0, Math.sin(angle2) * ringRadius
      );
    }
    ringEdgeGeometry.setAttribute('position', new THREE.Float32BufferAttribute(ringPositions, 3));
    const ringEdgeMaterial = new THREE.LineBasicMaterial({ color: 0xff8a00, transparent: true, opacity: 0.5 });
    const ringEdges = new THREE.LineSegments(ringEdgeGeometry, ringEdgeMaterial);
    hashRing.add(ringEdges);
    hashRing.position.y = -1.05;
    scene.add(hashRing);

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };
    const handlePointerMove = (e: PointerEvent) => {
      pointerTarget.x = (e.clientX / window.innerWidth - 0.5) * 0.8;
      pointerTarget.y = (e.clientY / window.innerHeight - 0.5) * 0.5;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const animate = (now: number) => {
      const delta = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      elapsed += delta;

      pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * 0.05;
      pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * 0.05;

      nodes.forEach((node, i) => {
        const offset = i * 0.1;
        node.position.y = (baseY[i] ?? 0) + Math.sin(elapsed * 0.5 + offset) * 0.05;
        node.rotation.y += delta * 0.1;
      });

      hashRing.rotation.y += delta * 0.15;
      hashRing.children.forEach((child, i) => {
        if (child instanceof THREE.Mesh) {
          const pulsePhase = (elapsed * 0.4 + i * 0.08) % 1;
          const intensity = Math.sin(pulsePhase * Math.PI * 2) * 0.3 + 0.7;
          (child.material as THREE.MeshBasicMaterial).opacity = intensity;
          child.scale.setScalar(1 + intensity * 0.5);
        }
      });

      camera.position.x = Math.sin(elapsed * 0.1) * 2.6 + pointerCurrent.x;
      camera.position.z = Math.cos(elapsed * 0.1) * 2.6 + 4.4;
      camera.position.y = 1.15 - pointerCurrent.y;
      camera.lookAt(0, -0.15, 0);

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      nodeGeometry.dispose();
      nodeMaterial.dispose();
      glowMaterial.dispose();
      edgeGeometry.dispose();
      edgeMaterial.dispose();
      ringEdgeGeometry.dispose();
      ringEdgeMaterial.dispose();
      ringMaterials.forEach(m => m.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [mounted, webglFailed]);

  if (!mounted || webglFailed) {
    return <LatticeFallback />;
  }

  return <div ref={containerRef} className="relative w-full h-full" />;
}
