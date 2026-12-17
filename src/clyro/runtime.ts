import translations from "./translations";
import { mediaUrl } from "./media";
import { contactDestination, validEmail, submissionSucceeded } from "./contact";
import { startParticles } from "./particles";

export function initializeLanding(root: HTMLElement): () => void {
  const controller = new AbortController();
  const { signal } = controller;
  const find = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector);
  const listen = (target: EventTarget | null, event: string, fn: EventListener) => target?.addEventListener(event, fn, { signal });
  const nav = find("#nav-menu"); const menu = find<HTMLButtonElement>("#mobile-menu-btn");
  const modal = find("#contact-modal"); const modalForm = find<HTMLFormElement>("#modal-form");
  const cta = find<HTMLFormElement>("#cta-form"); const chat = find("#wa-chat-window");
  let toastTimer: ReturnType<typeof setTimeout> | undefined;
  let returnFocus: HTMLElement | null = null;
  const lockScroll = () => { document.body.style.overflow = modal?.classList.contains("active") || nav?.classList.contains("active") ? "hidden" : ""; };
  const closeMenu = () => { nav?.classList.remove("active"); menu?.classList.remove("active"); menu?.setAttribute("aria-expanded", "false"); lockScroll(); };
  const closeModal = () => { modal?.classList.remove("active"); lockScroll(); returnFocus?.focus(); };
  listen(menu, "click", () => { const active = nav?.classList.toggle("active"); menu?.classList.toggle("active", !!active); menu?.setAttribute("aria-expanded", String(!!active)); lockScroll(); });
  root.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach(a => listen(a, "click", (event) => {
    const hash = a.getAttribute("href"); if (!hash || hash === "#") return;
    const target = document.getElementById(hash.slice(1));
    if (target) { event.preventDefault(); closeMenu(); target.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }); }
  }));
  const onScroll = () => {
    find("#navbar")?.classList.toggle("scrolled", scrollY > 50);
    root.querySelectorAll<HTMLElement>("section[id]").forEach(section => {
      if (section.getBoundingClientRect().top <= 120 && section.getBoundingClientRect().bottom > 120) {
        root.querySelectorAll<HTMLAnchorElement>(".header-nav-link").forEach(a => a.classList.toggle("active", a.hash === `#${section.id}`));
      }
    });
  };
  listen(window, "scroll", onScroll); onScroll();
  const observer = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("visible"); }), {threshold: .1});
  root.querySelectorAll(".animate-fade-up").forEach(el => observer.observe(el));
  document.body.classList.add("loaded");

  const selector = document.createElement("div"); selector.className = "language-selector";
  selector.innerHTML = `<button class="lang-toggle" aria-label="Selecionar idioma" aria-expanded="false"><img class="lang-flag" alt="Português" /></button><div class="lang-dropdown"></div>`;
  find(".header-cta")?.before(selector);
  const toggle = selector.querySelector("button"); const dropdown = selector.querySelector(".lang-dropdown");
  const languages = [{key:"pt-br",flag:"br",name:"Português"}, {key:"en",flag:"en",name:"English"}, {key:"es",flag:"es",name:"Español"}, {key:"cn",flag:"cn",name:"中文"}, {key:"ar",flag:"ar",name:"العربية"}];
  let language = "pt-br";
  const applyLanguage = (key: string) => {
    const dict = translations[key]; const lang = languages.find(l => l.key === key); if (!dict || !lang) return;
    language = key;
    document.documentElement.lang = key === "cn" ? "zh-CN" : key === "pt-br" ? "pt-BR" : key;
    document.documentElement.dir = key === "ar" ? "rtl" : "ltr";
    const flag = selector.querySelector(".lang-flag"); flag?.setAttribute("src", mediaUrl(`/images/flags/${lang.flag}-fill.png`)); flag?.setAttribute("alt", lang.name);
    root.querySelectorAll<HTMLElement>("[data-i18n]").forEach(el => {
      const value = dict[el.dataset["i18n"] ?? ""]; if (!value) return;
      const svg = el.querySelector("svg");
      el.innerHTML = value;
      if (svg) el.append(svg);
    });
    root.querySelectorAll<HTMLInputElement>("[data-i18n-placeholder]").forEach(el => { const value = dict[el.dataset["i18nPlaceholder"] ?? ""]; if (value) el.placeholder = value; });
    if (dict["site_title"]) document.title = dict["site_title"];
    const desc = document.querySelector('meta[name="description"]'); if (dict["meta_desc"]) desc?.setAttribute("content", dict["meta_desc"]);
    dropdown?.classList.remove("active"); toggle?.setAttribute("aria-expanded", "false");
  };
  languages.forEach(l => {
    const option = document.createElement("button"); option.type = "button"; option.className = "lang-option";
    option.innerHTML = `<img src="${mediaUrl(`/images/flags/${l.flag}-fill.png`)}" alt="" /><span>${l.name}</span>`;
    listen(option, "click", () => { applyLanguage(l.key); }); dropdown?.append(option);
  });
  applyLanguage(language);
  listen(toggle, "click", e => { e.stopPropagation(); const active = dropdown?.classList.toggle("active"); toggle?.setAttribute("aria-expanded", String(!!active)); });
  listen(document, "click", e => { if (!selector.contains(e.target as Node)) { dropdown?.classList.remove("active"); toggle?.setAttribute("aria-expanded", "false"); } });

  const notify = (message: string, success: boolean) => {
    find(".toast")?.remove(); clearTimeout(toastTimer);
    const toast = document.createElement("div"); toast.className = `toast ${success ? "toast-success" : "toast-error"}`; toast.setAttribute("role", "status"); toast.textContent = message; root.append(toast);
    toastTimer = setTimeout(() => toast.remove(), 5000);
  };
  listen(cta, "submit", e => {
    e.preventDefault(); const email = cta?.querySelector<HTMLInputElement>('input[type="email"]')?.value.trim() ?? "";
    if (!validEmail(email)) { notify("Por favor, insira um e-mail válido.", false); return; }
    const input = find<HTMLInputElement>("#modal-email"); if (input) input.value = email;
    returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    modal?.classList.add("active"); lockScroll(); find<HTMLInputElement>("#modal-name")?.focus();
  });
  listen(find(".modal-close"), "click", closeModal);
  listen(modal, "click", e => { if (e.target === modal) closeModal(); });
  listen(document, "keydown", e => {
    const event = e as KeyboardEvent;
    if (event.key === "Escape") { closeModal(); closeMenu(); chat?.classList.remove("active"); }
    if (event.key === "Tab" && modal?.classList.contains("active")) {
      const items = Array.from(modal.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([readonly]), textarea'));
      const first = items[0]; const last = items.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }
  });
  listen(modalForm, "submit", e => {
    e.preventDefault(); if (!modalForm?.reportValidity()) return;
    const button = modalForm.querySelector<HTMLButtonElement>('button[type="submit"]'); if (!button || button.disabled) return;
    const original = button.textContent; button.disabled = true; button.textContent = "Enviando...";
    const data = new FormData(modalForm); data.append("_captcha", "false"); data.append("_template", "box");
    void (async () => {
      try {
        const response = await fetch(contactDestination, {method:"POST",body:data,signal});
        const result: unknown = await response.json();
        if (!submissionSucceeded(response.ok, result)) throw new Error("Entrega não confirmada");
        notify("Solicitação enviada com sucesso!", true); closeModal(); modalForm.reset(); cta?.reset();
      } catch { if (!signal.aborted) notify("Erro ao enviar. Tente novamente mais tarde.", false); }
      finally { if (!signal.aborted) { button.disabled = false; button.textContent = original; } }
    })();
  });
  listen(find("#wa-float-btn"), "click", e => { e.stopPropagation(); chat?.classList.toggle("active"); });
  listen(find("#wa-close-btn"), "click", () => chat?.classList.remove("active"));
  listen(document, "click", e => { if (!find("#wa-widget")?.contains(e.target as Node)) chat?.classList.remove("active"); });
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduced) root.querySelectorAll<HTMLElement>(".pillar-card, .solution-card").forEach(card => {
    listen(card,"mousemove", e => { const m = e as MouseEvent; const r = card.getBoundingClientRect(); card.style.transform = `perspective(1000px) rotateX(${(m.clientY-r.top-r.height/2)/20}deg) rotateY(${(r.width/2-m.clientX+r.left)/20}deg) translateY(-5px)`; });
    listen(card,"mouseleave", () => { card.style.transform = ""; });
  });
  const canvas = find<HTMLCanvasElement>("#particles-canvas"); const stopParticles = canvas ? startParticles(canvas) : () => {};
  const video = find<HTMLVideoElement>(".hero-video"); if (video && !reduced) { video.muted = true; void video.play().catch(() => {}); }
  root.setAttribute("data-ready", "true");
  return () => { controller.abort(); observer.disconnect(); stopParticles(); selector.remove(); clearTimeout(toastTimer); document.body.style.overflow = ""; video?.pause(); document.documentElement.dir = "ltr"; };
}
