import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Balance } from "@/components/balance";
import { FakeLink } from "@/components/fake-link";
import { useLang } from "@/lib/i18n";
import type { T } from "@/lib/facts";

// Hero 工廠 v2 — L02 (centred statement) · B custom (the balance: a two-pan scale that leans to the cursor
// and always settles level; the client's mark is the finial) · R08.02 (curtain split from the pivot, slices)
// · T01.04.10 (letters rise, un-blur, skew slide) · C02 (01 / 03 numbers with a hairline timer).
// Heights (品味總管 §1): phone max(440, min(560, 100svh−184)); tablet min(70svh, 640);
// laptop/desktop max(480, min(80svh, 750, 100svh−196)) so the next section peeks in.
const HERO_H =
  "h-[max(440px,min(560px,calc(100svh-184px)))] md:h-[min(70svh,640px)] lg:h-[max(480px,min(80svh,750px,calc(100svh-196px)))]";

type Reveal = "none" | "curtain" | "slices";
type Fx = "chars" | "blur" | "skew";
type Slide = { key: string; img?: string; alt?: T; reveal: Reveal; fx: Fx; eyebrow: T; title: T; accent: T; body: T; ctas: (t: (x: T) => string) => ReactNode };

const SLIDES: Slide[] = [
  {
    key: "balance", reveal: "none", fx: "chars",
    eyebrow: { en: "Family office & cultural capital platform", zh: "家族辦公室與文化資本平台" },
    title: { en: "Connecting capital, culture and", zh: "連結資本、文化與" },
    accent: { en: "long-term value.", zh: "長期價值" },
    body: { en: "A family-backed platform in Vancouver that invests in craftsmanship, creative industries and community, built to last for generations.", zh: "以家族辦公室的長遠視角，投資工藝、創意產業與社區，為世代傳承而建。" },
    ctas: (t) => (
      <>
        <a href="#portfolio" className="btn btn-ink">{t({ en: "Explore the portfolio", zh: "探索投資組合" })}</a>
        <a href="#contact" className="btn btn-line">{t({ en: "Start a conversation", zh: "與我們聯絡" })}</a>
      </>
    ),
  },
  {
    key: "network", img: "/images/hh-vancouver-skyline-blue-hour.webp", alt: { en: "Downtown Vancouver across the water at blue hour", zh: "藍調時刻的溫哥華市中心天際線" }, reveal: "curtain", fx: "blur",
    eyebrow: { en: "01 · Global network", zh: "01 · 全球網絡" },
    title: { en: "Rooted in Vancouver.", zh: "立足溫哥華，" },
    accent: { en: "Connected worldwide.", zh: "連結全球" },
    body: { en: "From our Vancouver base, we link families, founders and cultural institutions across North America and Asia.", zh: "以溫哥華為基地，連結北美與亞洲的家族、創辦人與文化機構。" },
    ctas: (t) => (
      <>
        <FakeLink href="/about" className="btn btn-brass">{t({ en: "About us", zh: "關於我們" })}</FakeLink>
        <a href="#contact" className="btn btn-line-light">{t({ en: "Contact us", zh: "聯絡我們" })}</a>
      </>
    ),
  },
  {
    key: "craft", img: "/images/hh-framing-studio-workbench.webp", alt: { en: "A framer joining a gilded moulding at a workshop bench", zh: "裝裱師在工作台上接合金色畫框" }, reveal: "slices", fx: "skew",
    eyebrow: { en: "02 · Craftsmanship & heritage", zh: "02 · 工藝與傳承" },
    title: { en: "Capital that", zh: "以資本，" },
    accent: { en: "respects craft.", zh: "守護工藝" },
    body: { en: "Our operating companies carry decades of hands-on expertise. We back them for the long run, not the quick exit.", zh: "旗下營運企業擁有數十年的實作經驗。我們長期陪伴，不求短線退場。" },
    ctas: (t) => (
      <>
        <a href="#portfolio" className="btn btn-brass">{t({ en: "View the portfolio", zh: "查看投資組合" })}</a>
        <FakeLink href="/leadership" className="btn btn-line-light">{t({ en: "Leadership", zh: "領導團隊" })}</FakeLink>
      </>
    ),
  },
];

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

