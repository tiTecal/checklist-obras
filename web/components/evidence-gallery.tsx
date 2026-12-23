"use client";

import { useState } from "react";
import { X } from "lucide-react";

export interface VistoriaImagem {
  id: number;
  base64: string;
  type?: string;
  descricao?: string | null;
}

<<<<<<< HEAD
function resolveImageSrc(img: VistoriaImagem) {
  if (img.base64.startsWith("data:") || img.base64.startsWith("http://") || img.base64.startsWith("https://")) {
    return img.base64;
  }
  if (img.base64.startsWith("/uploads/")) {
    const apiBase = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4568/api").replace(/\/api\/?$/, "");
    return `${apiBase}${img.base64}`;
  }
  return `data:${img.type || "image/webp"};base64,${img.base64}`;
}

=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
export function EvidenceGallery({ imagens }: { imagens: VistoriaImagem[] }) {
  const [selected, setSelected] = useState<VistoriaImagem | null>(null);

  if (!imagens || imagens.length === 0) {
    return <p className="text-sm text-slate-500">Nenhuma foto registrada nesta vistoria.</p>;
  }

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {imagens.map((img) => {
<<<<<<< HEAD
          const src = resolveImageSrc(img);
=======
          const src = img.base64.startsWith("data:")
            ? img.base64
            : `data:${img.type || "image/webp"};base64,${img.base64}`;
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
          return (
            <button
              key={img.id}
              type="button"
              onClick={() => setSelected({ ...img, base64: src })}
              className="group relative border rounded-lg overflow-hidden bg-slate-100 aspect-square text-left"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={img.descricao || "Evidência"} className="w-full h-full object-cover" />
              {img.descricao && (
                <div className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-xs p-1.5 truncate">
                  {img.descricao}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {selected && (
        <div
          className="no-print fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div className="relative max-w-3xl max-h-[90vh] bg-white rounded-lg p-2" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="absolute top-3 right-3 p-1.5 rounded-full bg-black/70 text-white hover:bg-black"
            >
              <X className="w-4 h-4" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={selected.base64} alt={selected.descricao || "Evidência"} className="max-h-[82vh] object-contain" />
            {selected.descricao && <p className="mt-2 text-sm text-slate-700 px-2">{selected.descricao}</p>}
          </div>
        </div>
      )}
    </>
  );
}
