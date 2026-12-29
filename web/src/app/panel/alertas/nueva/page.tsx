import type { Metadata } from "next";
import { CreadorAlerta } from "@/components/panel/creador-alerta";

export const metadata: Metadata = { title: "Nueva alerta" };

export default function NuevaAlertaPage() {
  return <CreadorAlerta />;
}