function runReveal(el: HTMLElement, kind: Reveal, done: () => void) {
  if (kind === "none") { el.style.clipPath = ""; done(); return; }
  const dur = kind === "curtain" ? 1150 : 1000;
  const start = performance.now();
  const N = 7;
  const tick = (now: number) => {
    const t = ease(Math.min(1, (now - start) / dur));
    if (kind === "curtain") {
      // opens from the centre line, like the scale's pivot
      const h = 50 - t * 50.5;
      el.style.clipPath = `inset(0 ${h}% 0 ${h}%)`;
    } else {
      // horizontal slices sliding in from alternating sides
      const pts: string[] = [];
      for (let i = 0; i < N; i++) {
        const y0 = (i / N) * 100, y1 = ((i + 1) / N) * 100 + 0.2;
        const local = Math.max(0, Math.min(1, t * 1.6 - i * 0.09));
        const w = local * 100;
        if (i % 2 === 0) pts.push(`0% ${y0}%`, `${w}% ${y0}%`, `${w}% ${y1}%`, `0% ${y1}%`);
        else pts.push(`100% ${y0}%`, `${100 - w}% ${y0}%`, `${100 - w}% ${y1}%`, `100% ${y1}%`);
      }
      // polygon of separate bands: build as one path via evenodd isn't possible in polygon(); use path()
      const d = [];
      for (let i = 0; i < pts.length; i += 4) d.push(`M${pts.slice(i, i + 4).map((p) => p.replace(/%/g, "").split(" ").map(Number).map((v, k) => (k === 0 ? v * el.clientWidth : v * el.clientHeight) / 100).join(" ")).join(" L")} Z`);
      el.style.clipPath = `path("${d.join(" ")}")`;
    }
    if (t < 1) requestAnimationFrame(tick);
    else { el.style.clipPath = ""; done(); }
  };
  requestAnimationFrame(tick);
}

