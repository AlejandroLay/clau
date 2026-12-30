import type { Metadata } from "next";
import { FormEntrar } from "@/components/cuenta/form-entrar";

export const metadata: Metadata = { title: "Entrar" };

export default function Page() {
  return <FormEntrar />;
}
