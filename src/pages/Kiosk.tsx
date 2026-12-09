import { useEffect, useState } from "react";
import GlitchText from "@/components/GlitchText";
import CountUp from "@/components/CountUp";
import Particles from "@/components/Particles";

const panels = [
  { title: "TANQUE 1", value: 87.5, unit: "%", color: "#ff9900" },
  { title: "TANQUE 2", value: 62.1, unit: "%", color: "#66ff66" },
  { title: "TANQUE 3", value: 44.8, unit: "%", color: "#00ccff" },
  { title: "TANQUE 4", value: 91.2, unit: "%", color: "#ff66ff" },
];

export default function Kiosk() {
  const [idx, setIdx] = useState(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % panels.length), 8000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const t = setInterval(() => {
      setOffset({ x: (Math.random() - 0.5) * 16, y: (Math.random() - 0.5) * 16 });
    }, 4000);
    return () => clearInterval(t);
  }, []);

  const p = panels[idx];

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-black text-white font-mono">
      <Particles
        particleCount={120}
        particleColors={[p.color, "#ffffff"]}
        speed={0.05}
        particleBaseSize={60}
        className="absolute inset-0"
      />
      <div className="relative z-10 flex h-full w-full flex-col items-center justify-center"
        style={{ transform: `translate(${offset.x}px, ${offset.y}px)` }}
      >
        <GlitchText
          children={p.title}
          color={p.color}
          fontSize="clamp(3rem, 8vw, 7rem)"
          fontWeight={900}
          mode="rgb"
          speed={0.3}
        />
        <div className="mt-6 text-[clamp(6rem,18vw,14rem)] font-black leading-none" style={{ color: p.color }}>
          <CountUp to={p.value} duration={1.2} separator="," decimals={1} />
          <span className="ml-4 text-[0.35em] align-top">{p.unit}</span>
        </div>
        <div className="mt-10 text-lg tracking-[0.4em] text-neutral-400 uppercase">
          HUSSMANN BULKTANK · MONITOR {idx + 1}/{panels.length}
        </div>
        <img
          src="/alm.svg"
          alt="Alarma"
          className="absolute bottom-6 right-6 w-10 h-10 opacity-40 animate-pulse"
          style={{ animationDuration: "3s" }}
        />
      </div>
    </div>
  );
}