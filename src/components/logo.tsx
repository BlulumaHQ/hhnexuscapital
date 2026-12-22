import { useEffect, useState } from "react";
import { MARK, WORD, ZH, LOGO_GOLD } from "@/lib/logo-paths";
import { useLang } from "@/lib/i18n";

// MARK order (from the client's file): 0 left bracket · 1 right bracket · 2 top-left arm · 3 left bar top ·
// 4 right bar top · 5 top-right arm · 6 bottom-right · 7 right bar bottom · 8 bottom-left · 9 left bar bottom · 10–13 the knot.
const ROLE = ["lg-out-l", "lg-out-r", "lg-bar", "lg-bar", "lg-bar", "lg-bar", "lg-bar", "lg-bar", "lg-bar", "lg-bar"];

/** The H·H mark with its knot. Colour is a flat tint of the original gold (mechanical recolour, never redrawn). */
export function Mark({ size = 48, color = LOGO_GOLD, className = "", animated = false }: { size?: number; color?: string; className?: string; animated?: boolean }) {
  return (
    <svg viewBox="232 62 336 298" width={size} height={(size * 298) / 336} aria-hidden="true" className={`shrink-0 overflow-visible ${className}`}>
      <g fill={color}>
        {MARK.slice(0, 10).map((d, i) => (
          <path key={i} d={d} className={animated ? `lg-part ${ROLE[i]}` : undefined} style={animated ? { animationDelay: `${i < 2 ? 0 : 0.12 + (i - 2) * 0.03}s` } : undefined} />
        ))}
        <g className={animated ? "lg-part lg-knot" : undefined}>
          {MARK.slice(10).map((d, i) => <path key={i} d={d} />)}
        </g>
      </g>
    </svg>
  );
}

export function Wordmark({ color = LOGO_GOLD, className = "" }: { color?: string; className?: string }) {
  return (
    <svg viewBox="20 455 762 70" className={className} aria-hidden="true">
      <g fill={color}>{WORD.map((d, i) => <path key={i} d={d} />)}</g>
    </svg>
  );
}

export function ZhMark({ color = LOGO_GOLD, className = "" }: { color?: string; className?: string }) {
  return (
    <svg viewBox="262 570 276 80" className={className} aria-hidden="true">
      <g fill={color}>{ZH.map((d, i) => <path key={i} d={d} />)}</g>
    </svg>
  );
}

/** Header lockup: mark + wordmark + 衡寰資本, split so it can animate once on load. */
export function Logo({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const [anim, setAnim] = useState(false);
  const { t } = useLang();
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ld = document.documentElement.classList.contains("ld");
    const id = setTimeout(() => setAnim(true), ld ? 1750 : 60);
    return () => clearTimeout(id);
  }, []);
  const ink = tone === "light" ? "#EDE8DC" : "#17221E";
  const markC = tone === "light" ? LOGO_GOLD : "#8A6A22";
  return (
    <span className={`logo flex items-center gap-2.5 md:gap-4 ${anim ? "lg-in" : ""}`}>
      <span className="sr-only">{t({ en: "HH Nexus Capital", zh: "衡寰資本" })}</span>
      <Mark size={48} color={markC} animated className="h-[40px] w-[45px] md:h-[54px] md:w-[61px]" />
      <span className="lg-word flex flex-col gap-[7px]">
        <Wordmark color={ink} className="h-[12px] w-auto min-[400px]:h-[14px] md:h-[18px]" />
        <ZhMark color={markC} className="h-[13px] w-auto self-start md:h-[15px]" />
      </span>
    </span>
  );
}
