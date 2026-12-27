import React, { useEffect, useRef } from 'react';

/**
 * Renders the flowing aurora orbs, subtle silk wave ribbons, and drifting starfield
 * matching the atmospheric dark canvas of the reference portfolio.
 */
export function AmbientBackdrop() {
  const waveCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const skyCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const waveCanvas = waveCanvasRef.current;
    const skyCanvas = skyCanvasRef.current;
    if (!waveCanvas || !skyCanvas) return;

    const wCtx = waveCanvas.getContext('2d');
    const sCtx = skyCanvas.getContext('2d');
    if (!wCtx || !sCtx) return;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    type Star = { x: number; y: number; r: number; a: number; sp: number; phase: number };
    let stars: Star[] = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      waveCanvas.width = Math.floor(width * dpr);
      waveCanvas.height = Math.floor(height * dpr);
      skyCanvas.width = Math.floor(width * dpr);
      skyCanvas.height = Math.floor(height * dpr);
      wCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(110, Math.floor((width * height) / 14000));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.3 + 0.35,
        a: Math.random() * 0.45 + 0.12,
        sp: Math.random() * 0.0008 + 0.0003,
        phase: Math.random() * Math.PI * 2,
      }));
    };

    resize();
    window.addEventListener('resize', resize);

    const ribbons = [
      { yFrac: 0.28, amp: 46, freq: 0.0022, speed: 0.00042, color: 'rgba(182, 242, 58, 0.09)', width: 1.4 },
      { yFrac: 0.46, amp: 60, freq: 0.0018, speed: -0.00032, color: 'rgba(79, 140, 255, 0.1)', width: 1.6 },
      { yFrac: 0.68, amp: 42, freq: 0.0025, speed: 0.00028, color: 'rgba(170, 80, 255, 0.085)', width: 1.3 },
    ];

    let raf = 0;
    const render = (t: number) => {
      // Draw silk wave ribbons
      wCtx.clearRect(0, 0, width, height);
      for (const r of ribbons) {
        wCtx.beginPath();
        const baseY = height * r.yFrac;
        for (let x = -20; x <= width + 20; x += 28) {
          const y =
            baseY +
            Math.sin(x * r.freq + t * r.speed) * r.amp +
            Math.cos(x * r.freq * 1.7 - t * r.speed * 0.8) * (r.amp * 0.35);
          if (x === -20) wCtx.moveTo(x, y);
          else wCtx.lineTo(x, y);
        }
        wCtx.strokeStyle = r.color;
        wCtx.lineWidth = r.width;
        wCtx.stroke();
      }

      // Draw subtle twinkling starfield
      sCtx.clearRect(0, 0, width, height);
      for (const st of stars) {
        const twinkle = 0.6 + 0.4 * Math.sin(t * st.sp + st.phase);
        sCtx.fillStyle = `rgba(243, 244, 246, ${(st.a * twinkle).toFixed(3)})`;
        sCtx.beginPath();
        sCtx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        sCtx.fill();
      }

      if (!prefersReduced) {
        raf = requestAnimationFrame(render);
      }
    };

    raf = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div aria-hidden="true" className="aurora-bg">
        <i className="aurora-orb aurora-orb-1" />
        <i className="aurora-orb aurora-orb-2" />
        <i className="aurora-orb aurora-orb-3" />
      </div>
      <canvas
        ref={waveCanvasRef}
        aria-hidden="true"
        className="fixed inset-0 w-full h-full pointer-events-none z-0"
      />
      <canvas
        ref={skyCanvasRef}
        aria-hidden="true"
        className="fixed inset-0 w-full h-full pointer-events-none z-0"
      />
    </>
  );
}
