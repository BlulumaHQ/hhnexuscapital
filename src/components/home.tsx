import { useEffect, useRef, useState, type FormEvent } from "react";
import { Layout } from "@/components/site-chrome";
import { Hero } from "@/components/hero";
import { Mark } from "@/components/logo";
import { FakeLink } from "@/components/fake-link";
import { COMPANIES, DIRECTION, FACTS, FOUNDER, HUBS, INQUIRY_TYPES, OVERVIEW, PHILOSOPHY, PILLARS, VALUES } from "@/lib/facts";
import { useLang } from "@/lib/i18n";
import { useContact } from "@/lib/use-contact";
import { MARK } from "@/lib/logo-paths";

/** Fade/rise in once when scrolled into view (SC01 stagger). */
function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>(".rv");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { els.forEach((e) => e.classList.add("in")); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
}

/** The plumb line: a brass hairline dropped from the hero's pivot, drawn down the page as you scroll (SB04). */
function Plumb() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.style.setProperty("--plumb", "100%"); return; }
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.parentElement!.getBoundingClientRect();
        const p = Math.max(0, Math.min(1, (innerHeight * 0.7 - r.top) / r.height));
        el.style.setProperty("--plumb", `${(p * 100).toFixed(2)}%`);
      });
    };
    on();
    addEventListener("scroll", on, { passive: true });
    return () => { removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, []);
  return <div ref={ref} className="plumb max-lg:hidden" aria-hidden="true" />;
}

