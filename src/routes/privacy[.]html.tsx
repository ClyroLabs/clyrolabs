import { createFileRoute } from "@tanstack/react-router";
import content from "../clyro/privacy.html?raw";
export const Route = createFileRoute("/privacy.html")({
  head: () => ({ meta: [
    { title: "Política de Privacidade — Clyro Labs AI / MobiPass" },
    { name: "description", content: "Como a Clyro Labs AI trata os dados pessoais no MobiPass e no atendimento Lyro." },
    { property: "og:title", content: "Política de Privacidade — Clyro Labs AI" },
    { property: "og:description", content: "Como a Clyro Labs AI trata os dados pessoais no MobiPass e no atendimento Lyro." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: LegalPage,
});
function LegalPage() { return <main className="legal-page" dangerouslySetInnerHTML={{ __html: content }} />; }
