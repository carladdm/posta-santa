import Image from "next/image";
import { CorrespondenciaApp } from "@/components/CorrespondenciaApp";

const COPOS_NIEVE = [
  { left: "3%", size: "8px", duration: "10s", delay: "-2s" },
  { left: "7%", size: "11px", duration: "13s", delay: "-7s" },
  { left: "11%", size: "6px", duration: "9s", delay: "-4s" },
  { left: "15%", size: "10px", duration: "14s", delay: "-10s" },
  { left: "19%", size: "7px", duration: "11s", delay: "-1s" },
  { left: "24%", size: "12px", duration: "15s", delay: "-8s" },
  { left: "28%", size: "8px", duration: "12s", delay: "-5s" },
  { left: "33%", size: "6px", duration: "9.5s", delay: "-3s" },
  { left: "37%", size: "11px", duration: "13.5s", delay: "-11s" },
  { left: "42%", size: "9px", duration: "10.5s", delay: "-6s" },
  { left: "46%", size: "7px", duration: "12.5s", delay: "-2.5s" },
  { left: "51%", size: "12px", duration: "14.5s", delay: "-9s" },
  { left: "55%", size: "8px", duration: "10s", delay: "-4.5s" },
  { left: "60%", size: "6px", duration: "9s", delay: "-1.5s" },
  { left: "64%", size: "10px", duration: "13s", delay: "-7.5s" },
  { left: "69%", size: "9px", duration: "11.5s", delay: "-3.5s" },
  { left: "73%", size: "13px", duration: "15.5s", delay: "-12s" },
  { left: "78%", size: "7px", duration: "10s", delay: "-5.5s" },
  { left: "82%", size: "10px", duration: "12s", delay: "-8.5s" },
  { left: "86%", size: "8px", duration: "9.5s", delay: "-2s" },
  { left: "90%", size: "11px", duration: "14s", delay: "-6.5s" },
  { left: "94%", size: "7px", duration: "11s", delay: "-9.5s" },
  { left: "97%", size: "9px", duration: "13s", delay: "-4s" },
];

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0c2620]">
      {/* Fondo acuarelado del Polo Norte con tonos navideños intensos */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-90 saturate-125"
          style={{ backgroundImage: "url('/images/polo-norte-aurora.jpg')" }}
        />
        {/* Velo acuarelado: cielo abeto nocturno, brillo dorado y bruma cálida de nieve */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0b2a22]/70 via-[#0b5d3b]/32 to-[#fffaf2]/92" />
        <div className="aurora-glow absolute -top-28 left-1/4 h-80 w-2/3 rounded-full bg-[radial-gradient(ellipse_at_center,_rgba(11,93,59,0.42),_rgba(224,161,6,0.18)_55%,_transparent_75%)] blur-2xl" />
        <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#fffaf2]/95 via-[#fffaf2]/65 to-transparent" />
      </div>

      {/* Capa de nieve en primer plano (sin bloquear clics) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-20 overflow-hidden"
      >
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
        <header className="border-b border-[#e0a106]/55 bg-gradient-to-r from-[#7a0c2e]/96 via-[#b80f1e]/95 to-[#7a0c2e]/96 text-[#fffaf2] shadow-lg shadow-[#7a0c2e]/25 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
            <div className="flex items-center gap-3 sm:gap-4">
              <Image
                src="/images/reno-acuarela.png"
                alt="Reno navideño acuarelado"
                width={525}
                height={846}
                priority
                className="h-20 w-auto shrink-0 object-contain drop-shadow-[0_4px_12px_rgba(27,20,18,0.35)] sm:h-24"
              />
              <div>
                <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#ffd670]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#e0a106] shadow-[0_0_8px_#e0a106]" />
                  Oficina Postal del Polo Norte
                </p>
                <h1 className="mt-1 font-serif text-3xl font-bold tracking-tight text-white drop-shadow-xs sm:text-4xl">
                  La Correspondencia de Santa
                </h1>
              </div>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#fff0e6]">
              Envía tu carta navideña bajo la aurora boreal y recibe al instante
              una postal festiva con música desde el taller de Santa Claus.
            </p>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <CorrespondenciaApp />
        </main>

        <footer className="mx-auto max-w-6xl px-4 pb-8 text-center text-xs font-medium text-[#5c463e] sm:px-6 lg:px-8">
          ©2026 Servicio Postal del Polo Norte by Carla Di Monno • Ruta de Nochebuena bajo la Aurora Boreal
        </footer>
      </div>
    </div>
  );
}
