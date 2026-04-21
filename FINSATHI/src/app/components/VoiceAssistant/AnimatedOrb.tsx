import { useEffect, useRef } from 'react';

export type OrbState = 'idle' | 'listening' | 'thinking' | 'speaking';

interface AnimatedOrbProps {
  state: OrbState;
  audioLevel?: number;
  size?: number;
  onClick?: () => void;
}

const PALETTE: Record<OrbState, {
  fluids: [number, number, number][];
  glow: [number, number, number];
  base: [number, number, number];
}> = {
  idle: {
    fluids: [[124, 58, 237], [167, 139, 250], [79, 70, 229]],
    glow: [124, 58, 237],
    base: [16, 6, 36],
  },
  listening: {
    fluids: [[6, 182, 212], [56, 125, 248], [14, 165, 233]],
    glow: [6, 182, 212],
    base: [3, 16, 42],
  },
  thinking: {
    fluids: [[245, 158, 11], [239, 68, 68], [249, 115, 22]],
    glow: [249, 115, 22],
    base: [36, 12, 3],
  },
  speaking: {
    fluids: [[16, 185, 129], [6, 182, 212], [52, 211, 153]],
    glow: [16, 185, 129],
    base: [3, 26, 20],
  },
};

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}
function lerp3(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

export function AnimatedOrb({ state, audioLevel = 0, size = 300, onClick }: AnimatedOrbProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef(state);
  const audioRef = useRef(audioLevel);

  useEffect(() => { stateRef.current = state; }, [state]);
  useEffect(() => { audioRef.current = audioLevel; }, [audioLevel]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let t = 0;
    let animId: number;
    let prevState: OrbState = stateRef.current;
    let colorTrans = 1.0;
    let fromPalette = PALETTE[stateRef.current];

    // Fluid def: base offset, orbit radius, orbit speed, fluid size
    const FLUID_DEFS = [
      { bx: -0.18, by: -0.14, or: 0.20, os: 0.36, fs: 0.80 },
      { bx: 0.20,  by:  0.14, or: 0.17, os: -0.54, fs: 0.70 },
      { bx:  0.02, by:  0.22, or: 0.13, os: 0.74,  fs: 0.62 },
    ];

    function getBlobPts(cx: number, cy: number, R: number, time: number, amp: number) {
      const N = 128;
      const pts: [number, number][] = [];
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2;
        let n = 0;
        n += Math.sin(a * 2  + time * 0.78) * 0.046;
        n += Math.sin(a * 3  - time * 0.52) * 0.036;
        n += Math.sin(a * 5  + time * 1.12) * 0.022;
        n += Math.sin(a * 7  - time * 0.88) * 0.013;
        n += Math.sin(a * 11 + time * 0.44) * 0.007;
        const v = amp * (
          Math.sin(a * 4 + time * 5.4) * 0.100 +
          Math.sin(a * 6 - time * 4.1) * 0.070 +
          Math.sin(a * 9 + time * 3.2) * 0.040
        );
        const r = R * (1 + n + v);
        pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
      }
      return pts;
    }

    function buildPath(pts: [number, number][]) {
      ctx.beginPath();
      for (let i = 0; i <= pts.length; i++) {
        const [x, y] = pts[i % pts.length];
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
    }

    function draw() {
      const curState = stateRef.current;
      const amp = Math.min(Math.max(audioRef.current, 0), 1);
      const cx = size / 2;
      const cy = size / 2;

      // Color transition
      if (prevState !== curState) {
        fromPalette = PALETTE[prevState];
        colorTrans = 0;
        prevState = curState;
      }
      colorTrans = Math.min(1, colorTrans + 0.028);
      const pal = PALETTE[curState];
      const ct = colorTrans;

      const glow  = lerp3(fromPalette.glow,  pal.glow,  ct);
      const base  = lerp3(fromPalette.base,  pal.base,  ct);
      const fluids = pal.fluids.map((c, i) => lerp3(fromPalette.fluids[i], c, ct)) as [number, number, number][];

      const [gr, gg, gb] = glow;
      const [br, bg, bb] = base;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);

      // Sizing
      const breathe = 1 + Math.sin(t * 0.85) * 0.030 + Math.sin(t * 1.58) * 0.012;
      const voiceScale = 1 + amp * 0.16;
      const baseR = size * 0.215 * breathe * voiceScale;

      // ── ATMOSPHERIC GLOW HALOS ──
      const haloParams: [number, number][] = [[3.0, 0.035], [2.1, 0.075], [1.6, 0.13]];
      haloParams.forEach(([mult, alpha]) => {
        const r = baseR * mult;
        const g = ctx.createRadialGradient(cx, cy, baseR * 0.2, cx, cy, r);
        g.addColorStop(0, `rgba(${gr},${gg},${gb},${alpha})`);
        g.addColorStop(1, `rgba(${gr},${gg},${gb},0)`);
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
      });

      // ── STATE EFFECTS ──
      if (curState === 'thinking') {
        // Two counter-rotating rings
        [{ r: 1.30, s: 1.4 }, { r: 1.44, s: -0.95 }].forEach(({ r, s }) => {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(t * s);
          const rr = baseR * r;
          const rg = ctx.createLinearGradient(-rr, 0, rr, 0);
          rg.addColorStop(0,    `rgba(${gr},${gg},${gb},0)`);
          rg.addColorStop(0.45, `rgba(${gr},${gg},${gb},0.90)`);
          rg.addColorStop(1,    `rgba(${gr},${gg},${gb},0)`);
          ctx.beginPath();
          ctx.arc(0, 0, rr, 0, Math.PI * 2);
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = rg;
          ctx.stroke();
          ctx.restore();
        });
        // Orbiting dots
        for (let i = 0; i < 10; i++) {
          const pa = (i / 10) * Math.PI * 2 + t * 1.75;
          const pr = baseR * 1.58;
          const pSize = 1.8 + Math.sin(t * 2.5 + i * 1.4) * 0.9;
          const pAlpha = 0.45 + 0.35 * Math.sin(t * 1.8 + i * 0.8);
          ctx.beginPath();
          ctx.arc(cx + pr * Math.cos(pa), cy + pr * Math.sin(pa), pSize, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${gr},${gg},${gb},${pAlpha})`;
          ctx.fill();
        }
      }

      if (curState === 'speaking') {
        for (let i = 0; i < 5; i++) {
          const ph = (t * 0.58 + i * 0.20) % 1;
          const wR = baseR * (1.08 + ph * 1.55);
          const wA = (1 - ph) * 0.42 * (0.22 + amp * 0.78);
          ctx.beginPath();
          ctx.arc(cx, cy, wR, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${gr},${gg},${gb},${wA})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }

      if (curState === 'listening') {
        for (let i = 0; i < 3; i++) {
          const ph = (t * 1.15 + i * 0.33) % 1;
          const pR = baseR * (1.05 + ph * 0.95);
          const pA = (1 - ph) * 0.55 * (0.12 + amp * 0.88);
          ctx.beginPath();
          ctx.arc(cx, cy, pR, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${gr},${gg},${gb},${pA})`;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }

      // ── MAIN ORB ──
      const pts = getBlobPts(cx, cy, baseR, t, amp);

      // Rim glow stroke
      buildPath(pts);
      ctx.shadowBlur = 22;
      ctx.shadowColor = `rgba(${gr},${gg},${gb},0.85)`;
      ctx.strokeStyle = `rgba(${gr},${gg},${gb},0.45)`;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Interior with clip
      ctx.save();
      buildPath(pts);
      ctx.clip();

      // Dark base
      ctx.fillStyle = `rgb(${br},${bg},${bb})`;
      ctx.fillRect(0, 0, size, size);

      // Fluid blobs — screen blend mode for luminous look
      ctx.globalCompositeOperation = 'screen';
      fluids.forEach((col, i) => {
        const fd = FLUID_DEFS[i];
        const fcx = cx + (fd.bx + Math.cos(t * fd.os) * fd.or) * baseR;
        const fcy = cy + (fd.by + Math.sin(t * fd.os * 0.76) * fd.or) * baseR;
        const fr = baseR * fd.fs;
        const fg = ctx.createRadialGradient(fcx, fcy, 0, fcx, fcy, fr);
        fg.addColorStop(0,    `rgba(${col[0]},${col[1]},${col[2]},1.0)`);
        fg.addColorStop(0.55, `rgba(${col[0]},${col[1]},${col[2]},0.50)`);
        fg.addColorStop(1,    `rgba(${col[0]},${col[1]},${col[2]},0)`);
        ctx.beginPath();
        ctx.arc(fcx, fcy, fr, 0, Math.PI * 2);
        ctx.fillStyle = fg;
        ctx.fill();
      });
      ctx.globalCompositeOperation = 'source-over';

      // Edge vignette
      const vg = ctx.createRadialGradient(cx, cy, baseR * 0.30, cx, cy, baseR * 1.12);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, 'rgba(0,0,0,0.58)');
      buildPath(pts);
      ctx.fillStyle = vg;
      ctx.fill();

      ctx.restore();

      // Specular highlight (glass sheen)
      ctx.save();
      buildPath(pts);
      ctx.clip();
      const sg = ctx.createRadialGradient(
        cx - baseR * 0.27, cy - baseR * 0.32, 0,
        cx - baseR * 0.27, cy - baseR * 0.32, baseR * 0.50
      );
      sg.addColorStop(0,    'rgba(255,255,255,0.55)');
      sg.addColorStop(0.38, 'rgba(255,255,255,0.16)');
      sg.addColorStop(1,    'rgba(255,255,255,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, size, size);
      ctx.restore();

      // Time update — faster when active/reactive
      const spd =
        curState === 'idle'      ? 0.006 :
        curState === 'listening' ? 0.010 :
        curState === 'thinking'  ? 0.018 : 0.009;
      t += spd * (1 + amp * 3.5);

      animId = requestAnimationFrame(draw);
    }

    animId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animId);
  }, [size]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size }}
      className="select-none cursor-pointer"
      onClick={onClick}
    />
  );
}
