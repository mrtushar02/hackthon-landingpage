"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import "./profile-card.css";

export interface ProfileCardProps {
  name: string;
  title: string;
  handle: string;
  status: string;
  image?: string;
  /** Optional institution or organization emblem for the footer avatar badge. */
  orgLogo?: string;
  contactLabel?: string;
  contactIcon?: ReactNode;
  onContact?: () => void;
  statusColor?: string;
  compact?: boolean;
  className?: string;
}

/**
 * Interactive holographic 3D profile card.
 * Updates CSS variables directly via requestAnimationFrame on hover so pointer
 * tilt, specular glare, holo spectrum bands, and portrait parallax run at 60/120fps
 * without triggering React re-renders.
 */
export function ProfileCard({
  name,
  title,
  handle,
  status,
  image,
  orgLogo,
  contactLabel = "Connect",
  contactIcon,
  onContact,
  statusColor,
  compact = false,
  className = "",
}: ProfileCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const rafRef = useRef<number>(0);
  const [tilting, setTilting] = useState(false);

  useEffect(() => {
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const updatePointer = (clientX: number, clientY: number) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const px = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
    const dx = px - 0.5;
    const dy = py - 0.5;
    const dist = Math.min(1, Math.hypot(dx, dy) * 2);

    el.style.setProperty("--pc-pointer-x", `${(px * 100).toFixed(2)}%`);
    el.style.setProperty("--pc-pointer-y", `${(py * 100).toFixed(2)}%`);
    el.style.setProperty("--pc-light-x", `${(px * 100).toFixed(2)}%`);
    el.style.setProperty("--pc-light-y", `${(py * 100).toFixed(2)}%`);
    el.style.setProperty("--pc-band-x", `${(50 + dx * 44).toFixed(2)}%`);
    el.style.setProperty("--pc-band-y", `${(50 + dy * 44).toFixed(2)}%`);
    el.style.setProperty("--pc-rotate-x", `${(-dy * 12).toFixed(2)}deg`);
    el.style.setProperty("--pc-rotate-y", `${(dx * 12).toFixed(2)}deg`);
    el.style.setProperty("--pc-shift-x", `${(-dx * 10).toFixed(2)}px`);
    el.style.setProperty("--pc-shift-y", `${(-dy * 10).toFixed(2)}px`);
    el.style.setProperty("--pc-reach", dist.toFixed(3));
    el.style.setProperty("--pc-tilt", Math.min(1, Math.hypot(dx, dy) * 1.8).toFixed(3));
    el.style.setProperty("--pc-active", "1");
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    if (!tilting) setTilting(true);
    const { clientX, clientY } = e;
    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    rafRef.current = window.requestAnimationFrame(() => updatePointer(clientX, clientY));
  };

  const handlePointerLeave = () => {
    setTilting(false);
    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--pc-light-x", "50%");
    el.style.setProperty("--pc-light-y", "50%");
    el.style.setProperty("--pc-pointer-x", "50%");
    el.style.setProperty("--pc-pointer-y", "50%");
    el.style.setProperty("--pc-band-x", "50%");
    el.style.setProperty("--pc-band-y", "50%");
    el.style.setProperty("--pc-rotate-x", "0deg");
    el.style.setProperty("--pc-rotate-y", "0deg");
    el.style.setProperty("--pc-shift-x", "0px");
    el.style.setProperty("--pc-shift-y", "0px");
    el.style.setProperty("--pc-reach", "0");
    el.style.setProperty("--pc-tilt", "0");
    el.style.setProperty("--pc-active", "0");
  };

  const style = statusColor
    ? ({ "--pc-status": statusColor } as CSSProperties)
    : undefined;

  const nameParts = name
    .replace(/\b(Prof\.|Dr\.|\(Dr\.\))\s*/gi, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const initials =
    nameParts.length >= 2
      ? `${nameParts[0][0] ?? ""}${nameParts[nameParts.length - 1][0] ?? ""}`.toUpperCase()
      : (nameParts[0]?.slice(0, 2) ?? "").toUpperCase();

  return (
    <article
      ref={cardRef}
      style={style}
      className={`profile-card ${compact ? "profile-card--compact" : ""} ${tilting ? "profile-card--tilting" : ""} ${className}`.trim()}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div className="profile-card__body">
        <div className="profile-card__tile">
          {image ? (
            <img
              src={image}
              alt={name}
              loading="lazy"
              decoding="async"
              draggable={false}
              className="profile-card__photo"
            />
          ) : (
            <div className="profile-card__photo-fallback" aria-label={name}>
              <span className="profile-card__initials">{initials}</span>
            </div>
          )}
          <div className="profile-card__holo" aria-hidden="true">
            <div className="profile-card__holo-glow" />
            <div className="profile-card__holo-shift" />
          </div>
          <div className="profile-card__sheen" aria-hidden="true" />
          <div className="profile-card__scrim" aria-hidden="true" />
          <div className="profile-card__info">
            <h3 className="profile-card__name">{name}</h3>
            <p className="profile-card__title">{title}</p>
          </div>
          <div className="profile-card__tile-rim" aria-hidden="true" />
          <div className="profile-card__glare" aria-hidden="true" />
          <div className="profile-card__shade" aria-hidden="true" />
        </div>

        <footer className="profile-card__footer">
          <span
            className={`profile-card__avatar ${orgLogo ? "profile-card__avatar--crest" : ""}`}
            aria-hidden="true"
          >
            {orgLogo ? (
              <img src={orgLogo} alt="" loading="lazy" decoding="async" draggable={false} />
            ) : image ? (
              <img src={image} alt="" loading="lazy" decoding="async" draggable={false} />
            ) : (
              <span className="flex h-full w-full items-center justify-center text-[11px] font-bold text-ivory/85">
                {initials}
              </span>
            )}
          </span>
          <div className="profile-card__meta">
            <span className="profile-card__handle">{handle}</span>
            <span className="profile-card__status">{status}</span>
          </div>
          <button
            type="button"
            className="profile-card__contact"
            onClick={onContact}
            aria-label={`${contactLabel} ${name}`}
          >
            {contactIcon}
            {contactLabel}
          </button>
        </footer>

        <div className="profile-card__rim" aria-hidden="true" />
      </div>
    </article>
  );
}
