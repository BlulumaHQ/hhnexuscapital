import { Link } from "@tanstack/react-router";
import { Balance } from "@/components/balance";
import { useLang } from "@/lib/i18n";
import { FACTS } from "@/lib/facts";

// 404: the scale has tipped and won't settle: one pan is empty, because this page isn't here.
export function NotFound() {
  const { t } = useLang();
  return (
    <section className="relative overflow-hidden bg-bone" data-balance-host>
      <div className="wrap relative pb-6 pt-14 md:pt-20">
        <p className="kicker text-brass-d">{t({ en: "Error 404", zh: "錯誤 404" })}</p>
        <h1 className="mt-4 max-w-[16ch] text-[40px] md:text-[64px]">{t({ en: "This page", zh: "這一頁" })} <span className="italic text-brass-d [[data-lang=zh]_&]:not-italic">{t({ en: "doesn't weigh in.", zh: "不在秤上" })}</span></h1>
        <p className="mt-5 max-w-[46ch] text-[18px] text-quiet">
          {t({ en: "The page you were looking for isn't here. Start again from the homepage, or write to us at", zh: "您要找的頁面不存在。請回到首頁，或來信" })} <a href={`mailto:${FACTS.email}`} className="tlink">{FACTS.email}</a>.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/" className="btn btn-ink">{t({ en: "Back to the homepage", zh: "回到首頁" })}</Link>
        </div>
      </div>
      <div className="relative h-[220px] md:h-[320px]">
        <Balance mode="tipped" label={{ left: "", right: "404" }} />
      </div>
    </section>
  );
}