/** Magnetic pull on a button (MM02). */
function useMagnet<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - (r.left + r.width / 2)) * 0.22}px, ${(e.clientY - (r.top + r.height / 2)) * 0.3}px)`;
    };
    const out = () => { el.style.transform = ""; };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", out);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", out); };
  }, []);
  return ref;
}

function Knot({ className = "" }: { className?: string }) {
  // the four strands of the logo's knot, used as a bullet
  return (
    <svg viewBox="364 131 70 162" className={className} aria-hidden="true">
      <g fill="currentColor">{MARK.slice(10).map((d, i) => <path key={i} d={d} />)}</g>
    </svg>
  );
}

function Platform() {
  const { t } = useLang();
  return (
    <section id="platform" className="relative py-20 md:py-28">
      <div className="wrap grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <p className="kicker rv text-brass-d">{t({ en: "Platform overview", zh: "平台概覽" })}</p>
          <h2 className="rv mt-4 text-[38px] md:text-[54px]">
            {t({ en: "A family-backed", zh: "家族支持的" })} <span className="italic text-brass-d [[data-lang=zh]_&]:not-italic">{t({ en: "capital platform.", zh: "資本平台" })}</span>
          </h2>
          {OVERVIEW.map((p, i) => <p key={i} className="rv mt-5 max-w-[48ch] text-[18px] text-quiet">{t(p)}</p>)}
          <FakeLink href="/about" className="tlink rv mt-7 inline-block text-ink">{t({ en: "About HH Nexus Capital", zh: "關於衡寰資本" })} →</FakeLink>
        </div>
        <div>
          <p className="kicker rv mb-2 text-quiet">{t({ en: "Four platform pillars", zh: "四大平台支柱" })}</p>
          <ol>
            {PILLARS.map((p, i) => (
              <li key={i} className="rv grid grid-cols-[44px_1fr] gap-x-4 border-t border-ink/15 py-7 md:grid-cols-[64px_1fr] md:py-9">
                <span className="flex flex-col items-start gap-3">
                  <span className="tnum font-display text-[22px] text-brass-d">{["I", "II", "III", "IV"][i]}</span>
                  <Knot className="h-6 w-auto text-brass/70" />
                </span>
                <span>
                  <h3 className="text-[25px] md:text-[30px]">{t(p.title)}</h3>
                  <p className="mt-2 max-w-[50ch] text-[17px] text-quiet">{t(p.desc)}</p>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/** CS05 hover index: rows of the five companies; on desktop a logo plaque follows the cursor (CU02). */
function Portfolio() {
  const { t } = useLang();
  const [hover, setHover] = useState<number | null>(null);
  const plaque = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const b = box.current, p = plaque.current;
    if (!b || !p || matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches) return;
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0;
    const move = (e: PointerEvent) => { const r = b.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; };
    const tick = () => { x += (tx - x) * 0.14; y += (ty - y) * 0.14; p.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${(tx - x) * 0.04}deg)`; raf = requestAnimationFrame(tick); };
    b.addEventListener("pointermove", move);
    raf = requestAnimationFrame(tick);
    return () => { b.removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, []);
  return (
    <section id="portfolio" className="relative bg-bone2 py-20 md:py-28">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="kicker rv text-brass-d">{t({ en: "Portfolio", zh: "投資組合" })}</p>
            <h2 className="rv mt-4 max-w-[18ch] text-[38px] md:text-[54px]">{t({ en: "Five operating companies,", zh: "五家營運企業，" })} <span className="italic text-brass-d [[data-lang=zh]_&]:not-italic">{t({ en: "one ecosystem.", zh: "一個生態系統" })}</span></h2>
          </div>
          <FakeLink href="/portfolio" className="btn btn-line rv">{t({ en: "View full portfolio", zh: "查看完整投資組合" })}</FakeLink>
        </div>
        <div ref={box} className="relative mt-12" onPointerLeave={() => setHover(null)}>
          <ul>
            {COMPANIES.map((c, i) => (
              <li key={c.slug} className="rv border-t border-ink/15 last:border-b" onPointerEnter={() => setHover(i)}>
                <FakeLink href={`/portfolio/${c.slug}`} className={`idx-row grid grid-cols-[40px_1fr] items-baseline gap-x-4 gap-y-2 py-6 no-underline md:grid-cols-[56px_1.2fr_1fr_24px] md:py-8 ${hover !== null && hover !== i ? "text-ink/45" : "text-ink"}`}>
                  <span className="tnum text-[15px] font-semibold text-brass-d">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-display text-[26px] leading-[1.15] md:text-[34px]">{t(c.name)}</span>
                  <span className="col-start-2 text-[16px] text-quiet md:col-start-auto">{t(c.sector)}</span>
                  <span className="hidden text-[22px] md:block" aria-hidden="true">→</span>
                  <span className="col-start-2 mt-2 flex items-center gap-4 md:hidden">
                    <span className="block h-16 w-40 bg-white p-2"><img src={c.logo} alt="" width={144} height={48} className="block h-12 w-36 object-contain" loading="lazy" /></span>
                  </span>
                </FakeLink>
              </li>
            ))}
          </ul>
          <div ref={plaque} className={`pointer-events-none absolute left-0 top-0 z-10 hidden w-[300px] bg-white p-5 shadow-[0_24px_60px_-20px_rgba(23,34,30,.45)] transition-opacity duration-300 md:block ${hover === null ? "opacity-0" : "opacity-100"}`} aria-hidden="true">
            {COMPANIES.map((c, i) => (
              <div key={c.slug} className={i === hover ? "block" : "hidden"}>
                <img src={c.logo} alt="" className="mx-auto h-[110px] w-full object-contain" />
                <p className="mt-4 border-t border-ink/10 pt-3 text-[15px] leading-[1.5] text-quiet">{t(c.desc)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Philosophy() {
  const { t } = useLang();
  return (
    <section className="relative overflow-hidden bg-lacquer py-24 text-[#EDE8DC] md:py-32">
      {/* SB02 giant mark, bleeding off the right edge */}
      <div className="pointer-events-none absolute -right-[12%] top-1/2 w-[min(90vw,820px)] -translate-y-1/2 opacity-[0.07]" aria-hidden="true">
        <Mark size={820} className="h-auto w-full" />
      </div>
      <div className="wrap relative">
        <p className="kicker rv text-gold">{t({ en: "Capital philosophy", zh: "資本理念" })}</p>
        <h2 className="rv mt-5 max-w-[16ch] text-[42px] md:text-[72px]">{t({ en: "Patient capital,", zh: "耐心資本，" })} <span className="italic text-gold [[data-lang=zh]_&]:not-italic">{t({ en: "lasting impact.", zh: "持久影響" })}</span></h2>
        <div className="mt-10 grid max-w-[980px] gap-6 md:grid-cols-2 md:gap-10">
          {PHILOSOPHY.map((p, i) => <p key={i} className="rv text-[18px] leading-[1.7] text-[#EDE8DC]/90">{t(p)}</p>)}
        </div>
        <div className="rv mt-14 border-t border-[#EDE8DC]/20 pt-8">
          <p className="kicker text-mist">{t({ en: "Our values", zh: "我們的價值觀" })}</p>
          <ul className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 font-display text-[22px] md:text-[28px]">
            {VALUES.map((v, i) => (
              <li key={i} className="flex items-center gap-5">
                {i > 0 && <Knot className="h-5 w-auto text-gold" />}
                {t(v)}
              </li>
            ))}
          </ul>
        </div>
        <FakeLink href="/investment" className="tlink rv mt-12 inline-block text-gold">{t({ en: "Learn more about our philosophy", zh: "了解更多我們的理念" })} →</FakeLink>
      </div>
    </section>
  );
}

function Direction() {
  const { t } = useLang();
  return (
    <section className="relative py-20 md:py-28">
      <div className="wrap">
        <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:gap-20">
          <div>
            <p className="kicker rv text-brass-d">{t({ en: "Future investment direction", zh: "未來投資方向" })}</p>
            <h2 className="rv mt-4 max-w-[15ch] text-[38px] md:text-[54px]">{t({ en: "Where the platform", zh: "平台的" })} <span className="italic text-brass-d [[data-lang=zh]_&]:not-italic">{t({ en: "goes next.", zh: "下一步" })}</span></h2>
          </div>
          <p className="rv self-end text-[18px] text-quiet">{t(DIRECTION.intro)}</p>
        </div>
        <div className="mt-14 grid gap-px bg-ink/15 md:grid-cols-3">
          {DIRECTION.areas.map((a, i) => (
            <div key={i} className="rv bg-bone py-8 md:px-8 md:first:pl-0" style={{ transitionDelay: `${i * 90}ms` }}>
              <span className="tnum font-display text-[48px] leading-none text-brass">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-6 text-[26px]">{t(a.title)}</h3>
              <p className="mt-3 text-[17px] text-quiet">{t(a.desc)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Leadership() {
  const { t } = useLang();
  return (
    <section className="relative border-t border-ink/15 py-20 md:py-28">
      <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
        <div>
          <p className="kicker rv text-brass-d">{t({ en: "Leadership · Founder", zh: "領導團隊 · 創辦人" })}</p>
          <p className="rv mt-5 font-display text-[54px] leading-none md:text-[88px]">{FOUNDER.name}</p>
          <p className="rv mt-4 text-[18px] font-semibold text-quiet">{t(FOUNDER.role)}</p>
        </div>
        <div className="lg:pt-10">
          <p className="rv text-[20px] leading-[1.65] md:text-[22px]">{t(FOUNDER.bio)}</p>
          <div className="rv mt-8 flex flex-wrap gap-x-8 gap-y-3 text-[16px] text-quiet">
            <span><span className="font-semibold text-ink">{t({ en: "Strategic advisors", zh: "策略顧問" })}</span> · {t({ en: "Global strategy, Asia markets", zh: "全球策略、亞洲市場" })}</span>
          </div>
          <FakeLink href="/leadership" className="tlink rv mt-8 inline-block text-ink">{t({ en: "Meet the leadership", zh: "認識領導團隊" })} →</FakeLink>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const { t } = useLang();
  const { state, send } = useContact();
  const btn = useMagnet<HTMLButtonElement>();
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const org = String(f.get("org") || "").trim();
    const type = String(f.get("type") || "");
    send({
      name: f.get("name"),
      email: f.get("email"),
      message: `${type ? `Inquiry type: ${type}\n` : ""}${org ? `Organization: ${org}\n` : ""}\n${f.get("message")}`,
      company_website: f.get("company_website"),
    });
  };
  const field = "mt-2 block w-full border-0 border-b-[1.5px] border-ink/35 bg-transparent px-0 py-3 text-[17px] text-ink outline-none transition-colors placeholder:text-quiet/80 focus:border-brass-d";
  return (
    <section id="contact" className="bar-field relative bg-bone py-20 md:py-28">
      <div className="wrap grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div>
          <p className="kicker rv text-brass-d">{t({ en: "Contact", zh: "聯絡我們" })}</p>
          <h2 className="rv mt-4 max-w-[14ch] text-[38px] md:text-[54px]">{t({ en: "Start a", zh: "與我們" })} <span className="italic text-brass-d [[data-lang=zh]_&]:not-italic">{t({ en: "conversation.", zh: "開始對話" })}</span></h2>
          <p className="rv mt-5 max-w-[44ch] text-[18px] text-quiet">
            {t({ en: "For investment inquiries, partnership opportunities, or to submit a pitch deck, write to us.", zh: "如有投資諮詢、合作機會或提交商業計劃書，歡迎來信。" })} {t(FACTS.reply)}
          </p>
          <dl className="rv mt-10 grid gap-6 text-[17px]">
            <div><dt className="kicker text-quiet">{t({ en: "Headquarters", zh: "總部" })}</dt><dd className="mt-1">{t(FACTS.hq)}</dd></div>
            <div><dt className="kicker text-quiet">{t({ en: "Email", zh: "電子信箱" })}</dt><dd className="mt-1"><a href={`mailto:${FACTS.email}`} className="tlink">{FACTS.email}</a></dd></div>
            <div><dt className="kicker text-quiet">{t({ en: "Network", zh: "全球網絡" })}</dt><dd className="mt-1">{HUBS.map((h) => t(h.city)).join(" · ")}</dd></div>
          </dl>
        </div>
        <form onSubmit={onSubmit} className="rv relative bg-bone p-0 md:border md:border-ink/15 md:p-10" noValidate={false}>
          {state === "done" ? (
            <div className="flex min-h-[420px] flex-col items-start justify-center" role="status">
              <svg width="64" height="64" viewBox="0 0 64 64" fill="none" stroke="#7A5916" strokeWidth="2"><circle cx="32" cy="32" r="30" pathLength={1} className="[stroke-dasharray:1] [stroke-dashoffset:0]" /><path d="M20 33l8 8 16-18" /></svg>
              <h3 className="mt-6 text-[30px]">{t({ en: "Inquiry submitted", zh: "已提交諮詢" })}</h3>
              <p className="mt-3 max-w-[40ch] text-[17px] text-quiet">{t({ en: "Thank you. Our team will review your inquiry and respond within 48 hours.", zh: "感謝您。我們的團隊將在 48 小時內審閱並回覆您的諮詢。" })}</p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              <label className="text-[15px] font-semibold">{t({ en: "Name *", zh: "姓名 *" })}<input name="name" required autoComplete="name" className={field} placeholder={t({ en: "Full name", zh: "全名" })} /></label>
              <label className="text-[15px] font-semibold">{t({ en: "Email *", zh: "電子信箱 *" })}<input name="email" type="email" required autoComplete="email" className={field} placeholder="name@company.com" /></label>
              <label className="text-[15px] font-semibold">{t({ en: "Organization", zh: "機構" })}<input name="org" autoComplete="organization" className={field} placeholder={t({ en: "Company or fund", zh: "公司或基金" })} /></label>
              <label className="text-[15px] font-semibold">{t({ en: "Inquiry type *", zh: "諮詢類型 *" })}
                <select name="type" required defaultValue="" className={`${field} appearance-none bg-[url('data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20width=%2214%22%20height=%2214%22%3E%3Cpath%20d=%22M2%205l5%205%205-5%22%20fill=%22none%22%20stroke=%22%2317221E%22%20stroke-width=%221.6%22/%3E%3C/svg%3E')] bg-[right_4px_center] bg-no-repeat`}>
                  <option value="" disabled>{t({ en: "Select type", zh: "選擇類型" })}</option>
                  {INQUIRY_TYPES.map((x) => <option key={x.en} value={x.en}>{t(x)}</option>)}
                </select>
              </label>
              <label className="text-[15px] font-semibold md:col-span-2">{t({ en: "Message *", zh: "訊息 *" })}<textarea name="message" required rows={4} className={`${field} resize-y`} placeholder={t({ en: "Describe your inquiry, investment interest, or partnership proposal.", zh: "請描述您的諮詢、投資興趣或合作提案。" })} /></label>
              <input name="company_website" tabIndex={-1} autoComplete="off" className="absolute -left-[9999px] h-0 w-0 opacity-0" aria-hidden="true" />
              <div className="flex flex-wrap items-center gap-5 md:col-span-2">
                <button ref={btn} type="submit" className="btn btn-ink transition-transform" disabled={state === "sending"}>{state === "sending" ? t({ en: "Submitting…", zh: "提交中…" }) : t({ en: "Send inquiry", zh: "送出諮詢" })}</button>
                {state === "error" && <p className="text-[16px] font-semibold text-[#8E2A1A]" role="alert">{t({ en: "That didn't go through. Please try again or email us.", zh: "傳送失敗，請再試一次或直接寫信給我們。" })}</p>}
              </div>
            </div>
          )}
        </form>
      </div>
    </section>
  );
}

export function Home() {
  useReveal();
  return (
    <Layout>
      <Hero />
      <div className="relative">
        <Plumb />
        <Platform />
        <Portfolio />
        <Philosophy />
        <Direction />
        <Leadership />
        <Contact />
      </div>
    </Layout>
  );
}
