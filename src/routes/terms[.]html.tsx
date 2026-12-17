import { createFileRoute } from "@tanstack/react-router";
import content from "../clyro/terms.html?raw";
export const Route = createFileRoute("/terms.html")({
  head: () => ({ meta: [
    { title: "Termos de Uso — Clyro Labs AI / MobiPass" },
    { name: "description", content: "Condições de uso do site Clyro Labs AI, MobiPass e atendimento Lyro." },
    { property: "og:title", content: "Termos de Uso — Clyro Labs AI" },
    { property: "og:description", content: "Condições de uso do site Clyro Labs AI, MobiPass e atendimento Lyro." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: LegalPage,
});
function LegalPage() { return <main className="legal-page" dangerouslySetInnerHTML={{ __html: content }} />; }
