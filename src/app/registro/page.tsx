import type { Metadata } from "next";
import { Registro } from "./registro";
import "./registro.css";

export const metadata: Metadata = {
  title: "Censo gremial | APERTESUFORAVEN",
  description: "Completa la ficha del censo de APERTESUFORAVEN. El re censo de socios no requiere pago; el nuevo ingreso cuesta USD 5.",
};

export default function RegistroPage() {
  return <Registro />;
}
