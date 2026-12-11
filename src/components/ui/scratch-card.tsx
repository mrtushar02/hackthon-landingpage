"use client";

/**
 * ScratchCard — adapted from the Framer module
 * https://framer.com/m/ScratchCard-fGUq.js@vs8eWeWYofJdC13Kb9Pn
 *
 * The original ships as a Framer module that imports the `framer` runtime
 * (`addPropertyControls`, `ControlType`, `useIsStaticRenderer`) and loads
 * through a remote URL, neither of which works inside this Next.js app. This
 * port keeps the same behaviour — canvas scratch surface with texture, a
 * mask-driven text layer that disappears where you scratch, scratch / hover /
 * click modes and global pointer tracking — minus the Framer property
 * controls and static-renderer hook. It also accepts `children` so the
 * revealed layer can be any markup instead of only an image.
 */

import {
  startTransition,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type TouchEvent as ReactTouchEvent,
} from "react";
import { scratchAudio } from "@/lib/scratch-audio";

export type ScratchMode = "scratch" | "hover" | "click";

export interface ScratchFont {
  fontSize?: string;
  fontFamily?: string;
  fontWeight?: number | string;
  fontStyle?: string;
}

export interface ScratchCardProps {
  /** Image used for the revealed layer. Ignored when `useImage` is false. */
  bottomImage?: { src: string; alt?: string };
  /** When false the revealed layer is a flat `backgroundColor`. */
  useImage?: boolean;
  backgroundColor?: string;
  topText?: string;
  hoverText?: string;
  clickText?: string;
  textColor?: string;
  topLayerColor?: string;
  brushSize?: number;
  /** Play synthesized scratch friction and a reveal chime. */
  sound?: boolean;
  scratchMode?: ScratchMode;
  borderRadius?: number;
  font?: ScratchFont;
  /** Content of the revealed layer, rendered centred over the bottom layer. */
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** Accessible description of what the card reveals. */
  ariaLabel?: string;
}

type ScratchEvent = MouseEvent | TouchEvent | ReactMouseEvent | ReactTouchEvent;

