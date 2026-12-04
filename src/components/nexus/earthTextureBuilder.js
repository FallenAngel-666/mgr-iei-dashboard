import * as THREE from 'three';
import { feature } from 'topojson-client';
import countries110m from 'world-atlas/countries-110m.json';

let cachedCountries = null;

function getCountriesGeoJson() {
  if (!cachedCountries) {
    cachedCountries = feature(countries110m, countries110m.objects.countries);
  }
  return cachedCountries;
}

/**
 * Convert geographic latitude / longitude (degrees) into 3D position on a
 * Three.js SphereGeometry of the given radius (equirectangular UV match).
 */
export function latLonToVector3(lat, lon, radius = 1) {
  const phi = ((lon + 180) * Math.PI) / 180;
  const theta = ((90 - lat) * Math.PI) / 180;
  const x = -radius * Math.cos(phi) * Math.sin(theta);
  const y = radius * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  return new THREE.Vector3(x, y, z);
}

/**
 * Compute target Y rotation (radians) so the given longitude faces +Z (camera).
 */
export function getYawForLongitude(lon) {
  const phi = ((lon + 180) * Math.PI) / 180;
  return Math.PI / 2 - phi;
}

/**
 * Render an offline equirectangular Earth texture from world-atlas TopoJSON.
 * - Deep navy translucent oceans
 * - Glowing electric-blue/cyan borders
 * - Metallic gold highlight on India (ISO 356)
 */
export function createProceduralEarthTextures({ isMobile = false } = {}) {
  const width = isMobile ? 1024 : 2048;
  const height = isMobile ? 512 : 1024;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const ctx = colorCanvas.getContext('2d');

  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = width;
  emissiveCanvas.height = height;
  const eCtx = emissiveCanvas.getContext('2d');

  // Deep midnight-navy ocean gradient
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0, '#040b1c');
  oceanGrad.addColorStop(0.5, '#07142e');
  oceanGrad.addColorStop(1, '#040b1c');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, width, height);

  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, width, height);

  // Subtle lat/lon engineering graticule grid
  ctx.strokeStyle = 'rgba(8, 124, 255, 0.16)';
  ctx.lineWidth = isMobile ? 0.7 : 1.0;
  for (let lon = -180; lon <= 180; lon += 15) {
    const x = ((lon + 180) / 360) * width;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    const y = ((90 - lat) / 180) * height;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Equator & Tropic subtlety
  ctx.strokeStyle = 'rgba(0, 217, 255, 0.25)';
  ctx.lineWidth = isMobile ? 0.9 : 1.2;
  ctx.beginPath();
  ctx.moveTo(0, height * 0.5);
  ctx.lineTo(width, height * 0.5);
  ctx.stroke();

  const geo = getCountriesGeoJson();

  const traceRing = (targetCtx, ring) => {
    for (let i = 0; i < ring.length; i++) {
      const [lon, lat] = ring[i];
      const x = ((lon + 180) / 360) * width;
      const y = ((90 - lat) / 180) * height;
      if (i === 0) {
        targetCtx.moveTo(x, y);
      } else {
        // Guard antimeridian wrap artifacts
        const prevLon = ring[i - 1][0];
        if (Math.abs(lon - prevLon) > 180) {
          targetCtx.moveTo(x, y);
        } else {
          targetCtx.lineTo(x, y);
        }
      }
    }
    targetCtx.closePath();
  };

  const traceFeature = (targetCtx, geom) => {
    targetCtx.beginPath();
    if (geom.type === 'Polygon') {
      geom.coordinates.forEach((ring) => traceRing(targetCtx, ring));
    } else if (geom.type === 'MultiPolygon') {
      geom.coordinates.forEach((poly) => poly.forEach((ring) => traceRing(targetCtx, ring)));
    }
  };

  // Pass 1: All countries except India
  for (const feat of geo.features) {
    if (!feat.geometry || String(feat.id) === '356') continue;

    traceFeature(ctx, feat.geometry);
    ctx.fillStyle = '#0c244b';
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 217, 255, 0.52)';
    ctx.lineWidth = isMobile ? 0.9 : 1.35;
    ctx.stroke();

    // Emissive border trace
    traceFeature(eCtx, feat.geometry);
    eCtx.strokeStyle = 'rgba(8, 124, 255, 0.45)';
    eCtx.lineWidth = isMobile ? 0.8 : 1.25;
    eCtx.stroke();
  }

  // Pass 2: Highlight India (ISO 356) in rich metallic gold
  const india = geo.features.find((f) => String(f.id) === '356');
  if (india && india.geometry) {
    const indiaGrad = ctx.createLinearGradient(width * 0.68, height * 0.3, width * 0.78, height * 0.5);
    indiaGrad.addColorStop(0, '#ffd873');
    indiaGrad.addColorStop(0.5, '#f0b938');
    indiaGrad.addColorStop(1, '#c88d15');

    traceFeature(ctx, india.geometry);
    ctx.fillStyle = indiaGrad;
    ctx.fill();

    ctx.shadowColor = '#f0b938';
    ctx.shadowBlur = isMobile ? 6 : 12;
    ctx.strokeStyle = '#fff0b3';
    ctx.lineWidth = isMobile ? 1.5 : 2.4;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Gold emissive glow for India
    traceFeature(eCtx, india.geometry);
    eCtx.fillStyle = 'rgba(240, 185, 56, 0.55)';
    eCtx.fill();
    eCtx.strokeStyle = '#ffd97a';
    eCtx.lineWidth = isMobile ? 1.5 : 2.2;
    eCtx.stroke();
  }

  // Telemetry cities on India: Chennai (MGR IEI) & Kolkata (IEI HQ)
  const plotBeacon = (lat, lon, color, radiusPx) => {
    const x = ((lon + 180) / 360) * width;
    const y = ((90 - lat) / 180) * height;
    for (const target of [ctx, eCtx]) {
      const rg = target.createRadialGradient(x, y, 0, x, y, radiusPx * 2.8);
      rg.addColorStop(0, '#ffffff');
      rg.addColorStop(0.35, color);
      rg.addColorStop(1, 'rgba(0, 217, 255, 0)');
      target.fillStyle = rg;
      target.beginPath();
      target.arc(x, y, radiusPx * 2.8, 0, Math.PI * 2);
      target.fill();
    }
  };

  plotBeacon(13.0827, 80.2707, '#00d9ff', isMobile ? 4 : 7); // Chennai
  plotBeacon(22.5726, 88.3639, '#f0b938', isMobile ? 3.5 : 6); // Kolkata HQ

  const mapTexture = new THREE.CanvasTexture(colorCanvas);
  mapTexture.colorSpace = THREE.SRGBColorSpace;
  mapTexture.anisotropy = isMobile ? 2 : 8;
  mapTexture.needsUpdate = true;

  const emissiveTexture = new THREE.CanvasTexture(emissiveCanvas);
  emissiveTexture.colorSpace = THREE.SRGBColorSpace;
  emissiveTexture.anisotropy = isMobile ? 2 : 8;
  emissiveTexture.needsUpdate = true;

  return { mapTexture, emissiveTexture };
}

/**
 * Generates a soft circular radial glow texture for sprites & particle halos.
 */
export function createRadialGlowTexture(innerColor = 'rgba(0, 217, 255, 0.8)', midColor = 'rgba(8, 124, 255, 0.25)') {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.38, midColor);
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
