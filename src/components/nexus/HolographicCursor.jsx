import React, { useEffect, useRef, useState } from 'react';

export function HolographicCursor({ isHovering3D = false }) {
  const [enabled, setEnabled] = useState(false);
  const hover3dRef = useRef(isHovering3D);
  hover3dRef.current = isHovering3D;

  const pinRef = useRef(null);
  const ringRef = useRef(null);
  const trailRefs = useRef([]);
  const ripplesRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const evaluate = () => {
      setEnabled(finePointerQuery.matches && !reducedMotionQuery.matches);
    };
    evaluate();

    finePointerQuery.addEventListener('change', evaluate);
    reducedMotionQuery.addEventListener('change', evaluate);
    return () => {
      finePointerQuery.removeEventListener('change', evaluate);
      reducedMotionQuery.removeEventListener('change', evaluate);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let ringAngle = 0;
    let isVisible = false;
    let activeMagneticEl = null;

    const trailCoords = Array.from({ length: 5 }, () => ({ x: -100, y: -100 }));
    let currentState = 'default'; // 'default' | 'nav' | 'button' | 'target3d' | 'text'

    const applyCursorMode = (nextMode) => {
      if (currentState === nextMode) return;
      currentState = nextMode;
      const ring = ringRef.current;
      const pin = pinRef.current;
      if (!ring || !pin) return;

      const hiddenForText = nextMode === 'text' || !isVisible;
      ring.style.opacity = hiddenForText ? '0' : '1';
      pin.style.opacity = hiddenForText ? '0' : '1';
      ring.dataset.mode = nextMode;
      pin.dataset.mode = nextMode;

      // Update ring color & scale smoothly without React re-renders
      if (nextMode === 'nav') {
        ring.style.width = '30px';
        ring.style.height = '30px';
        ring.style.borderColor = 'rgba(240, 185, 56, 0.85)';
        ring.style.boxShadow = '0 0 12px rgba(240, 185, 56, 0.45)';
        pin.style.backgroundColor = '#f0b938';
      } else if (nextMode === 'button') {
        ring.style.width = '28px';
        ring.style.height = '28px';
        ring.style.borderColor = 'rgba(240, 185, 56, 0.95)';
        ring.style.boxShadow = '0 0 14px rgba(240, 185, 56, 0.55)';
        pin.style.backgroundColor = '#f0b938';
      } else if (nextMode === 'target3d') {
        ring.style.width = '32px';
        ring.style.height = '32px';
        ring.style.borderColor = 'rgba(0, 217, 255, 0.92)';
        ring.style.boxShadow = '0 0 14px rgba(0, 217, 255, 0.5)';
        pin.style.backgroundColor = '#00d9ff';
      } else {
        ring.style.width = '24px';
        ring.style.height = '24px';
        ring.style.borderColor = 'rgba(0, 217, 255, 0.72)';
        ring.style.boxShadow = '0 0 10px rgba(8, 124, 255, 0.35)';
        pin.style.backgroundColor = '#00d9ff';
      }

      // Update corner brackets color
      const brackets = ring.querySelectorAll('[data-bracket]');
      const bracketColor = (nextMode === 'nav' || nextMode === 'button') ? '#f0b938' : '#00d9ff';
      brackets.forEach((b) => {
        b.style.borderColor = bracketColor;
      });
    };

    const resetMagnetic = () => {
      if (activeMagneticEl) {
        activeMagneticEl.style.transform = '';
        activeMagneticEl = null;
      }
    };

    const onPointerMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      isVisible = true;
      mouseX = e.clientX;
      mouseY = e.clientY;

      const targetEl = document.elementFromPoint(mouseX, mouseY);
      if (!targetEl) {
        resetMagnetic();
        applyCursorMode(hover3dRef.current ? 'target3d' : 'default');
        return;
      }

      // Restore native cursor on text inputs
      if (targetEl.closest('input, textarea, select, [contenteditable="true"]')) {
        resetMagnetic();
        applyCursorMode('text');
        return;
      }

      const navTarget = targetEl.closest('[data-cursor="nav"]');
      const btnTarget = targetEl.closest('button, a[href], [role="button"], [data-cursor="button"]');

      if (navTarget) {
        resetMagnetic();
        applyCursorMode('nav');
      } else if (btnTarget) {
        // Subtle ±4-5px magnetic attraction on desktop buttons
        if (activeMagneticEl && activeMagneticEl !== btnTarget) {
          activeMagneticEl.style.transform = '';
        }
        const rect = btnTarget.getBoundingClientRect();
        if (rect.width < 360 && rect.height < 120) {
          const offsetX = Math.max(-5, Math.min(5, ((mouseX - (rect.left + rect.width / 2)) / (rect.width / 2)) * 4.5));
          const offsetY = Math.max(-5, Math.min(5, ((mouseY - (rect.top + rect.height / 2)) / (rect.height / 2)) * 4.5));
          btnTarget.style.transform = `translate3d(${offsetX.toFixed(1)}px, ${offsetY.toFixed(1)}px, 0)`;
          activeMagneticEl = btnTarget;
        }
        applyCursorMode('button');
      } else {
        resetMagnetic();
        applyCursorMode(hover3dRef.current ? 'target3d' : 'default');
      }
    };

    const onPointerDown = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      if (currentState === 'text') return;
      const container = ripplesRef.current;
      if (!container) return;

      const ripple = document.createElement('div');
      const isGold = currentState === 'nav' || currentState === 'button';
      ripple.className = 'iei-cursor-ripple fixed rounded-full pointer-events-none';
      ripple.style.left = `${e.clientX}px`;
      ripple.style.top = `${e.clientY}px`;
      ripple.style.width = '24px';
      ripple.style.height = '24px';
      ripple.style.border = `1.5px solid ${isGold ? '#f0b938' : '#00d9ff'}`;
      ripple.style.boxShadow = `0 0 10px ${isGold ? 'rgba(240,185,56,0.5)' : 'rgba(0,217,255,0.5)'}`;
      container.appendChild(ripple);

      window.setTimeout(() => {
        if (ripple.parentNode === container) container.removeChild(ripple);
      }, 400);
    };

    const onPointerLeave = () => {
      isVisible = false;
      resetMagnetic();
      if (ringRef.current) ringRef.current.style.opacity = '0';
      if (pinRef.current) pinRef.current.style.opacity = '0';
      trailRefs.current.forEach((node) => {
        if (node) node.style.opacity = '0';
      });
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);

    let rafId = 0;
    const tick = () => {
      rafId = requestAnimationFrame(tick);

      if (currentState === 'default' && hover3dRef.current) {
        applyCursorMode('target3d');
      } else if (currentState === 'target3d' && !hover3dRef.current) {
        applyCursorMode('default');
      }

      // 1:1 zero-lag central 4x4 pinpoint
      if (pinRef.current && isVisible && currentState !== 'text') {
        pinRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      }

      // 24x24 rotating outer ring following rapidly (lerp 0.45)
      ringX += (mouseX - ringX) * 0.45;
      ringY += (mouseY - ringY) * 0.45;
      ringAngle = (ringAngle + 1.4) % 360;

      if (ringRef.current && isVisible && currentState !== 'text') {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) rotate(${ringAngle}deg)`;
      }

      // 5-node 4px subtle blue energy trail (lerp 0.58)
      let prevX = mouseX;
      let prevY = mouseY;
      for (let i = 0; i < 5; i++) {
        const pt = trailCoords[i];
        pt.x += (prevX - pt.x) * 0.58;
        pt.y += (prevY - pt.y) * 0.58;
        prevX = pt.x;
        prevY = pt.y;

        const el = trailRefs.current[i];
        if (el) {
          if (!isVisible || currentState === 'text') {
            el.style.opacity = '0';
          } else {
            el.style.opacity = String((5 - i) * 0.11);
            el.style.transform = `translate3d(${pt.x}px, ${pt.y}px, 0) translate(-50%, -50%) scale(${1 - i * 0.12})`;
          }
        }
      }
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      resetMagnetic();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('mouseleave', onPointerLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div className="fixed inset-0 z-[90] pointer-events-none overflow-hidden" aria-hidden="true">
      {/* 5-node 4px subtle blue energy trail */}
      {[0, 1, 2, 3, 4].map((idx) => (
        <div
          key={idx}
          ref={(el) => { trailRefs.current[idx] = el; }}
          className="fixed top-0 left-0 w-1 h-1 rounded-full pointer-events-none"
          style={{
            backgroundColor: '#087cff',
            boxShadow: '0 0 6px rgba(8, 124, 255, 0.75)',
            opacity: 0
          }}
        />
      ))}

      {/* 24x24 Rotating Outer Ring + 5x5 Corner Targeting Brackets */}
      <div
        ref={ringRef}
        className="fixed top-0 left-0 rounded-full border pointer-events-none transition-[width,height,border-color,box-shadow,opacity] duration-150"
        style={{
          width: '24px',
          height: '24px',
          borderColor: 'rgba(0, 217, 255, 0.72)',
          boxShadow: '0 0 10px rgba(8, 124, 255, 0.35)',
          opacity: 0
        }}
      >
        <span data-bracket className="absolute -top-[2px] -left-[2px] w-[5px] h-[5px] border-t-[1.5px] border-l-[1.5px] border-[#00d9ff]" />
        <span data-bracket className="absolute -top-[2px] -right-[2px] w-[5px] h-[5px] border-t-[1.5px] border-r-[1.5px] border-[#00d9ff]" />
        <span data-bracket className="absolute -bottom-[2px] -left-[2px] w-[5px] h-[5px] border-b-[1.5px] border-l-[1.5px] border-[#00d9ff]" />
        <span data-bracket className="absolute -bottom-[2px] -right-[2px] w-[5px] h-[5px] border-b-[1.5px] border-r-[1.5px] border-[#00d9ff]" />
      </div>

      {/* 4x4 Luminous Cyan Central Pinpoint (1:1 zero lag) */}
      <div
        ref={pinRef}
        className="fixed top-0 left-0 w-1 h-1 rounded-full pointer-events-none"
        style={{
          backgroundColor: '#00d9ff',
          boxShadow: '0 0 8px #00d9ff, 0 0 14px rgba(0, 217, 255, 0.8)',
          opacity: 0
        }}
      />

      {/* Click Ripples */}
      <div ref={ripplesRef} className="fixed inset-0 pointer-events-none" />
    </div>
  );
}
