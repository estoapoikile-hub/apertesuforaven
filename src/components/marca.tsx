import { nombreAsociacion } from "@/lib/asociacion";
import Image from "next/image";

export function Marca({ claro = false }: { claro?: boolean }) {
  return (
    <span className="flex items-center gap-2 sm:gap-3">
      <Image
        src="/escudo-apertesuforaven.png"
        alt=""
        width={384}
        height={384}
        unoptimized
        className={`size-[clamp(2.25rem,11vw,3rem)] shrink-0 sm:size-14 ${claro ? "rounded-sm bg-background" : ""}`}
      />
      <span className="leading-tight">
        <span
          className={`block font-display text-[clamp(.8125rem,3.9vw,1.0625rem)] tracking-[0.01em] ${claro ? "text-white" : "text-forest-950"}`}
        >
          APERTESUFORAVEN
        </span>
        <span className={`hidden max-w-[16rem] text-xs lg:block ${claro ? "text-forest-200" : "text-muted"}`}>
          {nombreAsociacion}
        </span>
      </span>
    </span>
  );
}
