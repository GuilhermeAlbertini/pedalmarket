"use client";

import { useRef, useState } from "react";

const MAX_PHOTOS = 3;
const MAX_FILE_SIZE = 8 * 1024 * 1024; // 8 MB
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

type SlotState =
  | { status: "empty" }
  | { status: "loading" }
  | { status: "done"; url: string; previewUrl: string }
  | { status: "error"; message: string };

interface PhotoUploaderProps {
  /** Callback chamado sempre que o array de URLs aprovadas muda */
  onChange: (urls: string[]) => void;
  /** Exibe mensagem de erro externo (ex: validação do formulário) */
  error?: string;
}

function Spinner() {
  return (
    <svg
      className="animate-spin w-7 h-7 text-[#a3e635]"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}

export default function PhotoUploader({ onChange, error }: PhotoUploaderProps) {
  const [slots, setSlots] = useState<SlotState[]>([
    { status: "empty" },
    { status: "empty" },
    { status: "empty" },
  ]);

  const fileInputRefs = useRef<(HTMLInputElement | null)[]>([null, null, null]);

  /** Recalcula o array de URLs e notifica o pai */
  function notifyParent(nextSlots: SlotState[]) {
    const urls = nextSlots
      .filter((s): s is Extract<SlotState, { status: "done" }> => s.status === "done")
      .map((s) => s.url);
    onChange(urls);
  }

  function updateSlot(index: number, state: SlotState, prevSlots: SlotState[]): SlotState[] {
    const next = [...prevSlots];
    next[index] = state;
    return next;
  }

  async function handleFileChange(index: number, file: File) {
    // Validação client-side
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setSlots((prev) => {
        const next = updateSlot(index, { status: "error", message: "Formato inválido. Use JPEG, PNG ou WebP." }, prev);
        notifyParent(next);
        return next;
      });
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setSlots((prev) => {
        const next = updateSlot(index, { status: "error", message: "Arquivo muito grande. Máximo 8 MB." }, prev);
        notifyParent(next);
        return next;
      });
      return;
    }

    // Preview imediato + estado loading
    const previewUrl = URL.createObjectURL(file);
    setSlots((prev) => {
      const next = updateSlot(index, { status: "loading" }, prev);
      // Já podemos guardar a previewUrl internamente sem esperar o upload
      // mas precisamos manter ela enquanto carrega — vamos enriquecer o tipo
      return next;
    });

    // Mantém a preview durante o loading via closure separado
    const prevPreviewRef = previewUrl;

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        throw new Error(`Erro no upload (${res.status})`);
      }

      const data = (await res.json()) as { url: string };

      if (!data.url) {
        throw new Error("Resposta inválida do servidor.");
      }

      setSlots((prev) => {
        const next = updateSlot(index, { status: "done", url: data.url, previewUrl: prevPreviewRef }, prev);
        notifyParent(next);
        return next;
      });
    } catch (err) {
      URL.revokeObjectURL(previewUrl);
      const message =
        err instanceof Error ? err.message : "Erro ao enviar a foto. Tente novamente.";
      setSlots((prev) => {
        const next = updateSlot(index, { status: "error", message }, prev);
        notifyParent(next);
        return next;
      });
    }
  }

  function handleRemove(index: number) {
    setSlots((prev) => {
      const slot = prev[index];
      if (slot.status === "done") {
        URL.revokeObjectURL(slot.previewUrl);
      }
      const next = updateSlot(index, { status: "empty" }, prev);
      notifyParent(next);
      return next;
    });
    // Limpa o input para permitir re-selecionar o mesmo arquivo
    const input = fileInputRefs.current[index];
    if (input) input.value = "";
  }

  function handleSlotClick(index: number) {
    const slot = slots[index];
    if (slot.status === "loading" || slot.status === "done") return;
    fileInputRefs.current[index]?.click();
  }

  // Número de fotos já confirmadas (done)
  const doneCount = slots.filter((s) => s.status === "done").length;
  const hasAtLeastOne = doneCount > 0;

  return (
    <div>
      <div className="flex gap-3 flex-wrap">
        {slots.map((slot, index) => {
          const isFirst = index === 0;
          const label = isFirst ? "Foto principal" : `Foto ${index + 1}`;

          return (
            <div key={index} className="flex flex-col items-center gap-1.5">
              {/* Label acima do slot */}
              <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                {label}
                {isFirst && <span className="ml-1 text-red-400">*</span>}
              </span>

              {/* Slot */}
              <div
                role={slot.status === "empty" || slot.status === "error" ? "button" : undefined}
                tabIndex={slot.status === "empty" || slot.status === "error" ? 0 : undefined}
                aria-label={
                  slot.status === "done"
                    ? `${label} adicionada. Clique em × para remover.`
                    : `Adicionar ${label}`
                }
                onClick={() => handleSlotClick(index)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleSlotClick(index);
                  }
                }}
                className={[
                  // Base: quadrado, mobile ~120px, desktop ~160px
                  "relative w-[120px] h-[120px] sm:w-[160px] sm:h-[160px]",
                  "rounded-lg overflow-hidden",
                  "flex items-center justify-center",
                  "transition-colors duration-150",
                  // Fundo e borda base
                  "bg-[#1e293b]",
                  // Estado: vazio ou erro — interativo
                  slot.status === "empty" || slot.status === "error"
                    ? "border-2 border-dashed border-white/20 hover:border-white/40 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#a3e635] focus:ring-offset-1 focus:ring-offset-[#1e293b]"
                    : // Estado: loading
                    slot.status === "loading"
                    ? "border-2 border-dashed border-white/20 cursor-wait"
                    : // Estado: done
                      "border-2 border-transparent cursor-default",
                ].join(" ")}
              >
                {/* Conteúdo por estado */}
                {slot.status === "empty" && (
                  <div className="flex flex-col items-center gap-2 select-none pointer-events-none">
                    <svg
                      className="w-8 h-8 text-white/30"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 4.5v15m7.5-7.5h-15"
                      />
                    </svg>
                    <span className="text-[11px] text-white/40 leading-tight text-center px-2">
                      Adicionar foto
                    </span>
                  </div>
                )}

                {slot.status === "loading" && (
                  <div className="flex items-center justify-center">
                    <Spinner />
                  </div>
                )}

                {slot.status === "done" && (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={slot.previewUrl}
                      alt={label}
                      className="w-full h-full object-cover"
                      draggable={false}
                    />
                    {/* Overlay com botão de remover */}
                    <div className="absolute inset-0 bg-black/0 hover:bg-black/40 transition-colors duration-150 flex items-start justify-end p-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemove(index);
                        }}
                        aria-label={`Remover ${label}`}
                        className="w-6 h-6 rounded-full bg-black/70 hover:bg-black/90 text-white flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#a3e635]"
                      >
                        <svg
                          className="w-3.5 h-3.5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2.5}
                          aria-hidden="true"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </>
                )}

                {slot.status === "error" && (
                  <div className="flex flex-col items-center gap-1.5 select-none pointer-events-none px-2">
                    <svg
                      className="w-7 h-7 text-red-400/80 flex-shrink-0"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
                      />
                    </svg>
                    <span className="text-[10px] text-white/50 text-center leading-tight">
                      Tentar novamente
                    </span>
                  </div>
                )}
              </div>

              {/* Mensagem de erro abaixo do slot */}
              {slot.status === "error" && (
                <p className="text-[11px] text-red-400 text-center max-w-[120px] sm:max-w-[160px] leading-tight">
                  {slot.message}
                </p>
              )}

              {/* Input file oculto */}
              <input
                ref={(el) => { fileInputRefs.current[index] = el; }}
                type="file"
                accept={ACCEPTED_TYPES.join(",")}
                className="sr-only"
                tabIndex={-1}
                aria-hidden="true"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileChange(index, file);
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Contador e dica */}
      <p className="mt-3 text-xs text-slate-400">
        {hasAtLeastOne ? (
          <>
            {doneCount} de {MAX_PHOTOS} foto{doneCount !== 1 ? "s" : ""} adicionada
            {doneCount !== 1 ? "s" : ""}.
          </>
        ) : (
          <>Adicione até {MAX_PHOTOS} fotos. JPEG, PNG ou WebP. Máximo 8 MB cada.</>
        )}
      </p>

      {/* Erro externo (ex: "pelo menos uma foto é obrigatória") */}
      {error && (
        <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1">
          <svg
            className="w-3.5 h-3.5 flex-shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
            />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
}
