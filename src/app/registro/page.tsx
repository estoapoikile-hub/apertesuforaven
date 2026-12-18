import type { Metadata } from "next";
import { Registro } from "./registro";
import "./registro.css";

export const metadata: Metadata = {
  title: "Censo gremial | APERTESUFORAVEN",
  description: "Completa la ficha del censo de APERTESUFORAVEN. Por ahora, el nuevo ingreso y el recenso son gratuitos.",
};

export default function RegistroPage() {
  return <Registro />;
}
