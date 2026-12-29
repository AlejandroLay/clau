import type { Metadata } from "next";
import { MisAjustes } from "@/components/panel/mis-ajustes";

export const metadata: Metadata = { title: "Ajustes" };

export default function AjustesPage() {
  return <MisAjustes />;
}
