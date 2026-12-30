import type { Metadata } from "next";
import { Suspense } from "react";
import { FichaPiso } from "@/components/panel/ficha-piso";
import { pisoPorId, pisosEncontrados } from "@/lib/pisos";

/* Una ficha por piso, generada al compilar (la web se publica como estática). */
export function generateStaticParams() {
  return pisosEncontrados.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const p = pisoPorId(id);
  return { title: p ? `${p.calle}, ${p.barrio}` : "Piso" };
}

export default function FichaPage({ params }: { params: Promise<{ id: string }> }) {
  // Las fichas salen todas al compilar; el Suspense solo cubre el instante de leer el id al navegar.
  return (
    <Suspense fallback={<main className="flex-1 px-6 py-8 md:px-10" aria-busy="true" />}>
      <Ficha params={params} />
    </Suspense>
  );
}

async function Ficha({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <FichaPiso id={id} />;
}
