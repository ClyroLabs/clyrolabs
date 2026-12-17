// Media lives in public/ so the site renders on any host (Lovable, Vercel, etc.).
export function mediaUrl(path: string): string {
  return path.replace("/src/assets/", "/");
}
export function resolveMedia(html: string): string {
  return html.replace(/\b(src|poster)="(\/[^"]+)"/g, (_, attr: string, path: string) => `${attr}="${mediaUrl(path)}"`);
}
