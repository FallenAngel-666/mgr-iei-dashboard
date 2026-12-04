import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

import { createUniverses } from './universes';
import { createNeuralAndStarfield } from './neuralNetwork';
import { createIeiCoinPass } from './ieiCoinPass';

const CinematicPostShader = {
  uniforms: {
    tDiffuse: { value: null },
    uChromatic: { value: 0.0005 },
    uVignette: { value: 0.32 }
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uChromatic;
    uniform float uVignette;
    varying vec2 vUv;

    void main() {
      vec2 offset = (vUv - 0.5) * uChromatic * 2.0;
      float r = texture2D(tDiffuse, vUv + offset).r;
      float g = texture2D(tDiffuse, vUv).g;
      float b = texture2D(tDiffuse, vUv - offset).b;
      float a = texture2D(tDiffuse, vUv).a;

      vec3 col = vec3(r, g, b);
      float dist = length(vUv - 0.5);
      float vig = smoothstep(0.95, 0.32, dist);
      col *= mix(1.0 - uVignette, 1.0, vig);

      gl_FragColor = vec4(col, a);
    }
  `
};

export function NexusCanvas({
  activeUniverse = 'home',
  logoUrl = '/assets/apk-logo.png',
  headerRef = null,
  onHover3DChange = null,
  onCoinClick = null
}) {
  const containerRef = useRef(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const activeRef = useRef(activeUniverse);
  const stateRef = useRef(null);

  // React to destination switches smoothly via GSAP without recreating WebGL context
  useEffect(() => {
    const prev = activeRef.current;
    activeRef.current = activeUniverse;

    const ctx = stateRef.current;
    if (!ctx || prev === activeUniverse) return;

    const {
      universes,
      neural,
      worldCamera,
      postPass,
      getBaseY,
      getBaseScale,
      reducedMotion,
      transitionDirRef
    } = ctx;

    const departing = universes[prev]?.group;
    const arriving = universes[activeUniverse]?.group;
    if (!arriving) return;

    const baseY = getBaseY();
    const baseScale = getBaseScale();
    const dir = transitionDirRef.current;
    transitionDirRef.current = -dir;

    neural.triggerDestinationPulse(activeUniverse);

    if (reducedMotion) {
      if (departing) {
        departing.visible = false;
        departing.position.set(0, baseY, 0);
        departing.scale.setScalar(baseScale);
      }
      arriving.visible = true;
      arriving.position.set(0, baseY, 0);
      arriving.scale.setScalar(baseScale);
      return;
    }

    // Kill any in-flight transition cleanly
    if (departing) {
      gsap.killTweensOf(departing.position);
      gsap.killTweensOf(departing.scale);
      // Recede departing universe AWAY into deep space (NEVER fly across +Z lens)
      gsap.to(departing.position, {
        z: -16,
        x: dir * 5.5,
        duration: 0.85,
        ease: 'power2.in',
        onComplete: () => {
          if (activeRef.current !== prev) {
            departing.visible = false;
          }
        }
      });
      gsap.to(departing.scale, {
        x: 0.08,
        y: 0.08,
        z: 0.08,
        duration: 0.85,
        ease: 'power2.in'
      });
    }

    // Glide arriving universe forward from deep space (z: -20 -> 0)
    gsap.killTweensOf(arriving.position);
    gsap.killTweensOf(arriving.scale);
    arriving.visible = true;
    arriving.position.set(-dir * 1.4, baseY, -20);
    arriving.scale.setScalar(0.22);

    gsap.to(arriving.position, {
      x: 0,
      y: baseY,
      z: 0,
      duration: 1.05,
      ease: 'power3.out'
    });
    gsap.to(arriving.scale, {
      x: baseScale,
      y: baseScale,
      z: baseScale,
      duration: 1.05,
      ease: 'power3.out'
    });

    // Subtle starfield drift, soft FOV breathe & gentle camera bank
    gsap.killTweensOf(neural.starMat.uniforms.uStreakLength);
    gsap.timeline()
      .to(neural.starMat.uniforms.uStreakLength, { value: 1.2, duration: 0.36, ease: 'power2.out' })
      .to(neural.starMat.uniforms.uStreakLength, { value: 0.08, duration: 0.68, ease: 'power2.inOut' });

    gsap.killTweensOf(postPass.uniforms.uChromatic);
    gsap.timeline()
      .to(postPass.uniforms.uChromatic, { value: 0.001, duration: 0.35, ease: 'power2.out' })
      .to(postPass.uniforms.uChromatic, { value: 0.0005, duration: 0.65, ease: 'power2.inOut' });

    gsap.killTweensOf(worldCamera.rotation);
    gsap.timeline()
      .to(worldCamera.rotation, { z: dir * 0.013, duration: 0.4, ease: 'power2.out' })
      .to(worldCamera.rotation, { z: 0, duration: 0.65, ease: 'power2.inOut' });

    gsap.killTweensOf(worldCamera);
    gsap.timeline()
      .to(worldCamera, {
        fov: 47.5,
        duration: 0.38,
        ease: 'power2.out',
        onUpdate: () => worldCamera.updateProjectionMatrix()
      })
      .to(worldCamera, {
        fov: 45,
        duration: 0.66,
        ease: 'power2.inOut',
        onUpdate: () => worldCamera.updateProjectionMatrix()
      });
  }, [activeUniverse]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionQuery.matches;
    const handleMotionChange = (e) => {
      reducedMotion = e.matches;
      if (stateRef.current) stateRef.current.reducedMotion = e.matches;
    };
    motionQuery.addEventListener('change', handleMotionChange);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
    } catch {
      setWebglFailed(true);
      return () => motionQuery.removeEventListener('change', handleMotionChange);
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    let isMobile = width < 768;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    // World Scene & Camera
    const worldScene = new THREE.Scene();
    const pmremWorld = new THREE.PMREMGenerator(renderer);
    const worldEnvTex = pmremWorld.fromScene(new RoomEnvironment(), 0.05).texture;
    worldScene.environment = worldEnvTex;

    const worldCamera = new THREE.PerspectiveCamera(45, Math.max(width, 1) / Math.max(height, 1), 0.1, 100);
    worldCamera.position.set(0, 0, reducedMotion ? 9.2 : 10.6);

    // Subtle studio lighting for World Scene
    const dirLight = new THREE.DirectionalLight(0xeef6ff, 1.9);
    dirLight.position.set(5, 6, 7);
    worldScene.add(dirLight);

    const goldRim = new THREE.DirectionalLight(0xf0b938, 1.15);
    goldRim.position.set(-6, -3, 3);
    worldScene.add(goldRim);

    const ambLight = new THREE.AmbientLight(0x88b4f2, 0.72);
    worldScene.add(ambLight);

    // Neural Network + GPU Starfield
    const neural = createNeuralAndStarfield({ isMobile });
    worldScene.add(neural.group);

    // 7 Distinct 3D Universes
    const { universes, dispose: disposeUniverses } = createUniverses({ isMobile });
    const getBaseY = () => (isMobile ? 1.55 : 0);
    const getBaseScale = () => (isMobile ? 0.74 : 1.0);

    Object.entries(universes).forEach(([id, u]) => {
      u.group.visible = id === activeRef.current;
      u.group.position.set(0, getBaseY(), 0);
      u.group.scale.setScalar(getBaseScale());
      worldScene.add(u.group);
    });

    // Postprocessing pipeline
    const composer = new EffectComposer(renderer);
    composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    composer.setSize(width, height);

    const renderPass = new RenderPass(worldScene, worldCamera);
    composer.addPass(renderPass);

    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      isMobile ? 0.16 : 0.22,
      0.42,
      0.85
    );
    composer.addPass(bloomPass);

    const postPass = new ShaderPass(CinematicPostShader);
    composer.addPass(postPass);

    const outputPass = new OutputPass();
    composer.addPass(outputPass);

    // Permanent Depth-Cleared Top-Left IEI Energy Core & Coin Pass
    const coinPass = createIeiCoinPass(renderer, { logoUrl, isMobile });

    const syncLayout = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      isMobile = w < 768;

      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h);
      composer.setPixelRatio(dpr);
      composer.setSize(w, h);
      bloomPass.strength = isMobile ? 0.16 : 0.22;

      worldCamera.aspect = Math.max(w, 1) / Math.max(h, 1);
      worldCamera.updateProjectionMatrix();

      const headerH = headerRef?.current ? headerRef.current.getBoundingClientRect().height : (isMobile ? 84 : 98);
      coinPass.updateLayout(w, h, headerH, isMobile);

      const cur = universes[activeRef.current]?.group;
      if (cur && !gsap.isTweening(cur.position)) {
        cur.position.y = getBaseY();
        cur.scale.setScalar(getBaseScale());
      }
    };
    syncLayout();

    // Gentle initial camera settle-in (~1.1s) with NO blocking Skip Intro overlay
    if (!reducedMotion) {
      gsap.to(worldCamera.position, {
        z: 9.2,
        duration: 1.1,
        ease: 'power3.out'
      });
    }

    stateRef.current = {
      universes,
      neural,
      worldCamera,
      postPass,
      getBaseY,
      getBaseScale,
      reducedMotion,
      transitionDirRef: { current: 1 }
    };

    // Interactive Pointer Drag with Smooth Momentum + 3D Raycasting
    let isDragging = false;
    let pointerDownX = 0;
    let pointerDownY = 0;
    let lastX = 0;
    let lastY = 0;
    let velX = 0;
    let velY = 0;

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let lastHover3D = false;

    const updateHover3D = (clientX, clientY) => {
      const rect = renderer.domElement.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      ndc.y = -((clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;

      raycaster.setFromCamera(ndc, coinPass.coinCamera);
      const coinHit = raycaster.intersectObject(coinPass.hitMesh, false).length > 0;

      let worldHit = false;
      if (!coinHit) {
        const curGroup = universes[activeRef.current]?.group;
        if (curGroup && curGroup.visible) {
          raycaster.setFromCamera(ndc, worldCamera);
          worldHit = raycaster.intersectObject(curGroup, true).length > 0;
        }
      }

      const hovered = coinHit || worldHit;
      if (hovered !== lastHover3D) {
        lastHover3D = hovered;
        if (onHover3DChange) onHover3DChange(hovered);
      }
      return coinHit;
    };

    const handlePointerDown = (e) => {
      // Do not hijack drags starting on interactive HUD cards/buttons/links/inputs
      if (e.target.closest('button, a, input, textarea, select, [data-hud-interactive="true"]')) {
        return;
      }
      isDragging = true;
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const handlePointerMove = (e) => {
      if (isDragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        velY += dx * 0.0022;
        velX += dy * 0.0018;
        lastX = e.clientX;
        lastY = e.clientY;
      } else {
        updateHover3D(e.clientX, e.clientY);
      }
    };

    const handlePointerUp = (e) => {
      if (!isDragging) return;
      isDragging = false;
      const dist = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
      if (dist < 6) {
        const clickedCoin = updateHover3D(e.clientX, e.clientY);
        if (clickedCoin) {
          coinPass.triggerPulse();
          if (onCoinClick) onCoinClick();
        }
      }
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });

    const resizeObserver = new ResizeObserver(syncLayout);
    resizeObserver.observe(container);
    window.addEventListener('resize', syncLayout);

    // Animation loop
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      const curUniverse = universes[activeRef.current];
      if (curUniverse && curUniverse.group) {
        if (!reducedMotion) {
          curUniverse.update(dt, elapsed);
        }

        // Apply drag momentum & gentle X tilt recovery
        curUniverse.group.rotation.y += velY;
        curUniverse.group.rotation.x = THREE.MathUtils.clamp(
          curUniverse.group.rotation.x + velX,
          -0.65,
          0.65
        );
        velX *= 0.93;
        velY *= 0.93;
        if (!isDragging && Math.abs(velX) < 0.0005) {
          curUniverse.group.rotation.x *= 0.97;
        }
      }

      neural.update(dt, elapsed, reducedMotion);
      coinPass.update(dt, elapsed, reducedMotion);

      // Pass 1: World + Neural Network + PostProcessing
      renderer.autoClear = true;
      composer.render();

      // Pass 2: Permanent Depth-Cleared Top-Left IEI Energy Core & Coin
      coinPass.render();
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      motionQuery.removeEventListener('change', handleMotionChange);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('resize', syncLayout);
      resizeObserver.disconnect();

      gsap.killTweensOf(worldCamera);
      gsap.killTweensOf(worldCamera.position);
      gsap.killTweensOf(worldCamera.rotation);

      disposeUniverses();
      neural.dispose();
      coinPass.dispose();
      composer.dispose();
      worldEnvTex.dispose();
      pmremWorld.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      stateRef.current = null;
    };
  }, [logoUrl]);

  if (webglFailed) {
    return (
      <div
        className="fixed inset-0 z-0 iei-nexus-canvas-bg pointer-events-none"
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-0 iei-nexus-canvas-bg overflow-hidden select-none"
      aria-hidden="true"
    />
  );
}
