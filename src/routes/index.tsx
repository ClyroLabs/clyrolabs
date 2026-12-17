import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import source from "../clyro/landing.html?raw";
import { resolveMedia } from "../clyro/media";
import { initializeLanding } from "../clyro/runtime";

const markup = resolveMedia(source);
export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Clyro Labs - Inovação Além do Horizonte" },
    { name: "description", content: "Computação Quântica, Inteligência Artificial e Telemedicina para um futuro melhor." },
    { property: "og:title", content: "Clyro Labs - Inovação Além do Horizonte" },
    { property: "og:description", content: "Conheça o ecossistema de inteligência híbrida da Clyro Labs." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Index,
});
function Index() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => root.current ? initializeLanding(root.current) : undefined, []);
  return <div ref={root} className="clyro-landing" dangerouslySetInnerHTML={{ __html: markup }} />;
}
