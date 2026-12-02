import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  ATuMedida,
  Avisos,
  ComoFunciona,
  ElEncaje,
  Hero,
  LlamadaFinal,
} from "@/components/landing/sections";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="contenido">
        <Hero />
        <ComoFunciona />
        <ElEncaje />
        <ATuMedida />
        <Avisos />
        <LlamadaFinal />
      </main>
      <SiteFooter />
    </>
  );
}
