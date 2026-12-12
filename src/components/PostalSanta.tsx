"use client";

import type { CartaRegistro } from "@/lib/types";

interface PostalSantaProps {
  cartaActiva: CartaRegistro | null;
  enviando: boolean;
  musicaSonando: boolean;
  musicaSilenciada: boolean;
  onAlternarMusica: () => void;
  onAlternarSilencio: () => void;
}

export function PostalSanta({
  cartaActiva,
  enviando,
  musicaSonando,
  musicaSilenciada,
  onAlternarMusica,
  onAlternarSilencio,
}: PostalSantaProps) {
  if (enviando) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex min-h-[380px] flex-col items-center justify-center rounded-2xl border border-[#C8D8F0] bg-[#FAFDFE]/95 px-6 py-12 text-center shadow-sm"
      >
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#B2242C]/12 text-[#B2242C]">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="h-8 w-8 animate-bounce"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 8.25 10.89 13.5a2 2 0 0 0 2.22 0L21 8.25M4.5 19.5h15a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5h-15A1.5 1.5 0 0 0 3 6v12a1.5 1.5 0 0 0 1.5 1.5Z"
            />
          </svg>
        </div>
        <p className="font-serif text-xl font-semibold text-[#16294B]">
          Los elfos están entregando tu carta...
        </p>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#42577D]">
          Nuestro correo expreso sobrevuela las auroras boreales rumbo al taller
          de Santa en el Polo Norte.
        </p>
      </div>
    );
  }

  if (!cartaActiva) {
    return (
      <div className="flex min-h-[380px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#A8BFE2] bg-[#FAFDFE]/85 px-6 py-12 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#174E3B]/12 text-[#174E3B]">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            className="h-7 w-7"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 3v18m0-18-3.5 3.5M12 3l3.5 3.5M5.2 7.5 18.8 16.5m-13.6 0L18.8 7.5"
            />
          </svg>
        </div>
        <h3 className="font-serif text-xl font-semibold text-[#16294B]">
          Tu postal de Santa aparecerá aquí
        </h3>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#42577D]">
          Escribe tu carta en el panel izquierdo y envíala al Polo Norte para
          recibir una respuesta sellada acompañada de música navideña.
        </p>
      </div>
    );
  }

  const { nombre, ciudad, respuesta } = cartaActiva;

  return (
    <article className="airmail-border rounded-2xl p-[6px] shadow-md shadow-[#132952]/15">
      <div className="rounded-[12px] bg-[#FFFDF9] p-5 sm:p-7">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-[#DCE6F5] pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B2242C]">
              Correo Oficial del Polo Norte
            </p>
            <p className="mt-1 text-sm text-[#42577D]">
              Para:{" "}
              <span className="font-semibold text-[#16294B]">{nombre}</span>{" "}
              <span className="text-[#5E7399]">• {ciudad}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Control de música navideña */}
            <div className="inline-flex items-center overflow-hidden rounded-xl border border-[#C3D5EE] bg-[#F2F7FE]">
              <button
                type="button"
                onClick={onAlternarMusica}
                className="inline-flex cursor-pointer items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#1A396B] transition hover:bg-[#E4EEFC]"
                title={
                  musicaSonando
                    ? "Pausar villancico de Santa"
                    : "Escuchar villancico de Santa"
                }
              >
                <span
                  aria-hidden="true"
                  className={musicaSonando ? "animate-pulse text-[#174E3B]" : "text-[#28518A]"}
                >
                  ♪
                </span>
                <span>{musicaSonando ? "Pausar música" : "Villancico"}</span>
              </button>
              <button
                type="button"
                onClick={onAlternarSilencio}
                aria-label={
                  musicaSilenciada
                    ? "Activar sonido navideño"
                    : "Silenciar música navideña"
                }
                title={
                  musicaSilenciada
                    ? "Activar sonido navideño"
                    : "Silenciar música navideña"
                }
                className="cursor-pointer border-l border-[#C3D5EE] px-2.5 py-2 text-xs font-semibold text-[#42577D] transition hover:bg-[#E4EEFC] hover:text-[#16294B]"
              >
                {musicaSilenciada ? "🔇" : "🔊"}
              </button>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-[#E5A93B]/55 bg-[#FFF7E2] px-3 py-2 text-right">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#B2242C] text-xs font-bold text-white">
                NP
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8F1A21]">
                  {respuesta.sello}
                </p>
                <p className="text-[11px] text-[#6B5434]">{respuesta.fecha}</p>
              </div>
            </div>
          </div>
        </header>

        <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-[#1E2E4A] sm:text-base">
          <p className="font-serif text-lg font-semibold text-[#174E3B]">
            {respuesta.saludo}
          </p>
          <p>{respuesta.cuerpo}</p>
          <div className="pt-1">
            <p>{respuesta.despedida}</p>
            <p className="mt-1 font-serif text-xl font-bold text-[#B2242C]">
              Santa Claus
            </p>
          </div>
          <p className="rounded-xl border border-[#DCE6F5] bg-[#F3F8FE] px-4 py-3 text-sm italic text-[#384E73]">
            {respuesta.posdata}
          </p>
        </div>
      </div>
    </article>
  );
}
