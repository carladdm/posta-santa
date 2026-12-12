import Image from "next/image";
import { CorrespondenciaApp } from "@/components/CorrespondenciaApp";

const COPOS_NIEVE = [
  { left: "6%", size: "6px", duration: "13s", delay: "0s" },
  { left: "14%", size: "4px", duration: "17s", delay: "2s" },
  { left: "23%", size: "7px", duration: "15s", delay: "4s" },
  { left: "34%", size: "5px", duration: "19s", delay: "1s" },
  { left: "45%", size: "6px", duration: "14s", delay: "6s" },
  { left: "56%", size: "4px", duration: "18s", delay: "3s" },
  { left: "67%", size: "7px", duration: "16s", delay: "5s" },
  { left: "78%", size: "5px", duration: "12s", delay: "2.5s" },
  { left: "87%", size: "6px", duration: "17s", delay: "7s" },
  { left: "94%", size: "4px", duration: "14s", delay: "1.5s" },
];

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#132952]">
      {/* Fondo acuarelado del Polo Norte */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-85"
          style={{ backgroundImage: "url('/images/polo-norte-aurora.jpg')" }}
        />
        {/* Velo acuarelado: cielo índigo, aurora menta y bruma de nieve */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#132952]/75 via-[#224682]/45 to-[#E6EFFB]/90" />
        <div className="aurora-glow absolute -top-28 left-1/4 h-80 w-2/3 rounded-full bg-[radial-gradient(ellipse_at_center,_rgba(110,212,177,0.32),_rgba(168,232,206,0.12)_55%,_transparent_75%)] blur-2xl" />
        <div className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-[#E9F1FC]/95 via-[#E9F1FC]/60 to-transparent" />

        {/* Copos de nieve suaves */}
        {COPOS_NIEVE.map((copo, idx) => (
          <span
            key={idx}
            className="snowflake"
            style={{
              left: copo.left,
              width: copo.size,
              height: copo.size,
              animationDuration: copo.duration,
              animationDelay: copo.delay,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 flex min-h-screen flex-col">
        <header className="border-b border-[#F6D27A]/35 bg-gradient-to-r from-[#8F1A21]/95 via-[#B2242C]/92 to-[#8F1A21]/95 text-[#FFFDF9] shadow-lg shadow-[#5A0E13]/20 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
            <div className="flex items-center gap-3 sm:gap-4">
              <Image
                src="/images/reno-acuarela.png"
                alt="Reno navideño acuarelado"
                width={525}
                height={846}
                priority
                className="h-20 w-auto shrink-0 object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.28)] sm:h-24"
              />
              <div>
                <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#FBE094]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#8CE6C6]" />
                  Oficina Postal del Polo Norte
                </p>
                <h1 className="mt-1 font-serif text-3xl font-bold tracking-tight text-white drop-shadow-xs sm:text-4xl">
                  La Correspondencia de Santa
                </h1>
              </div>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#FCEEEB]">
              Envía tu carta navideña bajo la aurora boreal y recibe al instante
              una postal festiva con música desde el taller de Santa Claus.
            </p>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <CorrespondenciaApp />
        </main>

        <footer className="mx-auto max-w-6xl px-4 pb-8 text-center text-xs font-medium text-[#2A426E] sm:px-6 lg:px-8">
          Servicio Postal del Polo Norte • Ruta de Nochebuena bajo la Aurora Boreal
        </footer>
      </div>
    </div>
  );
}
