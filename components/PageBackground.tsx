import Image from "next/image";
import SakuraPetals from "./SakuraPetals";

export type PageBackgroundVariant = "fuji" | "maroon" | "washi";

type PageBackgroundProps = {
  variant?: PageBackgroundVariant;
  petals?: boolean;
};

type BackgroundConfig = {
  src: string | null;
  position: string;
  base: string;
  horizontal: string;
  vertical: string;
  tone: "night" | "maroon" | "paper";
};

const VARIANTS: Record<PageBackgroundVariant, BackgroundConfig> = {
  fuji: {
    src: "/images/sakura.png",
    position: "object-[center_38%]",
    base: "bg-[#170f19]/45",
    horizontal:
      "bg-gradient-to-r from-[#170f19]/90 via-[#210f1f]/55 to-[#170f19]/35",
    vertical:
      "bg-gradient-to-t from-[#170f19]/85 via-[#170f19]/15 to-[#170f19]/45",
    tone: "night",
  },
  maroon: {
    src: null,
    position: "",
    base: "bg-[#170d16]/55",
    horizontal:
      "bg-gradient-to-r from-[#170d16]/92 via-[#24111e]/70 to-[#3a1a29]/55",
    vertical:
      "bg-gradient-to-t from-[#120a12]/95 via-[#24111e]/45 to-[#3a1a29]/45",
    tone: "maroon",
  },
  washi: {
    src: null,
    position: "",
    base: "",
    horizontal: "",
    vertical: "",
    tone: "paper",
  },
};

function BackgroundDecor({ tone }: { tone: BackgroundConfig["tone"] }) {
  if (tone === "maroon") {
    return (
      <>
        <div className="absolute -right-20 -top-24 h-[30rem] w-[30rem] rounded-full bg-[#b04350]/25 blur-[130px]" />
        <div className="absolute left-1/4 top-1/3 h-96 w-96 rounded-full bg-[#ff7fb0]/15 blur-[130px]" />
        <div className="absolute inset-0 opacity-25 seigaiha" />
      </>
    );
  }

  if (tone === "paper") {
    return (
      <>
        <div className="absolute -left-28 top-10 h-96 w-96 rounded-full bg-[#f4d9c4]/45 blur-[120px]" />
        <div className="absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-[#eec9d4]/40 blur-[120px]" />
        <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#c84a5b]/60 via-[#e0a0a8]/40 to-transparent" />
      </>
    );
  }

  return (
    <>
      <div className="absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-pink-400/20 blur-[120px]" />
      <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-rose-500/15 blur-[120px]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(12,6,14,0.55)_100%)]" />
    </>
  );
}

export default function PageBackground({
  variant = "washi",
  petals = true,
}: PageBackgroundProps) {
  const background = VARIANTS[variant];

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {background.src ? (
        <Image
          src={background.src}
          alt=""
          fill
          preload
          sizes="100vw"
          className={`object-cover object-center ${background.position}`}
        />
      ) : null}

      {background.base ? (
        <div className={`absolute inset-0 ${background.base}`} />
      ) : null}
      {background.horizontal ? (
        <div className={`absolute inset-0 ${background.horizontal}`} />
      ) : null}
      {background.vertical ? (
        <div className={`absolute inset-0 ${background.vertical}`} />
      ) : null}

      {background.tone === "paper" ? (
        <div className="absolute inset-0 washi-paper" />
      ) : null}

      <BackgroundDecor tone={background.tone} />
      {petals ? <SakuraPetals dense={background.tone === "night"} /> : null}
    </div>
  );
}
