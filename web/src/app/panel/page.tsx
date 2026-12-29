import type { Metadata } from "next";
import { ResumenPanel } from "@/components/panel/resumen-panel";

export const metadata: Metadata = { title: "Panel" };

export default function PanelPage() {
  return <ResumenPanel />;
}
