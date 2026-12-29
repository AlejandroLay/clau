import type { Metadata } from "next";
import { MisFavoritos } from "@/components/panel/mis-favoritos";

export const metadata: Metadata = { title: "Favoritos" };

export default function FavoritosPage() {
  return <MisFavoritos />;
}
