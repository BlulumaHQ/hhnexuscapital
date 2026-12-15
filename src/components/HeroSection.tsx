import { useMemo, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { HeroStage, type HeroSlide } from "@/components/hero-stage";
import skyline from "@/assets/vancouver-skyline-blue-hour.webp";
import framing from "@/assets/picture-framing-studio-workbench.webp";
import city from "@/assets/vancouver-downtown-glass-towers.webp";

// Hero工廠 H01 Flow Field. Header is fixed (80px / 96px), so the stage sits below it.
// Stage (header excluded): desktop min(80svh, 750); laptop also <= 100svh - header - 64 so the next section peeks; tablet min(70svh, 640); phone max(440, min(560, 100svh - header - 120)).
const HERO_H =
  "h-[max(440px,min(560px,calc(100svh-200px)))] md:h-[min(70svh,640px)] lg:h-[max(460px,min(80svh,750px,calc(100svh-160px)))]";

type Cta = { to: string; label: string };

function Copy({
  eyebrow, title, body, primary, secondary, main = false,
}: { eyebrow: string; title: ReactNode; body: string; primary: Cta; secondary: Cta; main?: boolean }) {
  const H = main ? "h1" : "h2";
  return (
    <div className="section-container flex h-full flex-col justify-center pb-16 pt-6">
      <div className="max-w-[640px]">
        <div data-hero-in className="gold-line mb-4 md:mb-6" />
        <p data-hero-in className="label-uppercase mb-3 md:mb-5">{eyebrow}</p>
        <H
          data-hero-title
          className="font-display text-[clamp(34px,5.6vw,76px)] font-semibold leading-[1.06] tracking-tight text-primary-foreground [@media(max-height:760px)]:text-[clamp(32px,4.6vw,58px)]"
        >
          {title}
        </H>
        <p data-hero-in className="mt-4 max-w-[500px] font-body text-base leading-relaxed text-primary-foreground/85 md:mt-6 md:text-lg [@media(max-height:700px)]:hidden">
          {body}
        </p>
        <div data-hero-in className="mt-6 flex flex-col gap-3 sm:flex-row sm:gap-4 md:mt-9">
          <Link
            to={primary.to}
            className="inline-flex items-center justify-center bg-secondary px-8 py-3 md:py-3.5 text-sm font-medium tracking-wide text-secondary-foreground transition-colors hover:bg-secondary/90"
          >
            {primary.label}
          </Link>
          <Link
            to={secondary.to}
            className="inline-flex items-center justify-center border border-primary-foreground/40 px-8 py-3 md:py-3.5 text-sm font-medium tracking-wide text-primary-foreground/90 transition-colors hover:border-secondary hover:text-secondary"
          >
            {secondary.label}
          </Link>
        </div>
      </div>
    </div>
  );
}

const Gold = ({ children }: { children: ReactNode }) => <span className="text-secondary">{children}</span>;

const HeroSection = () => {
  const { lang, t } = useLanguage();
  const en = lang === "en";

  const slides = useMemo<HeroSlide[]>(
    () => [
      {
        kind: "designed", canvas: "flow", reveal: "fade", textFx: "chars",
        content: (
          <Copy
            main
            eyebrow={t("HH Nexus Capital · Family Office & Cultural Capital Platform", "衡寰資本 · 家族辦公室與文化資本平台")}
            title={en ? <>Connecting Capital, Culture, and <Gold>Long-Term Value</Gold></> : <>連結資本、文化<br />與<Gold>長期價值</Gold></>}
            body={t(
              "A family office platform that invests in craftsmanship, creative industries and community, built to last for generations.",
              "以家族辦公室的長遠視角，投資工藝、創意產業與社區，為世代傳承而建。",
            )}
            primary={{ to: "/portfolio", label: t("Explore Portfolio", "探索投資組合") }}
            secondary={{ to: "/investment", label: t("Capital Philosophy", "資本理念") }}
          />
        ),
      },
      {
        kind: "photo", src: skyline, alt: t("Downtown Vancouver skyline at dusk", "黃昏時分的溫哥華市中心天際線"), reveal: "shutters", textFx: "blur",
        content: (
          <Copy
            eyebrow={t("01 · Global Network", "01 · 全球網絡")}
            title={en ? <>Rooted in Vancouver. <Gold>Connected worldwide.</Gold></> : <>立足溫哥華，<br /><Gold>連結全球</Gold></>}
            body={t(
              "From our Vancouver base, we link families, founders and cultural institutions across borders.",
              "以溫哥華為基地，連結跨國家族、創辦人與文化機構。",
            )}
            primary={{ to: "/about", label: t("About Us", "關於我們") }}
            secondary={{ to: "/contact", label: t("Contact Us", "聯絡我們") }}
          />
        ),
      },
      {
        kind: "photo", src: framing, alt: t("Framer checking a gilded frame corner on the workshop bench", "裝裱師在工作台上檢查金色畫框的接角"), reveal: "circle", textFx: "lines",
        content: (
          <Copy
            eyebrow={t("02 · Craftsmanship & Heritage", "02 · 工藝與傳承")}
            title={en ? <>Capital that <Gold>respects craft.</Gold></> : <>以資本，<br /><Gold>守護工藝</Gold></>}
            body={t(
              "Our operating companies carry decades of hands-on expertise. We back them for the long run, not the quick exit.",
              "旗下營運企業擁有數十年的實作經驗。我們長期陪伴，不求短線退場。",
            )}
            primary={{ to: "/portfolio", label: t("View Portfolio", "查看投資組合") }}
            secondary={{ to: "/leadership", label: t("Leadership", "領導團隊") }}
          />
        ),
      },
      {
        kind: "photo", src: city, alt: t("Glass towers in downtown Vancouver", "溫哥華市中心的玻璃大樓"), reveal: "diagonal", textFx: "words",
        content: (
          <Copy
            eyebrow={t("03 · Insights", "03 · 洞察觀點")}
            title={en ? <>Long-term thinking, <Gold>shared openly.</Gold></> : <>長期視角，<br /><Gold>公開分享</Gold></>}
            body={t(
              "Our views on family capital, culture and the businesses worth holding for decades.",
              "關於家族資本、文化，以及值得長期持有的事業，我們的觀點。",
            )}
            primary={{ to: "/insights", label: t("Read Insights", "閱讀洞察") }}
            secondary={{ to: "/contact", label: t("Start a Conversation", "與我們聯絡") }}
          />
        ),
      },
    ],
    [lang], // eslint-disable-line react-hooks/exhaustive-deps
  );

  return (
    <div className="bg-primary pt-20 md:pt-24">
      <HeroStage
        slides={slides}
        className={`bg-primary ${HERO_H}`}
        overlay="linear-gradient(90deg, rgba(14,41,71,.88) 0%, rgba(14,41,71,.62) 50%, rgba(14,41,71,.45) 100%)"
        designedBg="radial-gradient(120% 90% at 78% 40%, #173a63 0%, #0e2947 55%, #0a1f37 100%)"
        canvasColor="#C6A85B"
        accent="#C6A85B"
      />
    </div>
  );
};

export default HeroSection;
