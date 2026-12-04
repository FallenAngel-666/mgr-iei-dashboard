import * as THREE from 'three';
import {
  createProceduralEarthTextures,
  createRadialGlowTexture,
  latLonToVector3,
  getYawForLongitude
} from './earthTextureBuilder';

function createFresnelHaloMaterial(colorHex = 0x087cff, intensity = 0.34, power = 3.2) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uIntensity: { value: intensity },
      uPower: { value: power }
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      uniform float uPower;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float fresnel = pow(1.0 - max(0.0, dot(vNormal, vViewDir)), uPower);
        gl_FragColor = vec4(uColor, clamp(fresnel * uIntensity, 0.0, 0.42));
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.FrontSide
  });
}

function createProceduralGearMesh(outerR, innerR, teeth, thickness, material) {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  const toothDepth = outerR * 0.14;
  const baseR = outerR - toothDepth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.18;
    const a2 = a0 + step * 0.32;
    const a3 = a0 + step * 0.56;
    const a4 = a0 + step * 0.7;

    if (i === 0) {
      shape.moveTo(Math.cos(a0) * baseR, Math.sin(a0) * baseR);
    } else {
      shape.lineTo(Math.cos(a0) * baseR, Math.sin(a0) * baseR);
    }
    shape.lineTo(Math.cos(a1) * baseR, Math.sin(a1) * baseR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    shape.lineTo(Math.cos(a4) * baseR, Math.sin(a4) * baseR);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: thickness * 0.12,
    bevelSize: thickness * 0.1,
    bevelSegments: 2,
    curveSegments: 16
  });
  geo.center();
  return new THREE.Mesh(geo, material);
}

/**
 * Builds all 7 distinct 3D universes inside separate THREE.Group containers.
 */
