import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { PREVIEW_MODE } from "@/lib/site";
import { PREVIEW_OWNER } from "@/lib/preview";
import { FACTS, MENU } from "@/lib/facts";
import { useLang, LangProvider } from "@/lib/i18n";
import { FakeLink } from "@/components/fake-link";
import { Logo, Mark, Wordmark } from "@/components/logo";
import { MARK } from "@/lib/logo-paths";

function LangSwitch({ light = false }: { light?: boolean }) {
  const { lang, setLang } = useLang();
  const base = light ? "text-[#EDE8DC]" : "text-ink";
  return (
    <div className={`flex items-center text-[15px] font-semibold ${base}`} role="group" aria-label="Language">
      {(["en", "zh"] as const).map((l, i) => (
        <span key={l} className="flex items-center">
          {i === 1 && <span className="opacity-40" aria-hidden="true">/</span>}
          <button
            onClick={() => setLang(l)}
            aria-pressed={lang === l}
            className={`grid h-11 min-w-11 place-items-center px-1.5 transition-opacity ${lang === l ? "underline decoration-brass decoration-2 underline-offset-[6px]" : "opacity-60 hover:opacity-100"}`}
            lang={l === "zh" ? "zh-Hant" : "en"}
          >
            {l === "en" ? "EN" : "中文"}
          </button>
        </span>
      ))}
    </div>
  );
}

