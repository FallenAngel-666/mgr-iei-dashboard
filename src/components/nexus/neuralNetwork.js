import * as THREE from 'three';
import gsap from 'gsap';
import { createRadialGlowTexture } from './earthTextureBuilder';

const DESTINATION_SOMA_COORDS = {
  home: new THREE.Vector3(0, 3.3, -4.8),
  'about-iei': new THREE.Vector3(-4.6, 2.2, -5.4),
  divisions: new THREE.Vector3(4.9, 1.9, -5.2),
  events: new THREE.Vector3(-4.8, -2.0, -5.6),
  membership: new THREE.Vector3(4.6, -2.1, -5.4),
  governance: new THREE.Vector3(-2.6, -3.2, -6.2),
  contact: new THREE.Vector3(2.8, -3.1, -6.0)
};

function createAxonShaderMaterial(baseColor = 0x087cff, pulseColor = 0x00d9ff) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uBoost: { value: 0 },
      uPhase: { value: Math.random() * 10 },
      uBaseColor: { value: new THREE.Color(baseColor) },
      uPulseColor: { value: new THREE.Color(pulseColor) },
      uGoldColor: { value: new THREE.Color(0xf0b938) }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uBoost;
      uniform float uPhase;
      uniform vec3 uBaseColor;
      uniform vec3 uPulseColor;
      uniform vec3 uGoldColor;
      varying vec2 vUv;

      void main() {
        float speed = 0.45 + uBoost * 1.45;
        float t = fract(vUv.x * 2.0 - uTime * speed + uPhase);
        float impulse = smoothstep(0.18, 0.0, abs(t - 0.5));
        float secondary = smoothstep(0.12, 0.0, abs(fract(t + 0.5) - 0.5)) * 0.65;

        vec3 activeColor = mix(uPulseColor, uGoldColor, clamp(uBoost * 0.85, 0.0, 1.0));
        vec3 col = mix(uBaseColor * 0.45, activeColor, clamp(impulse + secondary, 0.0, 1.0));
        float alpha = 0.16 + impulse * (0.48 + uBoost * 0.35) + secondary * 0.22;

        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.85));
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
}

/**
 * Creates the Living 3D Neural Network (soma nodes, GLSL branching axons,
 * synaptic particles, wave pulses) and GPU Starfield.
 */
