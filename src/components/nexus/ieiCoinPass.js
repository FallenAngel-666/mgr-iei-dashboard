import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createRadialGlowTexture } from './earthTextureBuilder';

/**
 * Dedicated depth-cleared 3D overlay pass for the Permanent Top-Left
 * IEI Chartered Coin & Arctic-Inspired Mechanical Energy Core.
 */
export function createIeiCoinPass(renderer, { logoUrl = '/assets/apk-logo.png', isMobile = false } = {}) {
  const coinScene = new THREE.Scene();
  const coinCamera = new THREE.PerspectiveCamera(38, 1, 0.1, 40);
  coinCamera.position.set(0, 0, 12.0);

  // Environment reflections via PMREMGenerator + RoomEnvironment
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  coinScene.environment = envTexture;

  // Dedicated crisp studio lighting for metallic gold, brushed silver & porcelain face
  const keyLight = new THREE.DirectionalLight(0xfff4dc, 2.2);
  keyLight.position.set(4, 5, 8);
  coinScene.add(keyLight);

  const rimCyanLight = new THREE.DirectionalLight(0x00d9ff, 1.4);
  rimCyanLight.position.set(-5, -2, 4);
  coinScene.add(rimCyanLight);

  const fillLight = new THREE.AmbientLight(0xdbeafe, 0.85);
  coinScene.add(fillLight);

  // Root anchor positioned in top-left screen space
  const anchorGroup = new THREE.Group();
  coinScene.add(anchorGroup);

  const coreRig = new THREE.Group();
  anchorGroup.add(coreRig);

  // Disposables registry
  const disposables = [];
  const trackGeo = (g) => { disposables.push(g); return g; };
  const trackMat = (m) => { disposables.push(m); return m; };
  const trackTex = (t) => { disposables.push(t); return t; };

  // Materials
  const goldMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0xf0b938,
    metalness: 0.92,
    roughness: 0.2,
    envMapIntensity: 1.5
  }));

  const silverMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0xdbe5f3,
    metalness: 0.9,
    roughness: 0.24,
    envMapIntensity: 1.4
  }));

  const titaniumMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x1b273c,
    metalness: 0.85,
    roughness: 0.34,
    envMapIntensity: 1.15
  }));

  const cyanCoilMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x00d9ff,
    emissive: 0x00a8e8,
    emissiveIntensity: 1.45,
    metalness: 0.5,
    roughness: 0.2
  }));

  // --------------------------------------------------------------------------
  // 1. Thick 3D Metallic IEI Coin (rotates smoothly ~0.78 rad/s around Y)
  // --------------------------------------------------------------------------
  const coinSpinner = new THREE.Group();
  coreRig.add(coinSpinner);

  const coinRadius = 0.82;
  const coinDepth = 0.14;

  // Metallic cylinder edge
  const edgeGeo = trackGeo(new THREE.CylinderGeometry(coinRadius, coinRadius, coinDepth, 64, 1, false));
  edgeGeo.rotateX(Math.PI / 2); // align flat faces along +/- Z
  const coinBody = new THREE.Mesh(edgeGeo, goldMat);
  coinSpinner.add(coinBody);

  // Dual gold & brushed silver bezels on both +Z and -Z faces
  const outerBezelGeo = trackGeo(new THREE.TorusGeometry(coinRadius + 0.015, 0.036, 16, 64));
  const innerSilverBezelGeo = trackGeo(new THREE.TorusGeometry(coinRadius - 0.055, 0.022, 14, 64));

  const frontGoldBezel = new THREE.Mesh(outerBezelGeo, goldMat);
  frontGoldBezel.position.z = coinDepth / 2;
  const backGoldBezel = new THREE.Mesh(outerBezelGeo, goldMat);
  backGoldBezel.position.z = -coinDepth / 2;
  coinSpinner.add(frontGoldBezel, backGoldBezel);

  const frontSilverBezel = new THREE.Mesh(innerSilverBezelGeo, silverMat);
  frontSilverBezel.position.z = coinDepth / 2 + 0.008;
  const backSilverBezel = new THREE.Mesh(innerSilverBezelGeo, silverMat);
  backSilverBezel.position.z = -coinDepth / 2 - 0.008;
  coinSpinner.add(frontSilverBezel, backSilverBezel);

  // Porcelain-white medallic face backing so the unmodified blue IEI PNG stays razor sharp
  const faceBackingMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0xf8fbff,
    metalness: 0.12,
    roughness: 0.35
  }));
  const faceDiscGeo = trackGeo(new THREE.CircleGeometry(coinRadius - 0.06, 64));

  const frontBacking = new THREE.Mesh(faceDiscGeo, faceBackingMat);
  frontBacking.position.z = coinDepth / 2 + 0.003;
  const backBacking = new THREE.Mesh(faceDiscGeo, faceBackingMat);
  backBacking.rotation.y = Math.PI;
  backBacking.position.z = -coinDepth / 2 - 0.003;
  coinSpinner.add(frontBacking, backBacking);

  // Exact unmodified official IEI Chartered Institution PNG mapped at native 530:471 ratio
  const emblemLoader = new THREE.TextureLoader();
  const emblemTex = trackTex(emblemLoader.load(logoUrl || '/assets/apk-logo.png', (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = isMobile ? 2 : 8;
    tex.needsUpdate = true;
  }));
  emblemTex.colorSpace = THREE.SRGBColorSpace;

  const emblemMat = trackMat(new THREE.MeshBasicMaterial({
    map: emblemTex,
    transparent: true,
    alphaTest: 0.02,
    side: THREE.FrontSide
  }));

  // Preserve 530x471 aspect ratio cleanly inside the circular coin bezel
  const emblemWidth = 1.24;
  const emblemHeight = emblemWidth * (471 / 530);
  const emblemPlaneGeo = trackGeo(new THREE.PlaneGeometry(emblemWidth, emblemHeight));

  const frontEmblem = new THREE.Mesh(emblemPlaneGeo, emblemMat);
  frontEmblem.position.z = coinDepth / 2 + 0.012;

  const backEmblem = new THREE.Mesh(emblemPlaneGeo, emblemMat);
  backEmblem.rotation.y = Math.PI;
  backEmblem.position.z = -coinDepth / 2 - 0.012;

  coinSpinner.add(frontEmblem, backEmblem);

  // --------------------------------------------------------------------------
  // 2. Arctic-Inspired Mechanical Energy Core Rings & Cyan Energy Coil
  // --------------------------------------------------------------------------
  // Inner Cyan Energy Coil
  const coilRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(1.01, 0.016, 12, 72)),
    cyanCoilMat
  );
  coreRig.add(coilRing);

  // Inner metallic gold precision collar with 4 cardinal rivets
  const goldTurbineGroup = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const arc = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.12, 0.024, 12, 24, Math.PI * 0.34)),
      goldMat
    );
    arc.rotation.z = (i * Math.PI) / 2 + 0.22;
    goldTurbineGroup.add(arc);
  }
  coreRig.add(goldTurbineGroup);

  // Dark titanium notched shroud ring
  const titaniumRingGroup = new THREE.Group();
  titaniumRingGroup.add(new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(1.23, 0.032, 12, 64)),
    titaniumMat
  ));
  const finGeo = trackGeo(new THREE.BoxGeometry(0.055, 0.11, 0.05));
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const fin = new THREE.Mesh(finGeo, i % 3 === 0 ? goldMat : silverMat);
    fin.position.set(Math.cos(angle) * 1.23, Math.sin(angle) * 1.23, 0);
    fin.rotation.z = angle + Math.PI / 2;
    titaniumRingGroup.add(fin);
  }
  coreRig.add(titaniumRingGroup);

  // Outer counter-rotating brushed silver turbine blades (3 sweeping segments)
  const silverTurbineGroup = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const outerArc = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.37, 0.022, 12, 28, Math.PI * 0.44)),
      silverMat
    );
    outerArc.rotation.z = (i * Math.PI * 2) / 3;
    silverTurbineGroup.add(outerArc);

    const tipAngle = (i * Math.PI * 2) / 3;
    const tipNode = new THREE.Mesh(
      trackGeo(new THREE.OctahedronGeometry(0.042, 0)),
      cyanCoilMat
    );
    tipNode.position.set(Math.cos(tipAngle) * 1.37, Math.sin(tipAngle) * 1.37, 0);
    silverTurbineGroup.add(tipNode);
  }
  coreRig.add(silverTurbineGroup);

  // Orbiting micro-particles around core
  const particleCount = isMobile ? 28 : 48;
  const pPositions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    const a = (i / particleCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
    const r = 1.05 + Math.random() * 0.44;
    pPositions[i * 3] = Math.cos(a) * r;
    pPositions[i * 3 + 1] = Math.sin(a) * r;
    pPositions[i * 3 + 2] = (Math.random() - 0.5) * 0.35;
  }
  const pGeo = trackGeo(new THREE.BufferGeometry());
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
  const pTex = trackTex(createRadialGlowTexture('rgba(255,255,255,1)', 'rgba(0,217,255,0.4)'));
  const pMat = trackMat(new THREE.PointsMaterial({
    size: 0.075,
    map: pTex,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  }));
  const orbitParticles = new THREE.Points(pGeo, pMat);
  coreRig.add(orbitParticles);

  // Subtle radial glow sprite behind the coin
  const glowTex = trackTex(createRadialGlowTexture('rgba(0, 217, 255, 0.38)', 'rgba(8, 124, 255, 0.14)'));
  const glowMat = trackMat(new THREE.SpriteMaterial({
    map: glowTex,
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  }));
  const glowSprite = new THREE.Sprite(glowMat);
  glowSprite.scale.set(3.4, 3.4, 1);
  glowSprite.position.z = -0.35;
  coreRig.add(glowSprite);

  // Raycast hit sphere (invisible) for snappy cursor target3d detection
  const hitMesh = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(1.42, 16, 16)),
    trackMat(new THREE.MeshBasicMaterial({ visible: false }))
  );
  coreRig.add(hitMesh);

  let spinBoost = 0;

  function updateLayout(width, height, headerHeightPx = 96, mobileMode = false) {
    coinCamera.aspect = Math.max(width, 1) / Math.max(height, 1);
    coinCamera.updateProjectionMatrix();

    const scale = mobileMode ? 0.56 : 0.78;
    coreRig.scale.setScalar(scale);

    // Visible height & width at z = 0 with coinCamera at z = 12, fov = 38
    const vH = 2 * Math.tan((38 * Math.PI) / 360) * 12.0;
    const vW = vH * coinCamera.aspect;
    const pxPerUnit = Math.max(height, 1) / vH;
    const outerRadiusPx = 1.42 * scale * pxPerUnit;

    const targetPxX = mobileMode
      ? outerRadiusPx + 14
      : Math.max(outerRadiusPx + 18, width * 0.088);
    const targetPxY = headerHeightPx + outerRadiusPx + (mobileMode ? 10 : 14);

    const worldX = ((targetPxX / Math.max(width, 1)) - 0.5) * vW;
    const worldY = (0.5 - targetPxY / Math.max(height, 1)) * vH;

    anchorGroup.position.set(worldX, worldY, 0);
  }

  function update(dt, elapsed, reducedMotion = false) {
    if (reducedMotion) {
      coinSpinner.rotation.y = 0.25;
      return;
    }

    if (spinBoost > 0.001) {
      spinBoost *= 0.92;
    } else {
      spinBoost = 0;
    }

    // Continuous smooth vertical axis rotation (~0.78 rad/s)
    coinSpinner.rotation.y += (0.78 + spinBoost) * dt;
    coinSpinner.rotation.x = Math.sin(elapsed * 0.9) * 0.06;

    // Multi-speed counter-rotating mechanical turbine rings
    goldTurbineGroup.rotation.z += 0.42 * dt;
    titaniumRingGroup.rotation.z -= 0.28 * dt;
    silverTurbineGroup.rotation.z += 0.65 * dt;

    // Subtle energy coil pulse & particle orbit
    cyanCoilMat.emissiveIntensity = 1.25 + Math.sin(elapsed * 2.8) * 0.35;
    orbitParticles.rotation.z -= 0.35 * dt;
    coreRig.position.y = Math.sin(elapsed * 1.4) * 0.04;
  }

  function triggerPulse() {
    spinBoost = 4.2;
  }

  function render() {
    renderer.autoClear = false;
    renderer.clearDepth();
    renderer.render(coinScene, coinCamera);
  }

  function dispose() {
    disposables.forEach((d) => {
      if (d && typeof d.dispose === 'function') d.dispose();
    });
    envTexture.dispose();
    pmremGenerator.dispose();
  }

  return {
    coinScene,
    coinCamera,
    hitMesh,
    updateLayout,
    update,
    triggerPulse,
    render,
    dispose
  };
}
