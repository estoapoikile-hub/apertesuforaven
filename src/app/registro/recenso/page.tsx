import type { Metadata } from "next";
import { Registro } from "../registro";
import "../registro.css";

export const metadata: Metadata = {
  title: "Recenso | APERTESUFORAVEN",
  description: "Actualiza tu ficha de socio de APERTESUFORAVEN.",
};

export default function RecensoPage() {
  return <Registro tipoInicial="recenso" />;
}
