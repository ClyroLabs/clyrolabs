const pointers = import.meta.glob<{ url: string }>("./assets/**/*.asset.json", { eager: true, import: "default" });
export function mediaUrl(path: string): string {
  const normalized = path.replace("/src/assets/", "/");
  return pointers[`./assets${normalized}.asset.json`]?.url ?? path;
}
export function resolveMedia(html: string): string {
  return html.replace(/\b(src|poster)="(\/[^"]+)"/g, (_, attr: string, path: string) => `${attr}="${mediaUrl(path)}"`);
}
