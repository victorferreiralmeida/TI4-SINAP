import Hero from "@/components/Hero";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "SINAP — Sistema de Navegação de Patrimônio",
  description: "Sistema de Navegação e gestão patrimonial para organizações",
  // other metadata
};

export default function Home() {
  return (
    <>
      <Hero />
    </>
  );
}