export function ScratchCard({
  bottomImage = {
    src: "https://framerusercontent.com/images/GfGkADagM4KEibNcIiRUWlfrR0.jpg",
    alt: "Revealed content",
  },
  useImage = true,
  backgroundColor = "#FFD700",
  topText = "Scratch to reveal",
  hoverText = "Hover to reveal",
  clickText = "Click to reveal",
  textColor = "#666666",
  topLayerColor = "#C0C0C0",
  brushSize = 30,
  sound = true,
  scratchMode = "scratch",
  borderRadius = 8,
  font = { fontSize: "16px" },
  children,
  className,
  style,
  ariaLabel,
}: ScratchCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isScratching, setIsScratching] = useState(false);
  const [canvasSize, setCanvasSize] = useState({ width: 300, height: 200 });
  const [isRevealed, setIsRevealed] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [maskImageUrl, setMaskImageUrl] = useState("");
  const [isInitialized, setIsInitialized] = useState(false);
  const [lastPosition, setLastPosition] = useState<{ x: number; y: number } | null>(null);
  const hasRevealedRef = useRef(false);
  const lastAudioCheckRef = useRef(0);

  // Audio must be kicked off from a real gesture; subsequent calls just resume.
  const playScratch = useCallback(
    (intensity: number) => {
      if (!sound) return;
      scratchAudio.start();
      scratchAudio.scratch(intensity);
    },
    [sound]
  );

  /** Play the chime once, when enough of the silver layer has been cleared. */
  const checkReveal = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || hasRevealedRef.current) return;
    const now = performance.now();
    if (now - lastAudioCheckRef.current < 180) return;
    lastAudioCheckRef.current = now;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let clear = 0;
    let total = 0;
    for (let i = 3; i < data.length; i += 32) {
      total++;
      if (data[i] < 128) clear++;
    }
    if (total > 0 && clear / total > 0.42) {
      hasRevealedRef.current = true;
      if (sound) scratchAudio.reveal();
    }
  }, [sound]);

  useEffect(() => {
    hasRevealedRef.current = false;
  }, [canvasSize]);

  // Initialize canvas with the scratch surface.
  const initializeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = Math.max(1, Math.round(canvasSize.width));
    canvas.height = Math.max(1, Math.round(canvasSize.height));

    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = topLayerColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle texture, exactly like the source.
    ctx.globalAlpha = 0.1;
    for (let i = 0; i < 100; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? "#000" : "#FFF";
      ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 2, 2);
    }
    ctx.globalAlpha = 1;

    if (typeof window !== "undefined") {
      try {
        setMaskImageUrl(canvas.toDataURL());
        setIsInitialized(true);
      } catch {
        setMaskImageUrl("");
      }
    }
  }, [canvasSize, topLayerColor]);

  // Track the container size.
  useEffect(() => {
    const updateSize = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setCanvasSize({ width: rect.width, height: rect.height });
      }
    };
    updateSize();
    if (typeof window === "undefined") return;
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  useEffect(() => {
    initializeCanvas();
  }, [initializeCanvas]);

  const getCoordinates = useCallback((event: ScratchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const touches = (event as TouchEvent).touches;
    const clientX = touches ? touches[0]?.clientX : (event as MouseEvent).clientX;
    const clientY = touches ? touches[0]?.clientY : (event as MouseEvent).clientY;
    if (clientX === undefined || clientY === undefined) return null;
    return {
      x: (clientX - rect.left) * (canvas.width / rect.width),
      y: (clientY - rect.top) * (canvas.height / rect.height),
    };
  }, []);

  const scratch = useCallback(
    (x: number, y: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.globalCompositeOperation = "destination-out";
      ctx.lineWidth = brushSize;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      if (lastPosition) {
        ctx.beginPath();
        ctx.moveTo(lastPosition.x, lastPosition.y);
        ctx.lineTo(x, y);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(x, y, brushSize / 2, 0, 2 * Math.PI);
        ctx.fill();
      }
      setLastPosition({ x, y });

      // Brush speed drives the friction level — a slow scratch stays soft.
      const distance = lastPosition ? Math.hypot(x - lastPosition.x, y - lastPosition.y) : 18;
      playScratch(Math.min(1, distance / 30));

      if (typeof window !== "undefined") {
        try {
          setMaskImageUrl(canvas.toDataURL());
        } catch {
          // Ignore — the mask is only a visual nicety.
        }
      }
      checkReveal();
    },
    [brushSize, lastPosition, playScratch, checkReveal]
  );

  const handleMouseDown = useCallback(
    (event: ReactMouseEvent<HTMLCanvasElement>) => {
      event.preventDefault();
      if (scratchMode === "click") {
        const next = !isRevealed;
        if (next && sound) {
          scratchAudio.start();
          scratchAudio.reveal();
        }
        startTransition(() => setIsRevealed(next));
        return;
      }
      startTransition(() => setIsScratching(true));
      const coords = getCoordinates(event.nativeEvent);
      if (coords) scratch(coords.x, coords.y);
    },
    [scratchMode, getCoordinates, scratch, isRevealed, sound]
  );

  const handleMouseMove = useCallback(
    (event: MouseEvent) => {
      if (!isScratching) return;
      const coords = getCoordinates(event);
      if (coords) scratch(coords.x, coords.y);
    },
    [isScratching, getCoordinates, scratch]
  );

  const handleMouseUp = useCallback(() => {
    startTransition(() => {
      setIsScratching(false);
      setLastPosition(null);
    });
  }, []);

  const handleTouchStart = useCallback(
    (event: ReactTouchEvent<HTMLCanvasElement>) => {
      event.preventDefault();
      startTransition(() => setIsScratching(true));
      const coords = getCoordinates(event.nativeEvent);
      if (coords) scratch(coords.x, coords.y);
    },
    [getCoordinates, scratch]
  );

  const handleTouchMove = useCallback(
    (event: TouchEvent) => {
      if (!isScratching) return;
      event.preventDefault();
      const coords = getCoordinates(event);
      if (coords) scratch(coords.x, coords.y);
    },
    [isScratching, getCoordinates, scratch]
  );

  // Global listeners so a drag that leaves the card keeps scratching.
  useEffect(() => {
    if (!isScratching) return;
    const onMouseMove = (event: MouseEvent) => handleMouseMove(event);
    const onMouseUp = () => handleMouseUp();
    const onTouchMove = (event: TouchEvent) => handleTouchMove(event);
    const onTouchEnd = () => handleMouseUp();

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
    document.addEventListener("touchmove", onTouchMove, { passive: false });
    document.addEventListener("touchend", onTouchEnd);
    return () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
      document.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("touchend", onTouchEnd);
    };
  }, [isScratching, handleMouseMove, handleMouseUp, handleTouchMove]);

  const handleMouseEnter = useCallback(() => {
    if (scratchMode !== "hover") return;
    if (sound) {
      scratchAudio.start();
      scratchAudio.reveal();
    }
    startTransition(() => setIsHovering(true));
  }, [scratchMode, sound]);

  const handleMouseLeave = useCallback(() => {
    if (scratchMode === "hover") startTransition(() => setIsHovering(false));
  }, [scratchMode]);

  const getCanvasOpacity = () => {
    if (scratchMode === "hover") return isHovering ? 0 : 1;
    if (scratchMode === "click") return isRevealed ? 0 : 1;
    return 1;
  };

  const getTextOpacity = () => {
    if (scratchMode === "scratch") return isInitialized && maskImageUrl ? 1 : 0;
    return getCanvasOpacity();
  };

  const getDisplayText = () => {
    if (scratchMode === "hover") return hoverText;
    if (scratchMode === "click") return clickText;
    return topText;
  };

  const masked = scratchMode === "scratch" && Boolean(maskImageUrl);

  return (
    <div
      className={className}
      role="img"
      aria-label={ariaLabel}
      style={{
        ...style,
        position: "relative",
        borderRadius: `${borderRadius}px`,
        overflow: "hidden",
        userSelect: "none",
        touchAction: "none",
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div
        ref={containerRef}
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: useImage ? "transparent" : backgroundColor,
          backgroundImage: useImage ? `url(${bottomImage.src})` : "none",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {children}
      </div>

      <canvas
        ref={canvasRef}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          cursor: scratchMode === "scratch" ? "crosshair" : "pointer",
          zIndex: 1,
          opacity: getCanvasOpacity(),
          transition: scratchMode !== "scratch" ? "opacity 0.3s ease" : "none",
        }}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
      />

      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: textColor,
          fontSize: font.fontSize,
          fontFamily: font.fontFamily,
          fontWeight: font.fontWeight,
          fontStyle: font.fontStyle,
          textAlign: "center",
          pointerEvents: "none",
          zIndex: 2,
          opacity: getTextOpacity(),
          transition: scratchMode !== "scratch" ? "opacity 0.3s ease" : "none",
          maskImage: masked ? `url(${maskImageUrl})` : "none",
          WebkitMaskImage: masked ? `url(${maskImageUrl})` : "none",
          maskSize: "100% 100%",
          WebkitMaskSize: "100% 100%",
          maskRepeat: "no-repeat",
          WebkitMaskRepeat: "no-repeat",
        }}
      >
        {getDisplayText()}
      </div>
    </div>
  );
}

export default ScratchCard;
