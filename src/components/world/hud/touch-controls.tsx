"use client";

/**
 * Touch controls for mobile gameplay — virtual joystick (move/steer),
 * camera drag zone, sprint/interact/brake buttons.
 */
import { useEffect, useRef, useState } from "react";
import { Hand, Zap } from "lucide-react";
import { input } from "@/lib/game/input";
import { useGameStore } from "@/lib/game/state";

function Joystick() {
  const zoneRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const touchId = useRef<number | null>(null);
  const center = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const zone = zoneRef.current;
    if (!zone) return;
    const R = 44;

    const handle = (clientX: number, clientY: number) => {
      let dx = clientX - center.current.x;
      let dy = clientY - center.current.y;
      const len = Math.hypot(dx, dy);
      if (len > R) {
        dx = (dx / len) * R;
        dy = (dy / len) * R;
      }
      if (knobRef.current) {
        knobRef.current.style.transform = `translate(${dx}px, ${dy}px)`;
      }
      input.joyX = dx / R;
      input.joyY = dy / R;
    };

    const onStart = (e: TouchEvent) => {
      if (touchId.current !== null) return;
      const t = e.changedTouches[0];
      touchId.current = t.identifier;
      const rect = zone.getBoundingClientRect();
      center.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      handle(t.clientX, t.clientY);
    };
    const onMove = (e: TouchEvent) => {
      for (const t of e.changedTouches) {
        if (t.identifier === touchId.current) handle(t.clientX, t.clientY);
      }
    };
    const onEnd = (e: TouchEvent) => {
      for (const t of e.changedTouches) {
        if (t.identifier === touchId.current) {
          touchId.current = null;
          input.joyX = 0;
          input.joyY = 0;
          if (knobRef.current) knobRef.current.style.transform = "translate(0px, 0px)";
        }
      }
    };
    zone.addEventListener("touchstart", onStart, { passive: true });
    zone.addEventListener("touchmove", onMove, { passive: true });
    zone.addEventListener("touchend", onEnd);
    zone.addEventListener("touchcancel", onEnd);
    return () => {
      zone.removeEventListener("touchstart", onStart);
      zone.removeEventListener("touchmove", onMove);
      zone.removeEventListener("touchend", onEnd);
      zone.removeEventListener("touchcancel", onEnd);
    };
  }, []);

  return (
    <div
      ref={zoneRef}
      className="w-28 h-28 rounded-full border-2 border-white/20 bg-white/5 backdrop-blur-sm relative touch-none"
      aria-label="Virtual joystick"
    >
      <div
        ref={knobRef}
        className="absolute top-1/2 left-1/2 -mt-5 -ml-5 w-10 h-10 rounded-full bg-gradient-to-br from-neon-pink/80 to-electric-purple/80 transition-transform duration-75"
      />
    </div>
  );
}

function CameraDrag() {
  const ref = useRef<HTMLDivElement>(null);
  const last = useRef<{ x: number; y: number; id: number } | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onStart = (e: TouchEvent) => {
      const t = e.changedTouches[0];
      last.current = { x: t.clientX, y: t.clientY, id: t.identifier };
    };
    const onMove = (e: TouchEvent) => {
      for (const t of e.changedTouches) {
        if (last.current && t.identifier === last.current.id) {
          input.touchCameraDX += t.clientX - last.current.x;
          input.touchCameraDY += t.clientY - last.current.y;
          last.current.x = t.clientX;
          last.current.y = t.clientY;
        }
      }
    };
    const onEnd = () => {
      last.current = null;
    };
    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchmove", onMove, { passive: true });
    el.addEventListener("touchend", onEnd);
    el.addEventListener("touchcancel", onEnd);
    return () => {
      el.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchmove", onMove);
      el.removeEventListener("touchend", onEnd);
      el.removeEventListener("touchcancel", onEnd);
    };
  }, []);

  return <div ref={ref} className="absolute inset-y-0 right-0 w-1/2 touch-none" aria-hidden />;
}

export function TouchControls() {
  const phase = useGameStore((s) => s.phase);
  const [sprint, setSprint] = useState(false);
  const driving = phase === "DRIVING";

  const active = phase === "ON_FOOT" || driving;

  if (!active) return null;

  return (
    <div className="absolute inset-0 z-30 pointer-events-none select-none font-hud">
      <CameraDrag />
      {/* joystick bottom-left */}
      <div className="absolute bottom-6 left-5 pointer-events-auto">
        <Joystick />
      </div>

      {/* action buttons bottom-right */}
      <div className="absolute bottom-6 right-5 flex flex-col items-end gap-3 pointer-events-auto">
        {!driving && (
          <button
            onTouchStart={() => {
              input.touchSprint = true;
              setSprint(true);
            }}
            onTouchEnd={() => {
              input.touchSprint = false;
              setSprint(false);
            }}
            className={`w-14 h-14 rounded-full glass-chip flex items-center justify-center ${
              sprint ? "border-neon-pink bg-neon-pink/25" : ""
            }`}
            aria-label="Sprint"
          >
            <Zap className="h-5 w-5 text-ivory" />
          </button>
        )}
        {driving && (
          <button
            onTouchStart={() => (input.handbrake = true)}
            onTouchEnd={() => (input.handbrake = false)}
            className="w-14 h-14 rounded-full glass-chip flex items-center justify-center"
            aria-label="Handbrake"
          >
            <span className="text-[10px] tracking-widest text-ivory">BRK</span>
          </button>
        )}
        <button
          onTouchStart={() => (input.interactPressed = true)}
          className="w-16 h-16 rounded-full bg-gradient-to-br from-neon-pink to-electric-purple flex items-center justify-center shadow-lg shadow-black/40"
          aria-label="Interact"
        >
          <Hand className="h-6 w-6 text-white" />
        </button>
      </div>
    </div>
  );
}
