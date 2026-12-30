import type { Metadata } from "next";
import { FormRecuperar } from "@/components/cuenta/form-recuperar";

export const metadata: Metadata = { title: "Recuperar contraseña" };

export default function Page() {
  return <FormRecuperar />;
}
