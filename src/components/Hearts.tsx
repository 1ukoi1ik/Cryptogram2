import { useRef, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Application, ParticleContainer, Particle, Graphics, Rectangle } from 'pixi.js';
import { useGameStore } from '../store/useGameStore';

const MAX = 3;
const PARTICLE_COUNT = 300;
const FLY_S = 0.35;

interface BurstState {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
}

// PixiJS приложение — синглтон, создаётся один раз
let pixiApp: Application | null = null;
let pixiCanvas: HTMLCanvasElement | null = null;

async function getPixiApp(): Promise<Application> {
  if (pixiApp) return pixiApp;
  pixiApp = new Application();
  await pixiApp.init({
    backgroundAlpha: 0,
    resizeTo: window,
    antialias: false,
    resolution: 1,
  });
  pixiCanvas = pixiApp.canvas as HTMLCanvasElement;
  pixiCanvas.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9999;width:100%;height:100%';
  document.body.appendChild(pixiCanvas);
  return pixiApp;
}

function destroyBurst(app: Application) {
  app.stage.removeChildren();
}

async function runBurst(toX: number, toY: number) {
  const app = await getPixiApp();
  destroyBurst(app);

  // текстура — маленький красный кружок
  const g = new Graphics();
  g.circle(0, 0, 3).fill(0xff2244);
  const texture = app.renderer.generateTexture(g);
  g.destroy();

  const pc = new ParticleContainer({
    texture,
    boundsArea: new Rectangle(0, 0, window.innerWidth, window.innerHeight),
    dynamicProperties: { position: true, color: true, vertex: true, rotation: true },
  });
  app.stage.addChild(pc);

  // вспышка
  const flash = new Graphics();
  flash.rect(0, 0, window.innerWidth, window.innerHeight).fill({ color: 0xffffff, alpha: 0.2 });
  app.stage.addChild(flash);
  let flashAlpha = 0.2;

  const W = window.innerWidth;
  const H = window.innerHeight;

  // данные частиц
  const data: { p: Particle; vx: number; vy: number; life: number; maxLife: number; bounced: boolean; initScale: number }[] = [];

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const angle = Math.random() * Math.PI * 2;
    // скорость достаточная чтобы долететь до края: минимум dist/maxLife px/s
    const distToEdge = Math.min(
      Math.abs(Math.cos(angle) > 0 ? W - toX : toX),
      Math.abs(Math.sin(angle) > 0 ? H - toY : toY),
    );
    const maxLife = 2.0 + Math.random() * 1.0;
    const minSpeed = distToEdge / (maxLife * 0.55);
    const speed = minSpeed + Math.random() * 3;
    const scale = 0.2 + Math.random() * 0.5;

    const p = new Particle({
      texture,
      x: toX,
      y: toY,
      scaleX: scale,
      scaleY: scale,
      anchorX: 0.5,
      anchorY: 0.5,
      alpha: 1,
      tint: Math.random() < 0.6 ? 0xff2244 : Math.random() < 0.5 ? 0xff8800 : 0xffffff,
    });
    pc.addParticle(p);
    data.push({ p, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 0, maxLife, bounced: false, initScale: scale });
  }

  // RAF loop
  let lastTime = performance.now();
  let rafId = 0;

  const tick = (now: number) => {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    // вспышка
    flashAlpha -= dt * 1.5;
    flash.alpha = Math.max(0, flashAlpha);

    let allDead = true;
    for (let i = 0; i < data.length; i++) {
      const d = data[i];
      d.life += dt;
      if (d.life >= d.maxLife) {
        d.p.alpha = 0;
        continue;
      }
      allDead = false;

      d.p.x += d.vx;
      d.p.y += d.vy;
      d.vy += 0.05; // слабая гравитация
      d.vx *= 0.992;
      d.vy *= 0.992;

      // отскок от краёв (один раз — после отскока bounced=true)
      if (!d.bounced) {
        if (d.p.x <= 0) { d.p.x = 0; d.vx = Math.abs(d.vx) * 0.6; d.bounced = true; }
        else if (d.p.x >= W) { d.p.x = W; d.vx = -Math.abs(d.vx) * 0.6; d.bounced = true; }
        if (d.p.y <= 0) { d.p.y = 0; d.vy = Math.abs(d.vy) * 0.6; d.bounced = true; }
        else if (d.p.y >= H) { d.p.y = H; d.vy = -Math.abs(d.vy) * 0.6; d.bounced = true; }
      }

      // fade и shrink начинаются только после отскока
      if (d.bounced) {
        const t = d.life / d.maxLife;
        d.p.alpha = Math.max(0, 1 - t);
        const s = d.initScale * Math.max(0, 1 - t * 0.8);
        d.p.scaleX = s;
        d.p.scaleY = s;
      }
    }

    if (allDead) {
      cancelAnimationFrame(rafId);
      destroyBurst(app);
      texture.destroy();
      return;
    }

    rafId = requestAnimationFrame(tick);
  };

  rafId = requestAnimationFrame(tick);
  return () => { cancelAnimationFrame(rafId); destroyBurst(app); texture.destroy(); };
}

function FlyingHeart({ burst, onDone }: { burst: BurstState; onDone: () => void }) {
  return createPortal(
    <motion.span
      initial={{ x: burst.fromX, y: burst.fromY, scale: 1, opacity: 1 }}
      animate={{
        x: [burst.fromX, burst.toX, burst.toX],
        y: [burst.fromY, burst.toY + 80, burst.toY],
        scale: [1, 5, 8],
        opacity: [1, 1, 0],
      }}
      transition={{ duration: FLY_S, ease: [0.25, 0, 0.5, 1], times: [0, 0.6, 1] }}
      onAnimationComplete={onDone}
      style={{ position: 'fixed', top: 0, left: 0, fontSize: '1.2em', lineHeight: 1, pointerEvents: 'none', zIndex: 9998 }}
    >
      ❤️
    </motion.span>,
    document.body
  );
}

export function Hearts() {
  const { errorsLeft } = useGameStore();
  const prevErrors = useRef(errorsLeft);
  const [burst, setBurst] = useState<BurstState | null>(null);
  const heartRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const cleanupRef = useRef<(() => void) | null>(null);

  const handleFlyDone = () => {
    if (!burst) return;
    setBurst(null);
    runBurst(burst.toX, burst.toY).then(cleanup => {
      cleanupRef.current = cleanup ?? null;
    });
  };

  useEffect(() => {
    if (errorsLeft < prevErrors.current) {
      const idx = errorsLeft;
      const el = heartRefs.current[idx];
      const rect = el?.getBoundingClientRect();

      cleanupRef.current?.();
      cleanupRef.current = null;

      setBurst({
        fromX: rect ? rect.left + rect.width / 2 : window.innerWidth / 2,
        fromY: rect ? rect.top + rect.height / 2 : 30,
        toX: window.innerWidth / 2,
        toY: window.innerHeight / 2,
      });
      prevErrors.current = errorsLeft;
    }
    prevErrors.current = errorsLeft;
  }, [errorsLeft]);

  return (
    <>
      <AnimatePresence>
        {burst && <FlyingHeart key="fly" burst={burst} onDone={handleFlyDone} />}
      </AnimatePresence>
      <div className="hstat hearts-stat">
        {Array.from({ length: MAX }, (_, i) => (
          <span
            key={i}
            ref={el => { heartRefs.current[i] = el; }}
            style={{ display: 'inline-block' }}
          >
            {i < errorsLeft ? '❤️' : '🖤'}
          </span>
        ))}
      </div>
    </>
  );
}