export function createNeuralAndStarfield({ isMobile = false } = {}) {
  const group = new THREE.Group();
  const disposables = [];
  const track = (obj) => { disposables.push(obj); return obj; };

  const particleTex = track(createRadialGlowTexture('rgba(255,255,255,1)', 'rgba(0,217,255,0.45)'));

  // --------------------------------------------------------------------------
  // 1. GPU Starfield with uStreakLength uniform
  // --------------------------------------------------------------------------
  const starCount = isMobile ? 900 : 2100;
  const sPos = new Float32Array(starCount * 3);
  const sPhase = new Float32Array(starCount);
  const sSize = new Float32Array(starCount);
  const sColor = new Float32Array(starCount * 3);

  const palette = [
    new THREE.Color(0xcbe6ff),
    new THREE.Color(0x00d9ff),
    new THREE.Color(0x087cff),
    new THREE.Color(0xf0b938)
  ];

  for (let i = 0; i < starCount; i++) {
    sPos[i * 3] = (Math.random() - 0.5) * 44;
    sPos[i * 3 + 1] = (Math.random() - 0.5) * 28;
    sPos[i * 3 + 2] = -2 - Math.random() * 34;
    sPhase[i] = Math.random() * Math.PI * 2;
    sSize[i] = 1.2 + Math.random() * 2.2;
    const c = palette[i % 11 === 0 ? 3 : i % 3];
    sColor[i * 3] = c.r;
    sColor[i * 3 + 1] = c.g;
    sColor[i * 3 + 2] = c.b;
  }

  const starGeo = track(new THREE.BufferGeometry());
  starGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  starGeo.setAttribute('aPhase', new THREE.BufferAttribute(sPhase, 1));
  starGeo.setAttribute('aSize', new THREE.BufferAttribute(sSize, 1));
  starGeo.setAttribute('aColor', new THREE.BufferAttribute(sColor, 3));

  const starMat = track(new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uStreakLength: { value: 0.08 },
      uPixelRatio: { value: isMobile ? 1.2 : 1.6 }
    },
    vertexShader: `
      attribute float aPhase;
      attribute float aSize;
      attribute vec3 aColor;
      uniform float uTime;
      uniform float uStreakLength;
      uniform float uPixelRatio;
      varying vec3 vColor;
      varying float vTwinkle;
      varying float vStreak;

      void main() {
        vColor = aColor;
        vStreak = uStreakLength;
        vTwinkle = 0.55 + 0.45 * sin(uTime * 1.4 + aPhase);
        vec3 pos = position;
        pos.z = mod(pos.z + uTime * (0.28 + uStreakLength * 1.2) + 36.0, 34.0) - 36.0;
        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = clamp((aSize * uPixelRatio * (1.0 + uStreakLength * 0.45)) * (14.0 / -mvPosition.z), 1.5, 11.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vTwinkle;
      varying float vStreak;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        uv.y *= 1.0 / (1.0 + vStreak * 0.55);
        float d = length(uv);
        float alpha = smoothstep(0.5, 0.05, d) * vTwinkle * 0.78;
        gl_FragColor = vec4(vColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  }));

  const starField = new THREE.Points(starGeo, starMat);
  group.add(starField);

  // --------------------------------------------------------------------------
  // 2. Soma Nodes (7 Primary + 14 Secondary Interneurons)
  // --------------------------------------------------------------------------
  const somaNodes = {};
  const allNodePositions = [];

  const somaGeo = track(new THREE.SphereGeometry(0.14, 16, 16));
  const waveRingGeo = track(new THREE.RingGeometry(0.18, 0.24, 32));

  Object.entries(DESTINATION_SOMA_COORDS).forEach(([id, pos]) => {
    const somaMat = track(new THREE.MeshBasicMaterial({
      color: id === 'home' ? 0xf0b938 : 0x00d9ff,
      transparent: true,
      opacity: 0.85
    }));
    const somaMesh = new THREE.Mesh(somaGeo, somaMat);
    somaMesh.position.copy(pos);

    const waveMat = track(new THREE.MeshBasicMaterial({
      color: 0xf0b938,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0
    }));
    const waveRing = new THREE.Mesh(waveRingGeo, waveMat);
    waveRing.position.copy(pos);

    group.add(somaMesh, waveRing);
    somaNodes[id] = { mesh: somaMesh, mat: somaMat, waveRing, waveMat, pos, linkedAxons: [] };
    allNodePositions.push({ id, pos });
  });

  // 14 Secondary Interneurons in deeper layers
  const interGeo = track(new THREE.SphereGeometry(0.075, 10, 10));
  const interMat = track(new THREE.MeshBasicMaterial({ color: 0x087cff, transparent: true, opacity: 0.55 }));
  const interPositions = [];
  for (let i = 0; i < 14; i++) {
    const angle = (i / 14) * Math.PI * 2 + 0.3;
    const rad = 4.2 + (i % 3) * 1.45;
    const p = new THREE.Vector3(
      Math.cos(angle) * rad,
      Math.sin(angle * 1.3) * 3.1,
      -6.2 - (i % 4) * 2.1
    );
    const inter = new THREE.Mesh(interGeo, interMat);
    inter.position.copy(p);
    group.add(inter);
    interPositions.push(p);
  }

  // --------------------------------------------------------------------------
  // 3. Curved CatmullRomCurve3 Branching Axons + GLSL Impulse Shader
  // --------------------------------------------------------------------------
  const axons = [];
  const primaryIds = Object.keys(DESTINATION_SOMA_COORDS);

  const connectCurve = (startPos, endPos, ownerIdA, ownerIdB = null) => {
    const mid = startPos.clone().lerp(endPos, 0.5);
    mid.x += (Math.random() - 0.5) * 1.4;
    mid.y += (Math.random() - 0.5) * 1.1;
    mid.z -= 0.7 + Math.random() * 1.0;

    const curve = new THREE.CatmullRomCurve3([startPos, mid, endPos]);
    const tubeGeo = track(new THREE.TubeGeometry(curve, isMobile ? 20 : 32, 0.014, 6, false));
    const mat = track(createAxonShaderMaterial(0x087cff, 0x00d9ff));
    const mesh = new THREE.Mesh(tubeGeo, mat);
    group.add(mesh);

    const record = { curve, mat, speedOffset: Math.random() };
    axons.push(record);
    if (ownerIdA && somaNodes[ownerIdA]) somaNodes[ownerIdA].linkedAxons.push(record);
    if (ownerIdB && somaNodes[ownerIdB]) somaNodes[ownerIdB].linkedAxons.push(record);
  };

  // Ring & cross-links between primary destination soma nodes
  for (let i = 0; i < primaryIds.length; i++) {
    const a = primaryIds[i];
    const b = primaryIds[(i + 1) % primaryIds.length];
    connectCurve(somaNodes[a].pos, somaNodes[b].pos, a, b);

    // Connect each destination to 2 secondary interneurons
    const interA = interPositions[i * 2];
    const interB = interPositions[i * 2 + 1];
    connectCurve(somaNodes[a].pos, interA, a);
    connectCurve(somaNodes[a].pos, interB, a);
  }

  // Connect adjacent interneurons for background neural web
  for (let i = 0; i < interPositions.length; i++) {
    const next = interPositions[(i + 3) % interPositions.length];
    connectCurve(interPositions[i], next, null);
  }

  // --------------------------------------------------------------------------
  // 4. Travelling Synaptic Particles gliding along axons
  // --------------------------------------------------------------------------
  const synCount = axons.length;
  const synPositions = new Float32Array(synCount * 3);
  const synGeo = track(new THREE.BufferGeometry());
  synGeo.setAttribute('position', new THREE.BufferAttribute(synPositions, 3));
  const synMat = track(new THREE.PointsMaterial({
    size: 0.22,
    map: particleTex,
    color: 0x67e8f9,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  }));
  const synapticPoints = new THREE.Points(synGeo, synMat);
  group.add(synapticPoints);

  const tmpVec = new THREE.Vector3();

  function triggerDestinationPulse(destId) {
    const target = somaNodes[destId];
    if (!target) return;

    // Expanding activation wave ring on selected destination soma
    target.waveRing.scale.setScalar(1);
    target.waveMat.opacity = 0.95;
    gsap.killTweensOf(target.waveRing.scale);
    gsap.killTweensOf(target.waveMat);
    gsap.to(target.waveRing.scale, { x: 6.5, y: 6.5, duration: 1.05, ease: 'power2.out' });
    gsap.to(target.waveMat, { opacity: 0, duration: 1.05, ease: 'power2.out' });

    // Accelerate synaptic pulses along linked axons
    target.linkedAxons.forEach((ax) => {
      gsap.killTweensOf(ax.mat.uniforms.uBoost);
      gsap.fromTo(
        ax.mat.uniforms.uBoost,
        { value: 1.25 },
        { value: 0.0, duration: 1.4, ease: 'power2.out' }
      );
    });
  }

  function update(dt, elapsed, reducedMotion = false) {
    const t = reducedMotion ? 0 : elapsed;
    starMat.uniforms.uTime.value = t;

    for (let i = 0; i < axons.length; i++) {
      const ax = axons[i];
      ax.mat.uniforms.uTime.value = t;
      const boost = ax.mat.uniforms.uBoost.value;
      const progress = (t * (0.18 + boost * 0.45) + ax.speedOffset) % 1;
      ax.curve.getPointAt(progress, tmpVec);
      synPositions[i * 3] = tmpVec.x;
      synPositions[i * 3 + 1] = tmpVec.y;
      synPositions[i * 3 + 2] = tmpVec.z;
    }
    synGeo.attributes.position.needsUpdate = true;

    // Gently orient wave rings toward camera
    Object.values(somaNodes).forEach((s) => {
      s.mesh.rotation.y += dt * 0.4;
    });
  }

  function dispose() {
    disposables.forEach((d) => {
      if (d && typeof d.dispose === 'function') d.dispose();
    });
  }

  return {
    group,
    starMat,
    triggerDestinationPulse,
    update,
    dispose
  };
}