function runText(root: HTMLElement, fx: Fx, wait = 0) {
  const chars = root.querySelectorAll<HTMLElement>("[data-c]");
  const title = root.querySelector<HTMLElement>("[data-title]");
  const rest = root.querySelectorAll<HTMLElement>("[data-in]");
  const o = (d: number, dur = 800): KeyframeAnimationOptions => ({ duration: dur, delay: wait + d, easing: "cubic-bezier(.2,.8,.2,1)", fill: "both" });
  if (fx === "chars") chars.forEach((c, i) => c.animate([{ opacity: 0, transform: "translateY(0.5em) rotate(6deg)" }, { opacity: 1, transform: "none" }], o(60 + i * 22, 700)));
  else if (fx === "blur" && title) title.animate([{ opacity: 0, filter: "blur(14px)", transform: "scale(1.04)" }, { opacity: 1, filter: "blur(0)", transform: "none" }], o(80, 1000));
  else if (title) title.animate([{ opacity: 0, transform: "translateX(-60px) skewX(-14deg)" }, { opacity: 1, transform: "none" }], o(60, 900));
  rest.forEach((r, i) => r.animate([{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], { duration: 600, delay: wait + 260 + i * 90, easing: "ease-out", fill: "both" }));
}

/** Splits a heading into per-character spans (works for English and Chinese). Words never break. */
function Chars({ text, className = "" }: { text: string; className?: string }) {
  const words = text.split(/(\s+)/);
  return (
    <span className={className}>
      {words.map((w, i) =>
        /^\s+$/.test(w) ? " " : (
          <span key={i} className="inline-block whitespace-nowrap">
            {Array.from(w).map((c, j) => <span key={j} data-c className="tx-c">{c}</span>)}
          </span>
        ),
      )}
    </span>
  );
}

export function Hero() {
  const { t, lang } = useLang();
  const [cur, setCur] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [reduce, setReduce] = useState(false);
  const [hold, setHold] = useState(false);
  const [prog, setProg] = useState(0);
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const media = useRef<(HTMLDivElement | null)[]>([]);
  const busy = useRef(false);
  const progRef = useRef(0);

  useEffect(() => { setReduce(matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);

  const go = useCallback((n: number) => {
    if (busy.current) return;
    const next = (n + SLIDES.length) % SLIDES.length;
    setCur((c) => { if (c === next) return c; setPrev(c); return next; });
  }, []);

  useEffect(() => {
    const el = refs.current[cur];
    const m = media.current[cur];
    if (!el) return;
    if (reduce) { setPrev(null); return; }
    busy.current = true;
    const s = SLIDES[cur]!;
    if (m && prev !== null) runReveal(m, s.reveal, () => { busy.current = false; setPrev(null); });
    else { busy.current = false; setPrev(null); }
    const wait = prev === null && document.documentElement.classList.contains("ld") ? 1750 : 0;
    runText(el, s.fx, wait);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur, reduce, lang]);

  useEffect(() => {
    if (reduce) return;
    const D = cur === 0 ? 9500 : 7000;
    let last = performance.now();
    let raf = 0;
    progRef.current = 0;
    const tick = (now: number) => {
      const dt = now - last; last = now;
      if (!document.hidden && !hold) progRef.current = Math.min(1, progRef.current + dt / D);
      setProg(progRef.current);
      if (progRef.current >= 1) { go(cur + 1); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [cur, reduce, hold, go]);

  return (
    <section className="relative" aria-roledescription="carousel" aria-label={t({ en: "HH Nexus Capital highlights", zh: "衡寰資本重點" })}>
      <div className={`relative overflow-hidden bg-bone ${HERO_H}`} data-balance-host>
        {SLIDES.map((s, i) => (
          <div
            key={s.key}
            ref={(el) => { refs.current[i] = el; }}
            className={`hs ${i === cur ? "on" : i === prev ? "out" : ""}`}
            aria-hidden={i !== cur}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${SLIDES.length}`}
          >
            <div ref={(el) => { media.current[i] = el; }} className="absolute inset-0">
              {s.img ? (
                <>
                  <img src={s.img} alt={t(s.alt!)} className={`absolute inset-0 h-full w-full object-cover ${i === cur && !reduce ? "hs-push" : ""}`} draggable={false} />
                  <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(21,34,30,.92)_0%,rgba(21,34,30,.74)_42%,rgba(21,34,30,.15)_78%)] max-md:bg-[linear-gradient(0deg,rgba(21,34,30,.95)_0%,rgba(21,34,30,.8)_55%,rgba(21,34,30,.4)_100%)]" />
                </>
              ) : (
                <div className="bar-field absolute inset-0" />
              )}
            </div>

            {i === 0 ? (
              <div className="hs-text wrap relative flex h-full flex-col items-center pb-14 pt-8 text-center md:pb-16 md:pt-10 lg:pb-2 lg:pt-[min(6svh,56px)]" onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)}>
                <p data-in className="kicker text-brass-d">{t(s.eyebrow)}</p>
                <h1 data-title className="mt-4 max-w-[17ch] text-[clamp(34px,8.6vw,44px)] md:text-[56px] lg:max-w-[24ch] lg:text-[min(62px,7svh)] [[data-lang=zh]_&]:max-w-[14ch]">
                  <Chars text={t(s.title)} /> <Chars text={t(s.accent)} className="italic text-brass-d [[data-lang=zh]_&]:not-italic" />
                </h1>
                <p data-in className="mt-4 max-w-[52ch] text-balance text-[16px] leading-[1.55] text-quiet [@media(max-height:700px)]:hidden max-[359px]:hidden lg:text-[18px]">{t(s.body)}</p>
                <div data-in className="mt-5 flex flex-wrap justify-center gap-3 lg:mt-6">{s.ctas(t)}</div>
                <div className="relative mt-2 min-h-[150px] w-full flex-1 md:mt-4"><div className="absolute inset-0">
                  <Balance paused={cur !== 0} label={{ left: t({ en: "Capital", zh: "資本" }), right: t({ en: "Culture", zh: "文化" }) }} />
                </div></div>
              </div>
            ) : (
              <div className="hs-text wrap relative flex h-full flex-col justify-end pb-[88px] pt-14 md:justify-center md:pb-14" onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)}>
                <div className="max-w-[580px] text-[#EDE8DC]">
                  <p data-in className="kicker text-gold">{t(s.eyebrow)}</p>
                  <h2 data-title className="mt-4 text-[clamp(34px,9vw,44px)] md:text-[56px] lg:text-[68px]">
                    {t(s.title)} <span className="italic text-gold [[data-lang=zh]_&]:not-italic">{t(s.accent)}</span>
                  </h2>
                  <p data-in className="mt-4 max-w-[46ch] text-[16px] leading-[1.6] text-[#EDE8DC]/90 md:text-[18px]">{t(s.body)}</p>
                  <div data-in className="mt-6 flex flex-wrap gap-3">{s.ctas(t)}</div>
                </div>
              </div>
            )}
          </div>
        ))}

        {/* C02: 01 / 03 with a hairline timer, arrows */}
        <div className={`absolute bottom-3 right-3 z-10 flex items-center gap-1 md:bottom-6 md:right-6 ${cur === 0 ? "text-ink" : "text-[#EDE8DC]"}`}>
          <button className="grid h-11 w-11 place-items-center transition-opacity hover:opacity-70" aria-label={t({ en: "Previous slide", zh: "上一張" })} onClick={() => go(cur - 1)}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M11 3 5 9l6 6" /></svg>
          </button>
          <div className="flex w-[88px] flex-col items-center gap-1.5" aria-live="polite">
            <span className="tnum text-[15px] font-semibold tracking-[0.12em]"><span className="sr-only">Slide </span>{String(cur + 1).padStart(2, "0")} <span className="opacity-60">/ {String(SLIDES.length).padStart(2, "0")}</span></span>
            <span className="relative block h-px w-full bg-current/25"><span className="absolute inset-y-0 left-0 bg-current" style={{ width: `${(reduce ? 1 : prog) * 100}%` }} /></span>
          </div>
          <button className="grid h-11 w-11 place-items-center transition-opacity hover:opacity-70" aria-label={t({ en: "Next slide", zh: "下一張" })} onClick={() => go(cur + 1)}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="m7 3 6 6-6 6" /></svg>
          </button>
        </div>
      </div>
    </section>
  );
}
