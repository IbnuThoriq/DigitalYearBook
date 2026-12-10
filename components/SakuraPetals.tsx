import type { CSSProperties } from "react";

type SakuraPetalsProps = {
  dense?: boolean;
};

const PETALS = [
  { left: "4%", delay: "0s", duration: "13s", size: 11, drift: "90px", opacity: 0.85 },
  { left: "12%", delay: "3.5s", duration: "17s", size: 8, drift: "-70px", opacity: 0.6 },
  { left: "20%", delay: "7s", duration: "15s", size: 13, drift: "120px", opacity: 0.75 },
  { left: "28%", delay: "1.8s", duration: "19s", size: 7, drift: "-110px", opacity: 0.5 },
  { left: "35%", delay: "9.5s", duration: "14s", size: 10, drift: "60px", opacity: 0.8 },
  { left: "43%", delay: "5.2s", duration: "18s", size: 9, drift: "-90px", opacity: 0.55 },
  { left: "51%", delay: "11s", duration: "16s", size: 12, drift: "100px", opacity: 0.7 },
  { left: "59%", delay: "2.4s", duration: "20s", size: 7, drift: "-60px", opacity: 0.5 },
  { left: "67%", delay: "8.1s", duration: "15s", size: 11, drift: "130px", opacity: 0.8 },
  { left: "74%", delay: "4.6s", duration: "17s", size: 8, drift: "-100px", opacity: 0.6 },
  { left: "82%", delay: "12.5s", duration: "14s", size: 13, drift: "70px", opacity: 0.75 },
  { left: "89%", delay: "6.3s", duration: "19s", size: 9, drift: "-120px", opacity: 0.55 },
  { left: "96%", delay: "10.2s", duration: "16s", size: 10, drift: "80px", opacity: 0.7 },
];

export default function SakuraPetals({ dense = false }: SakuraPetalsProps) {
  const petals = dense ? PETALS : PETALS.filter((_, index) => index % 2 === 0);

  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      {petals.map((petal, index) => (
        <span
          key={index}
          className="animate-petal absolute -top-10 block rounded-[60%_40%_65%_35%] bg-gradient-to-br from-[#ffd7e6] via-[#f7a8c4] to-[#e879a5] shadow-[0_0_8px_rgba(247,168,196,0.45)]"
          style={
            {
              left: petal.left,
              width: petal.size,
              height: petal.size * 0.78,
              opacity: petal.opacity,
              animationDelay: petal.delay,
              animationDuration: petal.duration,
              "--drift": petal.drift,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
