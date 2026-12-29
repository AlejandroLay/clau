import type { Metadata } from "next";
import { MisAlertas } from "@/components/panel/mis-alertas";

export const metadata: Metadata = { title: "Mis alertas" };

export default function MisAlertasPage() {
  return <MisAlertas />;
}
