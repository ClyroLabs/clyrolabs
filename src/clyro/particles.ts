export function startParticles(canvas: HTMLCanvasElement): () => void {
  const ctx = canvas.getContext("2d");
  if (!ctx || matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  let frame = 0;
  let points: { x: number; y: number; vx: number; vy: number; size: number }[] = [];
  const mouse = { x: -1000, y: -1000 };
  function resize() {
    canvas.width = innerWidth; canvas.height = innerHeight;
    points = Array.from({ length: Math.min(80, Math.floor(innerWidth * innerHeight / 15000)) }, () => ({
      x: Math.random() * innerWidth, y: Math.random() * innerHeight,
      vx: (Math.random() - .5) * .5, vy: (Math.random() - .5) * .5, size: Math.random() * 2 + 1,
    }));
  }
  const move = (e: MouseEvent) => { mouse.x = e.clientX; mouse.y = e.clientY; };
  function animate() {
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    points.forEach((p, i) => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
      const md = Math.hypot(p.x - mouse.x, p.y - mouse.y);
      if (md < 150) { const f = (150 - md) / 150 * .03; p.x += (p.x - mouse.x) * f; p.y += (p.y - mouse.y) * f; }
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fillStyle = "rgba(6,182,212,.8)"; ctx.fill();
      points.slice(i + 1).forEach(q => {
        const distance = Math.hypot(p.x - q.x, p.y - q.y);
        if (distance < 150) { ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.strokeStyle = `rgba(6,182,212,${(1 - distance / 150) * .15})`; ctx.stroke(); }
      });
    });
    frame = requestAnimationFrame(animate);
  }
  resize(); animate(); addEventListener("resize", resize); addEventListener("mousemove", move);
  return () => { cancelAnimationFrame(frame); removeEventListener("resize", resize); removeEventListener("mousemove", move); };
}
