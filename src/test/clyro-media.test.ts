import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { mediaUrl, resolveMedia } from "../clyro/media";

const root = process.cwd();
const pages = ["landing.html", "privacy.html", "terms.html"];
const flags = ["br", "en", "es", "cn", "ar"].map((code) => mediaUrl(`/images/flags/${code}-fill.png`));

describe("mídias da Clyro", () => {
  it("usa apenas arquivos que acompanham o código, sem depender do servidor da Lovable", () => {
    const urls = new Set<string>(flags);
    for (const page of pages) {
      const html = resolveMedia(readFileSync(join(root, "src/clyro", page), "utf8"));
      for (const match of html.matchAll(/\b(?:src|poster)="([^"]+)"/g)) {
        const url = match[1];
        if (url && !/^https?:/.test(url)) urls.add(url);
      }
    }
    expect(urls.size).toBeGreaterThan(20);
    for (const url of urls) {
      expect(url.startsWith("/__l5e/"), url).toBe(false);
      expect(existsSync(join(root, "public", url)), url).toBe(true);
    }
  });
});
