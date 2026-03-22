import { useEffect, useRef, useState, useCallback } from 'react';
import styles from './BreathingExercises.module.css';

const PHASES = [
  { name: 'Вдих...', secs: 4, color: '#4FC3F7' },
  { name: 'Затримка...', secs: 7, color: '#B39DDB' },
  { name: 'Видих...', secs: 8, color: '#80CBC4' },
];

const CANVAS_SIZE = 380;
const CX = CANVAS_SIZE / 2;
const CY = CANVAS_SIZE / 2;
const RADIUS = 165;
const THICKNESS = 14;
const START_ANGLE = -Math.PI / 2;

const BreathingExercises = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);

  const [running, setRunning] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [countdown, setCountdown] = useState(PHASES[0].secs);

  const phaseIdxRef = useRef(0);

  const drawRing = useCallback((progress: number, color: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.scale(dpr, dpr);

    // Track ring
    ctx.beginPath();
    ctx.arc(CX, CY, RADIUS, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(100,100,100,0.15)';
    ctx.lineWidth = THICKNESS;
    ctx.lineCap = 'round';
    ctx.stroke();

    if (progress > 0.001) {
      const endAngle = START_ANGLE + Math.PI * 2 * Math.min(progress, 1);

      // Soft glow
      ctx.beginPath();
      ctx.arc(CX, CY, RADIUS, START_ANGLE, endAngle);
      ctx.strokeStyle = color;
      ctx.lineWidth = THICKNESS + 8;
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.2;
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Main arc
      ctx.beginPath();
      ctx.arc(CX, CY, RADIUS, START_ANGLE, endAngle);
      ctx.strokeStyle = color;
      ctx.lineWidth = THICKNESS;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    ctx.restore();
  }, []);

  const tick = useCallback((ts: number) => {
    if (!startTimeRef.current) startTimeRef.current = ts;
    const elapsed = (ts - startTimeRef.current) / 1000;
    const phase = PHASES[phaseIdxRef.current];
    const remaining = phase.secs - elapsed;

    setCountdown(Math.ceil(Math.max(remaining, 0)));
    drawRing(elapsed / phase.secs, phase.color);

    if (remaining <= 0) {
      const next = (phaseIdxRef.current + 1) % PHASES.length;
      phaseIdxRef.current = next;
      setPhaseIdx(next);
      setCountdown(PHASES[next].secs);
      startTimeRef.current = ts;
    }

    rafRef.current = requestAnimationFrame(tick);
  }, [drawRing]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = CANVAS_SIZE * dpr;
    canvas.height = CANVAS_SIZE * dpr;
    drawRing(0, PHASES[0].color);
  }, [drawRing]);

  useEffect(() => {
    if (running) {
      phaseIdxRef.current = 0;
      startTimeRef.current = null;
      setPhaseIdx(0);
      setCountdown(PHASES[0].secs);
      rafRef.current = requestAnimationFrame(tick);
    } else {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      drawRing(0, PHASES[0].color);
      phaseIdxRef.current = 0;
      setPhaseIdx(0);
      setCountdown(PHASES[0].secs);
    }
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [running, tick, drawRing]);

  const phase = PHASES[phaseIdx];

  return (
    <div className={styles.container}>
      <div className={styles.circleWrap}>
        <canvas
          ref={canvasRef}
          className={styles.canvas}
          style={{ width: CANVAS_SIZE, height: CANVAS_SIZE }}
        />
        <div className={styles.centerText}>
          <span className={styles.phaseLabel} style={{ color: phase.color }}>
            {phase.name}
          </span>
          <span className={styles.phaseSecs}>({phase.secs}с)</span>
          <span className={styles.countdown}>{countdown}</span>
        </div>
      </div>

      <button
        className={styles.startBtn}
        onClick={() => setRunning(r => !r)}
      >
        {running ? 'Зупинити' : 'Почати вправу'}
      </button>
    </div>
  );
};

export default BreathingExercises;