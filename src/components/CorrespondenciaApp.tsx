"use client";

import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
import {
  playSantaCarol,
  setSantaMusicMuted,
  stopSantaCarol,
  unlockSantaAudio,
} from "@/lib/musicaNavidad";
import {
  MAX_CARTA_LENGTH,
  MAX_CIUDAD_LENGTH,
  MAX_NOMBRE_LENGTH,
  type CartaRegistro,
} from "@/lib/types";
import { PostalSanta } from "./PostalSanta";

const SUGERENCIAS_RAPIDAS = [
  "Deseo mucha salud, unión y alegría para toda mi familia esta Navidad.",
  "Este año me esforcé mucho y me encantaría recibir un buen libro de aventuras.",
  "Gracias por la magia de estas fiestas; quiero compartir una sorpresa con quienes quiero.",
  "Que Rodolfo guíe tu trineo con luz y traiga paz a todos los hogares.",
];

type PestanaBuzon = "postal" | "recientes";

export function CorrespondenciaApp() {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");
  const [pestana, setPestana] = useState<PestanaBuzon>("postal");
  const [enviando, setEnviando] = useState(false);
  const [cargandoRecientes, setCargandoRecientes] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cartaActiva, setCartaActiva] = useState<CartaRegistro | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<CartaRegistro[]>([]);
  const [musicaSonando, setMusicaSonando] = useState(false);
  const [musicaSilenciada, setMusicaSilenciada] = useState(false);
  const [santaOculto, setSantaOculto] = useState(false);

  useEffect(() => {
    let activo = true;

    async function cargarCartas() {
      try {
        const res = await fetch("/api/carta", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { cartas?: CartaRegistro[] };
        if (activo && Array.isArray(data.cartas)) {
          setCartasRecientes(data.cartas);
        }
      } catch {
        // Silencioso en carga inicial para no bloquear el formulario
      } finally {
        if (activo) {
          setCargandoRecientes(false);
        }
      }
    }

    void cargarCartas();

    return () => {
      activo = false;
      stopSantaCarol();
    };
  }, []);

  function aplicarSugerencia(texto: string) {
    setError(null);
    setCarta((actual) => {
      const limpio = actual.trim();
      if (!limpio) {
        return texto.slice(0, MAX_CARTA_LENGTH);
      }
      if (limpio.includes(texto)) {
        return actual;
      }
      const combinado = `${limpio} ${texto}`;
      return combinado.slice(0, MAX_CARTA_LENGTH);
    });
  }

  function alternarMusica() {
    unlockSantaAudio();
    if (musicaSonando) {
      stopSantaCarol();
    } else {
      playSantaCarol(setMusicaSonando);
    }
  }

  function alternarSilencio() {
    const siguiente = !musicaSilenciada;
    setMusicaSilenciada(siguiente);
    setSantaMusicMuted(siguiente);
  }

  async function manejarEnvio(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const nombreLimpio = nombre.trim();
    const ciudadLimpia = ciudad.trim();
    const cartaLimpia = carta.trim();

    if (!nombreLimpio || !ciudadLimpia || !cartaLimpia) {
      setError(
        "Por favor completa tu nombre, tu ciudad y tu carta antes de enviarla al Polo Norte."
      );
      return;
    }

    if (cartaLimpia.length > MAX_CARTA_LENGTH) {
      setError(
        `Tu carta supera el límite de ${MAX_CARTA_LENGTH} caracteres.`
      );
      return;
    }

    // Desbloquear Web Audio dentro del gesto del usuario para poder sonar al recibir la postal
    unlockSantaAudio();
    setEnviando(true);
    setPestana("postal");

    try {
      const response = await fetch("/api/carta", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nombre: nombreLimpio,
          ciudad: ciudadLimpia,
          carta: cartaLimpia,
        }),
      });

      const data = (await response.json()) as {
        carta?: CartaRegistro;
        error?: string;
      };

      if (!response.ok || !data.carta) {
        setError(
          data.error ??
            "No pudimos entregar tu carta en este momento. Inténtalo de nuevo."
        );
        return;
      }

      setCartaActiva(data.carta);
      setSantaOculto(false);
      setCartasRecientes((prev) => [
        data.carta!,
        ...prev.filter((item) => item.id !== data.carta!.id),
      ]);
      setCarta("");

      // Reproducir música navideña cuando Santa responde
      playSantaCarol(setMusicaSonando);
    } catch {
      setError(
        "Ocurrió un problema de conexión con el Polo Norte. Inténtalo de nuevo."
      );
    } finally {
      setEnviando(false);
    }
  }

  const caracteresUsados = carta.length;
  const cercaDelLimite = caracteresUsados >= 450;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
      {/* Panel izquierdo: Formulario de carta */}
      <section
        aria-labelledby="titulo-formulario"
        className="lg:col-span-5 rounded-3xl border border-[#C8D8F0] bg-[#FAFDFE]/92 p-5 shadow-lg shadow-[#132952]/12 backdrop-blur-md sm:p-7"
      >
        <div className="mb-5 border-b border-[#DCE6F5] pb-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B2242C]/12 px-3 py-1 text-xs font-semibold text-[#B2242C]">
            Estafeta Exprés
          </span>
          <h2
            id="titulo-formulario"
            className="mt-2 font-serif text-2xl font-bold text-[#16294B]"
          >
            Escribe tu carta
          </h2>
          <p className="mt-1 text-sm text-[#42577D]">
            Cuéntale a Santa tus deseos y buenos propósitos de este año.
          </p>
        </div>

        <form onSubmit={manejarEnvio} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="campo-nombre"
              className="mb-1.5 block text-sm font-semibold text-[#1E3257]"
            >
              Tu nombre
            </label>
            <input
              id="campo-nombre"
              name="nombre"
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              maxLength={MAX_NOMBRE_LENGTH}
              required
              placeholder="Ej. Sofía Morales"
              className="w-full rounded-xl border border-[#BDD0EB] bg-white px-4 py-2.5 text-base text-[#16294B] placeholder:text-[#7D92B5] focus:border-[#28518A] focus:outline-none focus:ring-2 focus:ring-[#28518A]/20"
            />
          </div>

          <div>
            <label
              htmlFor="campo-ciudad"
              className="mb-1.5 block text-sm font-semibold text-[#1E3257]"
            >
              Tu ciudad
            </label>
            <input
              id="campo-ciudad"
              name="ciudad"
              type="text"
              value={ciudad}
              onChange={(e) => setCiudad(e.target.value)}
              maxLength={MAX_CIUDAD_LENGTH}
              required
              placeholder="Ej. Bogotá, Madrid, Ciudad de México..."
              className="w-full rounded-xl border border-[#BDD0EB] bg-white px-4 py-2.5 text-base text-[#16294B] placeholder:text-[#7D92B5] focus:border-[#28518A] focus:outline-none focus:ring-2 focus:ring-[#28518A]/20"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="campo-carta"
                className="text-sm font-semibold text-[#1E3257]"
              >
                Tu carta para Santa
              </label>
              <span
                className={`text-xs font-medium ${
                  cercaDelLimite ? "text-[#B2242C]" : "text-[#51688F]"
                }`}
              >
                {caracteresUsados} / {MAX_CARTA_LENGTH}
              </span>
            </div>
            <textarea
              id="campo-carta"
              name="carta"
              rows={5}
              value={carta}
              onChange={(e) => setCarta(e.target.value)}
              maxLength={MAX_CARTA_LENGTH}
              required
              placeholder="Querido Santa, este año quiero pedirte..."
              className="w-full resize-y rounded-xl border border-[#BDD0EB] bg-white px-4 py-3 text-base leading-relaxed text-[#16294B] placeholder:text-[#7D92B5] focus:border-[#28518A] focus:outline-none focus:ring-2 focus:ring-[#28518A]/20"
            />
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#51688F]">
              Sugerencias rápidas
            </p>
            <div className="flex flex-wrap gap-2">
              {SUGERENCIAS_RAPIDAS.map((sugerencia) => (
                <button
                  key={sugerencia}
                  type="button"
                  onClick={() => aplicarSugerencia(sugerencia)}
                  className="cursor-pointer rounded-full border border-[#C6D7EE] bg-[#F2F7FE] px-3 py-1.5 text-left text-xs font-medium text-[#223B66] transition hover:border-[#6ED4B1] hover:bg-[#E7F7F1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#28518A]"
                >
                  + {sugerencia}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-[#B2242C]/30 bg-[#B2242C]/8 px-4 py-3 text-sm font-medium text-[#8F1A21]"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={enviando}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#B2242C] px-5 py-3.5 text-base font-semibold text-white shadow-sm transition hover:bg-[#8F1A21] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B2242C] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-65"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5"
              />
            </svg>
            {enviando ? "Enviando al Polo Norte..." : "Enviar carta al Polo Norte"}
          </button>
        </form>
      </section>

      {/* Panel derecho: Buzón postal navideño */}
      <section
        aria-labelledby="titulo-buzon"
        className="lg:col-span-7 rounded-3xl border border-[#C3D5EE] bg-[#EDF4FD]/90 p-5 shadow-lg shadow-[#132952]/12 backdrop-blur-md sm:p-7"
      >
        <div className="mb-5 flex flex-col gap-3 border-b border-[#CFE0F5] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2
              id="titulo-buzon"
              className="font-serif text-2xl font-bold text-[#16294B]"
            >
              Buzón Postal Navideño
            </h2>
            <p className="text-sm text-[#42577D]">
              Respuestas directas desde el taller del Polo Norte.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Secciones del buzón postal"
            className="inline-flex rounded-xl border border-[#C3D5EE] bg-[#FAFDFE] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={pestana === "postal"}
              onClick={() => setPestana("postal")}
              className={`cursor-pointer rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                pestana === "postal"
                  ? "bg-[#174E3B] text-white shadow-xs"
                  : "text-[#384E73] hover:text-[#16294B]"
              }`}
            >
              Postal de Santa
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={pestana === "recientes"}
              onClick={() => setPestana("recientes")}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                pestana === "recientes"
                  ? "bg-[#174E3B] text-white shadow-xs"
                  : "text-[#384E73] hover:text-[#16294B]"
              }`}
            >
              <span>Cartas recientes</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  pestana === "recientes"
                    ? "bg-white/20 text-white"
                    : "bg-[#DCE8F8] text-[#223B66]"
                }`}
              >
                {cartasRecientes.length}
              </span>
            </button>
          </div>
        </div>

        {pestana === "postal" ? (
          <PostalSanta
            cartaActiva={cartaActiva}
            enviando={enviando}
            musicaSonando={musicaSonando}
            musicaSilenciada={musicaSilenciada}
            onAlternarMusica={alternarMusica}
            onAlternarSilencio={alternarSilencio}
          />
        ) : (
          <div className="space-y-3">
            {cargandoRecientes ? (
              <div className="rounded-2xl border border-[#C8D8F0] bg-[#FAFDFE] p-8 text-center text-sm text-[#42577D]">
                Abriendo el archivo del buzón...
              </div>
            ) : cartasRecientes.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#A8BFE2] bg-[#FAFDFE]/85 p-8 text-center">
                <p className="font-serif text-lg font-semibold text-[#16294B]">
                  El buzón aún está esperando la primera carta
                </p>
                <p className="mt-1 text-sm text-[#42577D]">
                  Cuando envíes una carta, aparecerá aquí junto con la postal
                  de respuesta de Santa.
                </p>
              </div>
            ) : (
              <ul className="space-y-3">
                {cartasRecientes.map((item) => {
                  const seleccionada = cartaActiva?.id === item.id;
                  return (
                    <li
                      key={item.id}
                      className={`rounded-2xl border bg-[#FAFDFE] p-4 transition ${
                        seleccionada
                          ? "border-[#B2242C] ring-1 ring-[#B2242C]/25"
                          : "border-[#C8D8F0] hover:border-[#6ED4B1]"
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-[#16294B]">
                            {item.nombre}{" "}
                            <span className="font-normal text-[#51688F]">
                              • {item.ciudad}
                            </span>
                          </p>
                          <p className="text-xs text-[#647CA3]">
                            {new Date(item.creadaEn).toLocaleString("es-ES", {
                              day: "2-digit",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            unlockSantaAudio();
                            setCartaActiva(item);
                            setSantaOculto(false);
                            setPestana("postal");
                            playSantaCarol(setMusicaSonando);
                          }}
                          className="cursor-pointer rounded-lg border border-[#174E3B]/25 bg-[#174E3B]/8 px-3 py-1.5 text-xs font-semibold text-[#174E3B] transition hover:bg-[#174E3B] hover:text-white"
                        >
                          Ver postal de Santa
                        </button>
                      </div>
                      <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[#384E73]">
                        “{item.carta}”
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </section>

      {/* Santa acuarelado saludando en el margen inferior derecho al aparecer la respuesta */}
      {cartaActiva && !enviando && !santaOculto && (
        <aside
          aria-label="Santa Claus saludando"
          className="santa-pop-in fixed right-3 bottom-3 z-30 flex flex-col items-center sm:right-5 sm:bottom-4"
        >
          <div className="relative flex flex-col items-center">
            <button
              type="button"
              onClick={() => setSantaOculto(true)}
              aria-label="Ocultar saludo de Santa"
              className="absolute top-1 right-1 z-10 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-[#C8D8F0] bg-white/90 text-xs font-bold text-[#42577D] shadow-sm transition hover:bg-[#B2242C] hover:text-white"
            >
              ×
            </button>
            <div className="santa-wave-anim">
              <Image
                src="/images/santa-saludando.png"
                alt="Santa Claus acuarelado saludando con una carta"
                width={531}
                height={846}
                className="h-44 w-auto object-contain drop-shadow-[0_10px_18px_rgba(19,41,82,0.28)] sm:h-56 md:h-64"
              />
            </div>
            <p className="-mt-2 rounded-full border border-[#F6D27A]/60 bg-[#B2242C] px-3 py-1 text-center text-xs font-semibold text-white shadow-md">
              ¡Ho, ho, ho! ¡Feliz Navidad!
            </p>
          </div>
        </aside>
      )}
    </div>
  );
}
