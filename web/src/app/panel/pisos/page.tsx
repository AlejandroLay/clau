import type { Metadata } from "next";
import { PisosExplorer } from "@/components/panel/pisos-explorer";

export const metadata: Metadata = { title: "Pisos encontrados" };

export default function PisosPage() {
  return <PisosExplorer />;
}