export function createUniverses({ isMobile = false } = {}) {
  const disposables = [];
  const track = (obj) => { disposables.push(obj); return obj; };

  // Shared Earth textures & glow sprite
  const { mapTexture, emissiveTexture } = createProceduralEarthTextures({ isMobile });
  track(mapTexture);
  track(emissiveTexture);

  const particleTex = track(createRadialGlowTexture('rgba(255,255,255,1)', 'rgba(0,217,255,0.45)'));
  const goldParticleTex = track(createRadialGlowTexture('rgba(255,248,220,1)', 'rgba(240,185,56,0.5)'));

  // Shared PBR Materials
  const earthMat = track(new THREE.MeshStandardMaterial({
    map: mapTexture,
    emissiveMap: emissiveTexture,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.72,
    metalness: 0.32,
    roughness: 0.56,
    transparent: true,
    opacity: 0.94
  }));

  const goldMat = track(new THREE.MeshStandardMaterial({
    color: 0xf0b938,
    metalness: 0.88,
    roughness: 0.24,
    emissive: 0x3b2804,
    emissiveIntensity: 0.25
  }));

  const silverMat = track(new THREE.MeshStandardMaterial({
    color: 0xd0ddef,
    metalness: 0.86,
    roughness: 0.28
  }));

  const steelBlueMat = track(new THREE.MeshStandardMaterial({
    color: 0x164a8a,
    metalness: 0.78,
    roughness: 0.34,
    emissive: 0x051c3d,
    emissiveIntensity: 0.4
  }));

  const cyanGlowMat = track(new THREE.MeshStandardMaterial({
    color: 0x00d9ff,
    emissive: 0x00b4ff,
    emissiveIntensity: 1.25,
    metalness: 0.3,
    roughness: 0.2,
    transparent: true,
    opacity: 0.9
  }));

  const goldGlowMat = track(new THREE.MeshStandardMaterial({
    color: 0xf0b938,
    emissive: 0xd89614,
    emissiveIntensity: 1.1,
    metalness: 0.5,
    roughness: 0.22
  }));

  const earthSegs = isMobile ? 40 : 64;
  const earthGeo = track(new THREE.SphereGeometry(2.15, earthSegs, earthSegs));
  const haloGeo = track(new THREE.SphereGeometry(2.26, earthSegs, earthSegs));
  const haloMatCyan = track(createFresnelHaloMaterial(0x00d9ff, 0.34, 3.0));
  const haloMatGold = track(createFresnelHaloMaterial(0xf0b938, 0.28, 3.1));

  // Track geometry/material recursively on disposal
  const registerChildrenDisposables = (group) => {
    group.traverse((child) => {
      if (child.geometry) track(child.geometry);
      if (child.material) {
        if (Array.isArray(child.material)) child.material.forEach(track);
        else track(child.material);
      }
    });
  };

  const universes = {};

  // ==========================================================================
  // 1. HOME — CENTRAL COSMIC UNIVERSE
  // ==========================================================================
  {
    const root = new THREE.Group();
    const earthSpin = new THREE.Group();
    earthSpin.rotation.y = getYawForLongitude(78); // start centered around India / Asia
    earthSpin.rotation.x = 0.22;

    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    const haloMesh = new THREE.Mesh(haloGeo, haloMatCyan);
    const wireShell = new THREE.Mesh(
      new THREE.SphereGeometry(2.22, 24, 16),
      new THREE.MeshBasicMaterial({ color: 0x087cff, wireframe: true, transparent: true, opacity: 0.08 })
    );
    earthSpin.add(earthMesh, haloMesh, wireShell);
    root.add(earthSpin);

    // Subtle inclined orbital telemetry ring around Earth
    const eqRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.85, 0.015, 10, 96),
      new THREE.MeshBasicMaterial({ color: 0x00d9ff, transparent: true, opacity: 0.45 })
    );
    eqRing.rotation.x = Math.PI * 0.42;
    eqRing.rotation.y = 0.3;
    root.add(eqRing);

    // Orbiting ringed cosmic planets
    const planetPivot1 = new THREE.Group();
    const p1 = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 24), goldMat);
    const p1Ring = new THREE.Mesh(
      new THREE.RingGeometry(0.46, 0.66, 36),
      new THREE.MeshBasicMaterial({ color: 0xf0b938, side: THREE.DoubleSide, transparent: true, opacity: 0.5 })
    );
    p1Ring.rotation.x = Math.PI * 0.38;
    p1.add(p1Ring);
    p1.position.set(3.55, 0.65, -0.4);
    planetPivot1.add(p1);
    root.add(planetPivot1);

    const planetPivot2 = new THREE.Group();
    const p2 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 20), steelBlueMat);
    const p2Ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.38, 0.012, 8, 36),
      new THREE.MeshBasicMaterial({ color: 0x00d9ff, transparent: true, opacity: 0.65 })
    );
    p2Ring.rotation.x = Math.PI * 0.35;
    p2.add(p2Ring);
    p2.position.set(-3.35, -0.95, 0.7);
    planetPivot2.add(p2);
    root.add(planetPivot2);

    // Distant Spiral Galaxy in deep background
    const galaxyGroup = new THREE.Group();
    const gCount = isMobile ? 420 : 900;
    const gPos = new Float32Array(gCount * 3);
    const gColors = new Float32Array(gCount * 3);
    const cCyan = new THREE.Color(0x00d9ff);
    const cGold = new THREE.Color(0xf0b938);
    const cBlue = new THREE.Color(0x087cff);

    for (let i = 0; i < gCount; i++) {
      const arm = i % 3;
      const r = Math.pow(Math.random(), 0.72) * 3.8;
      const angle = (arm * Math.PI * 2) / 3 + r * 1.45 + (Math.random() - 0.5) * 0.48;
      gPos[i * 3] = Math.cos(angle) * r;
      gPos[i * 3 + 1] = (Math.random() - 0.5) * 0.25 * (1 - r / 4.2);
      gPos[i * 3 + 2] = Math.sin(angle) * r;

      const mix = r < 1.1 ? cGold : i % 2 === 0 ? cCyan : cBlue;
      gColors[i * 3] = mix.r;
      gColors[i * 3 + 1] = mix.g;
      gColors[i * 3 + 2] = mix.b;
    }
    const gGeo = new THREE.BufferGeometry();
    gGeo.setAttribute('position', new THREE.BufferAttribute(gPos, 3));
    gGeo.setAttribute('color', new THREE.BufferAttribute(gColors, 3));
    const galaxyPoints = new THREE.Points(
      gGeo,
      new THREE.PointsMaterial({
        size: 0.08,
        map: particleTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    galaxyGroup.add(galaxyPoints);
    galaxyGroup.position.set(4.5, 2.2, -7.2);
    galaxyGroup.rotation.set(0.75, -0.35, 0.25);
    root.add(galaxyGroup);

    registerChildrenDisposables(root);
    universes['home'] = {
      group: root,
      update: (dt, elapsed) => {
        earthSpin.rotation.y += 0.14 * dt;
        eqRing.rotation.z += 0.12 * dt;
        planetPivot1.rotation.y += 0.22 * dt;
        planetPivot1.rotation.z = Math.sin(elapsed * 0.4) * 0.08;
        planetPivot2.rotation.y -= 0.18 * dt;
        galaxyPoints.rotation.y += 0.08 * dt;
      }
    };
  }

  // ==========================================================================
  // 2. ABOUT IEI — HERITAGE GALAXY
  // ==========================================================================
  {
    const root = new THREE.Group();
    const earthSpin = new THREE.Group();
    earthSpin.rotation.y = getYawForLongitude(79); // India centered
    earthSpin.rotation.x = 0.25;

    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    const haloMesh = new THREE.Mesh(haloGeo, haloMatGold);
    earthSpin.add(earthMesh, haloMesh);
    earthSpin.scale.setScalar(0.84);
    root.add(earthSpin);

    // Golden Classical Colonnade Pillars in orbital ring
    const colonnadeGroup = new THREE.Group();
    const pillarCount = 12;
    const colRadius = 3.05;
    const shaftGeo = new THREE.CylinderGeometry(0.07, 0.085, 1.35, 12);
    const capGeo = new THREE.BoxGeometry(0.22, 0.08, 0.22);

    for (let i = 0; i < pillarCount; i++) {
      const a = (i / pillarCount) * Math.PI * 2;
      const pWrap = new THREE.Group();
      const shaft = new THREE.Mesh(shaftGeo, goldMat);
      const topCap = new THREE.Mesh(capGeo, silverMat);
      topCap.position.y = 0.7;
      const botBase = new THREE.Mesh(capGeo, silverMat);
      botBase.position.y = -0.7;
      pWrap.add(shaft, topCap, botBase);
      pWrap.position.set(Math.cos(a) * colRadius, 0, Math.sin(a) * colRadius);
      pWrap.lookAt(0, 0, 0);
      colonnadeGroup.add(pWrap);
    }

    const upperEntablature = new THREE.Mesh(
      new THREE.TorusGeometry(colRadius, 0.04, 10, 72),
      goldMat
    );
    upperEntablature.rotation.x = Math.PI / 2;
    upperEntablature.position.y = 0.74;

    const lowerEntablature = new THREE.Mesh(
      new THREE.TorusGeometry(colRadius, 0.04, 10, 72),
      goldMat
    );
    lowerEntablature.rotation.x = Math.PI / 2;
    lowerEntablature.position.y = -0.74;

    colonnadeGroup.add(upperEntablature, lowerEntablature);
    colonnadeGroup.rotation.x = 0.24;
    root.add(colonnadeGroup);

    // Precision Astrolabe Armillary Rings
    const astrolabe1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.45, 0.024, 10, 80),
      goldGlowMat
    );
    const astrolabe2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.65, 0.018, 10, 80),
      silverMat
    );
    astrolabe2.rotation.y = Math.PI / 3;
    root.add(astrolabe1, astrolabe2);

    // Golden Stardust Ring
    const dCount = isMobile ? 160 : 340;
    const dPos = new Float32Array(dCount * 3);
    for (let i = 0; i < dCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 2.4 + Math.random() * 1.9;
      dPos[i * 3] = Math.cos(a) * r;
      dPos[i * 3 + 1] = (Math.random() - 0.5) * 1.8;
      dPos[i * 3 + 2] = Math.sin(a) * r;
    }
    const dGeo = new THREE.BufferGeometry();
    dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
    const stardust = new THREE.Points(
      dGeo,
      new THREE.PointsMaterial({
        size: 0.085,
        map: goldParticleTex,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    root.add(stardust);

    registerChildrenDisposables(root);
    universes['about-iei'] = {
      group: root,
      update: (dt, elapsed) => {
        earthSpin.rotation.y = getYawForLongitude(79) + Math.sin(elapsed * 0.35) * 0.25;
        colonnadeGroup.rotation.y += 0.16 * dt;
        astrolabe1.rotation.x += 0.24 * dt;
        astrolabe1.rotation.y += 0.15 * dt;
        astrolabe2.rotation.z -= 0.2 * dt;
        stardust.rotation.y -= 0.1 * dt;
      }
    };
  }

  // ==========================================================================
  // 3. DIVISIONS — ENGINEERING UNIVERSE
  // ==========================================================================
  {
    const root = new THREE.Group();

    // Central wireframe Icosahedron structural truss
    const trussCore = new THREE.Group();
    const trussMesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.55, 1),
      new THREE.MeshBasicMaterial({ color: 0x00d9ff, wireframe: true, transparent: true, opacity: 0.42 })
    );
    const innerEnergyCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.62, 0),
      goldGlowMat
    );
    trussCore.add(trussMesh, innerEnergyCore);
    root.add(trussCore);

    // Interlocking Rotating Metallic Gears
    const gearGroup = new THREE.Group();
    const gearMain = createProceduralGearMesh(1.45, 0.42, 16, 0.18, silverMat);
    gearMain.position.set(-1.75, 0.85, -0.45);
    gearMain.rotation.x = 0.2;

    const gearGold = createProceduralGearMesh(1.05, 0.32, 12, 0.2, goldMat);
    gearGold.position.set(0.32, 1.82, -0.45);
    gearGold.rotation.x = 0.2;

    const gearSteel = createProceduralGearMesh(1.3, 0.38, 14, 0.18, steelBlueMat);
    gearSteel.position.set(1.88, -0.78, -0.3);
    gearSteel.rotation.y = -0.25;

    const gearAccent = createProceduralGearMesh(0.85, 0.24, 10, 0.16, goldMat);
    gearAccent.position.set(-1.62, -1.32, 0.2);

    gearGroup.add(gearMain, gearGold, gearSteel, gearAccent);
    root.add(gearGroup);

    // 8 Glowing Division Hologram Nodes orbiting on inclined engineering planes
    const nodesGroup = new THREE.Group();
    const divRing1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.8, 0.015, 8, 84),
      new THREE.MeshBasicMaterial({ color: 0x087cff, transparent: true, opacity: 0.45 })
    );
    divRing1.rotation.x = Math.PI * 0.38;
    nodesGroup.add(divRing1);

    const holoNodes = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const nodeWrap = new THREE.Group();
      const orb = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.14, 0),
        i % 2 === 0 ? cyanGlowMat : goldGlowMat
      );
      const miniRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.24, 0.012, 8, 24),
        silverMat
      );
      nodeWrap.add(orb, miniRing);
      nodeWrap.position.set(Math.cos(a) * 2.8, Math.sin(a * 2) * 0.55, Math.sin(a) * 2.8);
      nodesGroup.add(nodeWrap);
      holoNodes.push(nodeWrap);
    }
    root.add(nodesGroup);

    registerChildrenDisposables(root);
    universes['divisions'] = {
      group: root,
      update: (dt) => {
        trussCore.rotation.y += 0.22 * dt;
        trussCore.rotation.x += 0.11 * dt;
        innerEnergyCore.rotation.y -= 0.5 * dt;

        gearMain.rotation.z += 0.45 * dt;
        gearGold.rotation.z -= 0.6 * dt;
        gearSteel.rotation.z += 0.51 * dt;
        gearAccent.rotation.z -= 0.72 * dt;

        nodesGroup.rotation.y += 0.24 * dt;
        holoNodes.forEach((n, idx) => {
          n.rotation.y += (idx % 2 === 0 ? 1 : -1) * 0.9 * dt;
        });
      }
    };
  }

  // ==========================================================================
  // 4. EVENTS — EVENT GALAXY (HOLOGRAPHIC ARENA)
  // ==========================================================================
  {
    const root = new THREE.Group();
    const arenaGroup = new THREE.Group();
    arenaGroup.rotation.x = 0.36;

    // Elliptical concentric arena rings
    const ringRadii = [1.4, 2.1, 2.85, 3.45];
    ringRadii.forEach((r, idx) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(r, idx === 2 ? 0.032 : 0.018, 12, 84),
        idx % 2 === 0 ? cyanGlowMat : goldMat
      );
      ring.rotation.x = Math.PI / 2;
      ring.scale.set(1.22, 0.84, 1); // Elliptical arena footprint
      ring.position.y = -0.75 + idx * 0.06;
      arenaGroup.add(ring);
    });

    // Central Holographic Stage Core
    const stageDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.32, 0.12, 36),
      steelBlueMat
    );
    stageDisc.position.y = -0.8;
    arenaGroup.add(stageDisc);

    // Vertical Light Pylons around perimeter
    const pylonGeo = new THREE.CylinderGeometry(0.028, 0.055, 2.15, 12);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const pylon = new THREE.Mesh(pylonGeo, i % 2 === 0 ? cyanGlowMat : goldGlowMat);
      pylon.position.set(Math.cos(a) * 3.15 * 1.12, 0.25, Math.sin(a) * 3.15 * 0.84);
      arenaGroup.add(pylon);
    }

    // Floating Holographic Portal Frames
    const portalsGroup = new THREE.Group();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const portal = new THREE.Group();
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(0.92, 0.62, 0.03),
        new THREE.MeshBasicMaterial({
          color: i % 2 === 0 ? 0x00d9ff : 0xf0b938,
          wireframe: true,
          transparent: true,
          opacity: 0.72
        })
      );
      const glassPane = new THREE.Mesh(
        new THREE.PlaneGeometry(0.86, 0.56),
        new THREE.MeshBasicMaterial({
          color: i % 2 === 0 ? 0x087cff : 0xf0b938,
          transparent: true,
          opacity: 0.16,
          side: THREE.DoubleSide
        })
      );
      portal.add(frame, glassPane);
      portal.position.set(Math.cos(a) * 2.25, 0.45 + (i % 2) * 0.35, Math.sin(a) * 1.85);
      portal.lookAt(0, 0.3, 0);
      portalsGroup.add(portal);
    }
    arenaGroup.add(portalsGroup);
    root.add(arenaGroup);

    registerChildrenDisposables(root);
    universes['events'] = {
      group: root,
      update: (dt, elapsed) => {
        arenaGroup.rotation.y += 0.18 * dt;
        portalsGroup.rotation.y -= 0.28 * dt;
        portalsGroup.position.y = Math.sin(elapsed * 1.3) * 0.1;
      }
    };
  }

  // ==========================================================================
  // 5. MEMBERSHIP — COMMUNITY UNIVERSE (GOLDEN CONSTELLATION SPHERE)
  // ==========================================================================
  {
    const root = new THREE.Group();

    // Central Radiant Community Beacon
    const beaconCore = new THREE.Mesh(new THREE.SphereGeometry(0.55, 32, 32), goldGlowMat);
    const beaconShell = new THREE.Mesh(
      new THREE.TorusGeometry(0.88, 0.02, 10, 64),
      cyanGlowMat
    );
    const beaconShell2 = new THREE.Mesh(
      new THREE.TorusGeometry(1.05, 0.015, 10, 64),
      goldMat
    );
    beaconShell2.rotation.x = Math.PI / 2.5;
    root.add(beaconCore, beaconShell, beaconShell2);

    // Golden 3D Constellation Sphere of interconnected stars
    const constellation = new THREE.Group();
    const ico = new THREE.IcosahedronGeometry(2.65, isMobile ? 1 : 2);
    const wireframe = new THREE.LineSegments(
      new THREE.EdgesGeometry(ico),
      new THREE.LineBasicMaterial({ color: 0xf0b938, transparent: true, opacity: 0.36 })
    );
    constellation.add(wireframe);

    const posAttr = ico.getAttribute('position');
    const starPositions = [];
    const seen = new Set();
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const y = posAttr.getY(i);
      const z = posAttr.getZ(i);
      const key = `${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)}`;
      if (!seen.has(key)) {
        seen.add(key);
        starPositions.push(x, y, z);
      }
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
    const starPoints = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({
        size: 0.26,
        map: goldParticleTex,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    constellation.add(starPoints);
    root.add(constellation);

    registerChildrenDisposables(root);
    universes['membership'] = {
      group: root,
      update: (dt) => {
        constellation.rotation.y += 0.16 * dt;
        constellation.rotation.x += 0.05 * dt;
        beaconShell.rotation.y += 0.7 * dt;
        beaconShell.rotation.x += 0.35 * dt;
        beaconShell2.rotation.z -= 0.55 * dt;
      }
    };
  }

  // ==========================================================================
  // 6. GOVERNANCE — INSTITUTIONAL UNIVERSE
  // ==========================================================================
  {
    const root = new THREE.Group();
    const hierarchy = new THREE.Group();
    hierarchy.rotation.x = 0.26;

    // 4 Concentric Silver & Gold Tiered Organizational Rings
    const tiers = [
      { radius: 0.95, y: 1.25, nodes: 3, mat: goldMat, speed: 0.32 },
      { radius: 1.65, y: 0.45, nodes: 6, mat: silverMat, speed: -0.24 },
      { radius: 2.35, y: -0.4, nodes: 9, mat: goldMat, speed: 0.18 },
      { radius: 2.95, y: -1.2, nodes: 12, mat: silverMat, speed: -0.14 }
    ];

    const tierGroups = [];
    const nodeGeo = new THREE.SphereGeometry(0.11, 16, 16);

    tiers.forEach((t, tIdx) => {
      const tg = new THREE.Group();
      tg.position.y = t.y;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(t.radius, 0.028, 12, 72), t.mat);
      ring.rotation.x = Math.PI / 2;
      tg.add(ring);

      for (let i = 0; i < t.nodes; i++) {
        const a = (i / t.nodes) * Math.PI * 2;
        const nx = Math.cos(a) * t.radius;
        const nz = Math.sin(a) * t.radius;
        const node = new THREE.Mesh(nodeGeo, tIdx === 0 ? goldGlowMat : cyanGlowMat);
        node.position.set(nx, 0, nz);
        tg.add(node);
      }
      hierarchy.add(tg);
      tierGroups.push({ group: tg, speed: t.speed });
    });

    // Vertical Apex Pillar & Network Spine
    const apexSpire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.055, 2.8, 12),
      goldMat
    );
    const apexCrown = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.28, 0),
      goldGlowMat
    );
    apexCrown.position.y = 1.65;
    hierarchy.add(apexSpire, apexCrown);

    root.add(hierarchy);

    registerChildrenDisposables(root);
    universes['governance'] = {
      group: root,
      update: (dt) => {
        tierGroups.forEach((t) => {
          t.group.rotation.y += t.speed * dt;
        });
        apexCrown.rotation.y += 0.7 * dt;
      }
    };
  }

  // ==========================================================================
  // 7. CONTACT — COMMUNICATION UNIVERSE (CHENNAI TELEMETRY EARTH)
  // ==========================================================================
  {
    const root = new THREE.Group();
    const earthSpin = new THREE.Group();
    // Point Chennai (13.0827°N, 80.2707°E) cleanly toward camera (+Z)
    earthSpin.rotation.y = getYawForLongitude(80.2707);
    earthSpin.rotation.x = 0.22;

    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    const haloMesh = new THREE.Mesh(haloGeo, haloMatCyan);
    earthSpin.add(earthMesh, haloMesh);

    // Chennai surface position & beacon spire
    const chennaiPos = latLonToVector3(13.0827, 80.2707, 2.15);
    const chennaiNormal = chennaiPos.clone().normalize();
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), chennaiNormal);

    const beaconAnchor = new THREE.Group();
    beaconAnchor.position.copy(chennaiPos);
    beaconAnchor.quaternion.copy(quat);

    const beaconPin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.035, 0.55, 10),
      goldGlowMat
    );
    beaconPin.rotation.x = Math.PI / 2;
    beaconPin.position.z = 0.27;

    const beaconTip = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 16, 16),
      cyanGlowMat
    );
    beaconTip.position.z = 0.56;
    beaconAnchor.add(beaconPin, beaconTip);

    // Expanding Cyan & Gold Signal Wave Tori propagating from Chennai
    const waves = [];
    for (let i = 0; i < 4; i++) {
      const waveMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0x00d9ff : 0xf0b938,
        transparent: true,
        opacity: 0.75
      });
      const waveTorus = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.015, 10, 48), waveMat);
      beaconAnchor.add(waveTorus);
      waves.push({ mesh: waveTorus, mat: waveMat, offset: i * 0.25 });
    }

    earthSpin.add(beaconAnchor);
    root.add(earthSpin);

    // Outer Orbital Relay Ring
    const relayRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.95, 0.015, 10, 84),
      new THREE.MeshBasicMaterial({ color: 0x00d9ff, transparent: true, opacity: 0.45 })
    );
    relayRing.rotation.x = Math.PI * 0.35;
    root.add(relayRing);

    registerChildrenDisposables(root);
    universes['contact'] = {
      group: root,
      update: (dt, elapsed) => {
        earthSpin.rotation.y = getYawForLongitude(80.2707) + Math.sin(elapsed * 0.45) * 0.18;
        relayRing.rotation.z += 0.22 * dt;
        waves.forEach((w) => {
          const cycle = (elapsed * 0.55 + w.offset) % 1;
          const s = 0.4 + cycle * 4.2;
          w.mesh.scale.set(s, s, 1);
          w.mesh.position.z = 0.1 + cycle * 1.45;
          w.mat.opacity = (1 - cycle) * 0.8;
        });
      }
    };
  }

  function dispose() {
    disposables.forEach((d) => {
      if (d && typeof d.dispose === 'function') d.dispose();
    });
  }

  return { universes, dispose };
}