// Header logo (品味總管 §1): mark 54px desktop / 43px mobile + wordmark, shrink-0. Language switch outside the menu button.
export function SiteHeader() {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const [small, setSmall] = useState(false);
  useEffect(() => {
    const on = () => setSmall(window.scrollY > 40);
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  return (
    <header className={`sticky top-0 z-40 bg-bone/95 backdrop-blur transition-shadow ${small ? "shadow-[0_1px_0_rgba(23,34,30,.14)]" : ""}`}>
      <div className="wrap flex h-[76px] items-center justify-between gap-4 md:h-[92px]">
        <Link to="/" className="shrink-0 no-underline" aria-label={t({ en: "HH Nexus Capital home", zh: "衡寰資本首頁" })}>
          <Logo />
        </Link>
        <nav className="hidden items-center gap-7 xl:flex" aria-label="Main">
          {MENU.slice(0, 5).map((m) => (
            <FakeLink key={m.href} href={m.href} className="text-[16px] font-medium text-ink no-underline transition-colors hover:text-brass-d">
              {t(m.label)}
            </FakeLink>
          ))}
        </nav>
        <div className="flex items-center gap-1 md:gap-3">
          <LangSwitch />
          <a href="#contact" className="btn btn-ink !min-h-[44px] !px-5 !text-[15px] max-md:hidden">{t({ en: "Contact us", zh: "聯絡我們" })}</a>
          <button
            className="grid h-11 w-11 place-items-center xl:hidden"
            aria-label={open ? t({ en: "Close menu", zh: "關閉選單" }) : t({ en: "Open menu", zh: "開啟選單" })}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="relative block h-4 w-6" aria-hidden="true">
              <span className={`absolute left-0 top-0 h-[1.5px] w-6 bg-ink transition-transform duration-300 ${open ? "translate-y-[7px] rotate-45" : ""}`} />
              <span className={`absolute left-0 top-[7px] h-[1.5px] w-6 bg-ink transition-opacity duration-200 ${open ? "opacity-0" : ""}`} />
              <span className={`absolute left-0 top-[14px] h-[1.5px] w-6 bg-ink transition-transform duration-300 ${open ? "-translate-y-[7px] -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </div>
      {open && (
        <nav className="wrap border-t border-ink/10 pb-6 pt-1 xl:hidden" aria-label="Mobile">
          {MENU.map((m, i) => (
            <FakeLink key={m.href} href={m.href} className="flex items-baseline gap-4 border-b border-ink/10 py-3.5 font-display text-[24px] text-ink no-underline">
              <span className="tnum w-7 font-sans text-[14px] font-semibold text-brass-d">{String(i + 1).padStart(2, "0")}</span> {t(m.label)}
            </FakeLink>
          ))}
          <a href={`mailto:${FACTS.email}`} className="mt-5 inline-block text-[17px] font-medium text-ink no-underline">{FACTS.email}</a>
        </nav>
      )}
    </header>
  );
}

/** Footer moment: a long graduated beam; the steelyard weight (秤砣) slides along it with the cursor. */
function Steelyard() {
  const wrap = useRef<HTMLDivElement>(null);
  const weight = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = wrap.current, w = weight.current;
    if (!el || !w || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let x = 0.62, tx = 0.62, raf = 0;
    const host = el.closest("footer")!;
    const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); tx = Math.max(0.03, Math.min(0.97, (e.clientX - r.left) / r.width)); };
    const tick = () => { x += (tx - x) * 0.08; w.style.left = `${x * 100}%`; raf = requestAnimationFrame(tick); };
    host.addEventListener("pointermove", move);
    raf = requestAnimationFrame(tick);
    return () => { host.removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, []);
  return (
    <div ref={wrap} className="relative h-[76px]" aria-hidden="true">
      <div className="absolute inset-x-0 top-[18px] h-[7px] border-y border-[#EDE8DC]/50" />
      <div className="absolute inset-x-0 top-[25px] h-[10px] bg-[repeating-linear-gradient(90deg,rgba(237,232,220,.45)_0_1px,transparent_1px_20px)]" />
      <div className="absolute inset-x-0 top-[25px] h-[16px] bg-[repeating-linear-gradient(90deg,rgba(237,232,220,.6)_0_1px,transparent_1px_100px)]" />
      <div ref={weight} className="absolute top-[22px] -translate-x-1/2" style={{ left: "62%" }}>
        <div className="mx-auto h-[14px] w-px bg-gold" />
        <svg width="30" height="36" viewBox="0 0 30 36" className="block"><path d="M9 2h12l-2 6h-8z" fill="#D8B45E" /><path d="M6 8h18c3 8 3 18-2 26H8C3 26 3 16 6 8z" fill="#D8B45E" /></svg>
      </div>
    </div>
  );
}

export function SiteFooter() {
  const { t } = useLang();
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden bg-lacquer text-[#EDE8DC]">
      <div className="wrap relative pt-16 md:pt-24">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="kicker text-gold">{t(FACTS.kind)}</p>
            <p className="mt-4 max-w-[16ch] font-display text-[36px] leading-[1.08] md:text-[52px] [[data-lang=zh]_&]:leading-[1.3]">
              {t({ en: "Built to last", zh: "為世代" })} <span className="italic text-gold [[data-lang=zh]_&]:not-italic">{t({ en: "for generations.", zh: "傳承而建" })}</span>
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#contact" className="btn btn-brass">{t({ en: "Start a conversation", zh: "與我們聯絡" })}</a>
              <a href={`mailto:${FACTS.email}`} className="btn btn-line-light">{FACTS.email}</a>
            </div>
          </div>
          <div className="grid gap-8 text-[16px] leading-[1.8] sm:grid-cols-2">
            <div>
              <p className="kicker mb-3 text-gold">{t({ en: "Pages", zh: "導覽" })}</p>
              {MENU.map((m) => (
                <FakeLink key={m.href} href={m.href} className="block no-underline hover:text-gold">{t(m.label)}</FakeLink>
              ))}
            </div>
            <div>
              <p className="kicker mb-3 text-gold">{t({ en: "Office", zh: "總部" })}</p>
              <p>{t(FACTS.legal)}</p>
              <p>{t(FACTS.hq)}</p>
              <a href={`mailto:${FACTS.email}`} className="mt-2 block break-all no-underline hover:text-gold">{FACTS.email}</a>
            </div>
          </div>
        </div>
        <div className="mt-14"><Steelyard /></div>
      </div>
      {/* giant wordmark + mark, cut by the bottom edge */}
      <div className="wrap relative mt-6 flex items-end gap-[3vw] select-none" aria-hidden="true">
        <Mark size={200} className="h-[18vw] max-h-[190px] w-auto translate-y-[18%]" />
        <Wordmark className="h-auto w-full max-w-[900px] translate-y-[22%] opacity-90" />
      </div>
      <div className="relative border-t border-[#EDE8DC]/15 bg-lacquer">
        <div className="wrap flex flex-col gap-1.5 py-5 text-[14px] text-mist md:flex-row md:flex-wrap md:justify-between">
          <span>© {year} {t(FACTS.legal)} {t({ en: "All rights reserved.", zh: "版權所有。" })}</span>
          <span>{t({ en: "Design concept for portfolio purposes only. Not the official website of HH Nexus Capital Ltd.", zh: "此為作品集設計概念，並非衡寰資本有限公司官方網站。" })}</span>
          <span>{t({ en: "Concept design by", zh: "概念設計：" })} {PREVIEW_OWNER.name}</span>
          {PREVIEW_MODE && <span className="w-full">{t({ en: `Design preview. All images and design © ${PREVIEW_OWNER.name} until purchase.`, zh: `設計預覽。所有圖片與設計在購買前版權屬 ${PREVIEW_OWNER.name}。` })}</span>}
        </div>
      </div>
    </footer>
  );
}

export function Loader() {
  return (
    <div className="ld-sheet" aria-hidden="true">
      <svg viewBox="200 40 400 380">
        <path className="ld-beam" pathLength={1} d="M220 395 H580" fill="none" stroke="#C29A45" strokeWidth="3" strokeLinecap="round" />
        <g fill="#D8B45E">
          {MARK.slice(0, 10).map((d, i) => <path key={i} d={d} className="ld-bar" style={{ animationDelay: `${0.15 + i * 0.07}s` }} />)}
          <g className="ld-knot">{MARK.slice(10).map((d, i) => <path key={i} d={d} />)}</g>
        </g>
      </svg>
    </div>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  return (
    <LangProvider>
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </LangProvider>
  );
}
