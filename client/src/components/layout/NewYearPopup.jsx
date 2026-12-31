import { useState, useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

// Colors matching the New Year 2027 poster's gold ornaments/ribbons & Saipal College theme
const CONFETTI_COLORS = [
  "#FBBF24", // Bright Gold (balloons/ribbon)
  "#F59E0B", // Deep Amber Gold
  "#FDE68A", // Champagne Gold
  "#00AEEF", // Saipal Cyan Accent
  "#38BDF8", // Sky Blue ("2027" gradient)
  "#2E3192", // Saipal Primary Navy
  "#FFFFFF", // Crisp Sparkle White
];

function drawStar(ctx, cx, cy, spikes, outerRadius, innerRadius) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerRadius);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerRadius, cy + Math.sin(rot) * outerRadius);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerRadius, cy + Math.sin(rot) * innerRadius);
    rot += step;
  }
  ctx.closePath();
  ctx.fill();
}

function PartyPoppersCanvas({ active }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });

    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const particles = [];
    const MAX_PARTICLES = 180;

    const createParticle = (originX, originY, angleRad, speed) => {
      const roll = Math.random();
      const shape =
        roll < 0.2 ? "star" : roll < 0.45 ? "ribbon" : roll < 0.6 ? "circle" : "rect";

      return {
        x: originX,
        y: originY,
        vx: Math.cos(angleRad) * speed,
        vy: Math.sin(angleRad) * speed,
        size: shape === "circle" ? 3.5 + Math.random() * 3 : 6 + Math.random() * 7,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        shape,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.28,
        tilt: Math.random() * Math.PI,
        tiltSpeed: 0.08 + Math.random() * 0.1,
        gravity: 0.28 + Math.random() * 0.12,
        drag: 0.985,
        opacity: 1,
        fadeRate: 0.004,
      };
    };

    const firePopperBurst = (originX, originY, baseAngle, spread, count) => {
      for (let i = 0; i < count; i++) {
        if (particles.length >= MAX_PARTICLES) break;
        const angle = baseAngle + (Math.random() - 0.5) * spread;
        const speed = 16 + Math.random() * 18;
        particles.push(createParticle(originX, originY, angle, speed));
      }
    };

    const fireAllFourCorners = (countPerCorner) => {
      firePopperBurst(0, 0, Math.PI / 4, 0.75, countPerCorner);                    // Top-Left
      firePopperBurst(width, 0, (3 * Math.PI) / 4, 0.75, countPerCorner);         // Top-Right
      firePopperBurst(0, height, -Math.PI / 4, 0.75, countPerCorner);             // Bottom-Left
      firePopperBurst(width, height, (-3 * Math.PI) / 4, 0.75, countPerCorner);   // Bottom-Right
    };

    // Snappy initial 4-corner celebration burst
    fireAllFourCorners(38);

    // Periodic crisp 4-corner bursts
    const burstInterval = setInterval(() => {
      fireAllFourCorners(20);
    }, 2200);

    // Light ambient confetti from top
    const ambientInterval = setInterval(() => {
      if (particles.length >= MAX_PARTICLES) return;
      for (let i = 0; i < 2; i++) {
        particles.push({
          x: Math.random() * width,
          y: -12,
          vx: (Math.random() - 0.5) * 2.4,
          vy: 3.5 + Math.random() * 2.5,
          size: 6 + Math.random() * 6,
          color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
          shape: Math.random() < 0.25 ? "star" : "rect",
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.18,
          tilt: Math.random() * Math.PI,
          tiltSpeed: 0.06 + Math.random() * 0.08,
          gravity: 0.04,
          drag: 0.996,
          opacity: 0.95,
          fadeRate: 0.002,
        });
      }
    }, 220);

    let lastTime = performance.now();

    const render = (now) => {
      // Normalize physics step to 60fps (16.67ms) so speed is consistent and never sluggish
      const dt = Math.min((now - lastTime) / 16.667, 2.5);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        const dragFactor = Math.pow(p.drag, dt);
        p.vx *= dragFactor;
        p.vy = p.vy * dragFactor + p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rotation += p.rotationSpeed * dt;
        p.tilt += p.tiltSpeed * dt;
        p.opacity -= p.fadeRate * dt;

        if (p.y > height + 40 || p.opacity <= 0.02) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;

        if (p.shape === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === "star") {
          drawStar(ctx, 0, 0, 4, p.size * 0.75, p.size * 0.3);
        } else if (p.shape === "ribbon") {
          ctx.scale(1, Math.cos(p.tilt));
          ctx.fillRect(-p.size * 0.25, -p.size * 0.85, p.size * 0.5, p.size * 1.7);
        } else {
          ctx.scale(1, Math.cos(p.tilt));
          ctx.fillRect(-p.size * 0.5, -p.size * 0.35, p.size, p.size * 0.7);
        }

        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      clearInterval(burstInterval);
      clearInterval(ambientInterval);
      window.removeEventListener("resize", handleResize);
      ctx.clearRect(0, 0, width, height);
    };
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[130] pointer-events-none"
    />
  );
}

export default function NewYearPopup({ onClose }) {
  const [isOpen, setIsOpen] = useState(true);

  const handleClose = () => {
    setIsOpen(false);
    if (onClose) onClose();
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          onClick={handleClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[120] bg-slate-950/80 flex items-center justify-center p-4"
        >
          {/* Full-screen 4-Corner Party Poppers (only active while New Year popup is open) */}
          <PartyPoppersCanvas active={isOpen} />

          {/* Celebratory Golden & Cyan Aura Behind Poster */}
          <div className="relative z-[125] flex items-center justify-center">
            <div
              aria-hidden="true"
              className="absolute -inset-3 rounded-[2rem] bg-gradient-to-tr from-[#2E3192]/45 via-[#00AEEF]/30 to-amber-400/40 blur-xl opacity-75 pointer-events-none"
            />

            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={{ scale: 0.9, y: 18, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.92, y: 16, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 24 }}
              className="relative w-fit max-w-[92vw] rounded-3xl shadow-[0_25px_70px_rgba(0,0,0,0.55)] ring-2 ring-amber-300/60 overflow-hidden flex flex-col max-h-[92vh]"
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close popup"
                className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-slate-900/75 hover:bg-[#2E3192] border border-white/25 text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105 cursor-pointer"
              >
                <X size={18} />
              </button>

              {/* New Year Poster */}
              <img
                src="/new-year-2027.webp"
                alt="Happy New Year 2027 - Saipal Academy"
                className="block w-auto max-w-full max-h-[88vh] object-contain"
              />
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
