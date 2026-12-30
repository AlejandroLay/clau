import type { Metadata } from "next";
import { FormRegistro } from "@/components/cuenta/form-registro";

export const metadata: Metadata = { title: "Crear cuenta" };

export default function Page() {
  return <FormRegistro />;
}
