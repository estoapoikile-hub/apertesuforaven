import type { Metadata } from "next";
import { Registro } from "./registro";
import "./registro.css";

export const metadata: Metadata = {
  title: "Registro gremial | APERTESUFORAVEN",
  description: "Actualiza tu ficha en el recenso o solicita tu ingreso a APERTESUFORAVEN.",
};

export default function RegistroPage() {
  return <Registro />;
}
