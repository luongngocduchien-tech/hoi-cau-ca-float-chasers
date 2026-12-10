import { useEffect, useRef, useState } from "react";

type Phase = "idle" | "waiting" | "bite" | "fight" | "result";
type Fish = { name: string; min: number; max: number; price: number; power: number; chance: number };
const FISH: Fish[] = [
  { name: "Cá rô phi", min: 0.2, max: 1.2, price: 45, power: 0.8, chance: 30 },
  { name: "Cá chép", min: 0.5, max: 4, price: 70, power: 1.2, chance: 22 },
  { name: "Cá trắm cỏ", min: 1, max: 8, price: 60, power: 1.6, chance: 15 },
  { name: "Cá mè", min: 0.8, max: 5, price: 35, power: 1.1, chance: 18 },
  { name: "Cá diếc", min: 0.1, max: 0.6, price: 80, power: 0.6, chance: 12 },
  { name: "Cá lăng", min: 2, max: 12, price: 150, power: 2.2, chance: 3 },
];
type Catch = { name: string; kg: number; value: number };

function pickFish(): Fish {
  const total = FISH.reduce((s, f) => s + f.chance, 0);
  let r = Math.random() * total;
  for (const f of FISH) { r -= f.chance; if (r <= 0) return f; }
  return FISH[0]!;
}

export default function FishingGame() {
  const cv = useRef<HTMLCanvasElement>(null);
  const st = useRef({ phase: "idle" as Phase, t: 0, biteAt: 0, biteEnd: 0, tension: 0.3, progress: 0, reeling: false, fish: null as Fish | null, kg: 0, fishX: 0.5 });
  const [phase, setPhase] = useState<Phase>("idle");
  const [money, setMoney] = useState(500);
  const [net, setNet] = useState<Catch[]>([]);
  const [msg, setMsg] = useState("Bấm “Quăng cần” (Space) để bắt đầu câu.");
  const [hud, setHud] = useState({ tension: 0, progress: 0 });
  const [clock, setClock] = useState("06:30");
  const [panel, setPanel] = useState<null | "net" | "help">(null);

  const go = (p: Phase) => { st.current.phase = p; setPhase(p); };

  const action = () => {
    const s = st.current;
    if (s.phase === "idle" || s.phase === "result") {
      s.biteAt = s.t + 2 + Math.random() * 6; s.fish = null; go("waiting"); setMsg("Đang chờ cá ăn mồi… nhìn phao!");
    } else if (s.phase === "waiting") {
      go("idle"); setMsg("Giật sớm quá, cá chưa ăn. Quăng lại nhé.");
    } else if (s.phase === "bite") {
      const f = pickFish(); s.fish = f; s.kg = +(f.min + Math.random() * (f.max - f.min)).toFixed(2);
      s.tension = 0.3; s.progress = 0.15; go("fight"); setMsg("Dính rồi! Giữ chuột / Space để kéo, nhả khi dây căng đỏ.");
    }
  };

  useEffect(() => {
    const c = cv.current!; const ctx = c.getContext("2d")!;
    let raf = 0, last = performance.now();
    const resize = () => { c.width = c.clientWidth * devicePixelRatio; c.height = c.clientHeight * devicePixelRatio; };
    resize(); window.addEventListener("resize", resize);
    const down = (e: KeyboardEvent) => { if (e.code === "Space") { e.preventDefault(); if (st.current.phase === "fight") st.current.reeling = true; else if (!e.repeat) action(); } };
    const up = (e: KeyboardEvent) => { if (e.code === "Space") st.current.reeling = false; };
    window.addEventListener("keydown", down); window.addEventListener("keyup", up);
    let minutes = 390;

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; const s = st.current; s.t += dt;
      minutes += dt * 2; const h = Math.floor(minutes / 60) % 24, m = Math.floor(minutes % 60);
      if (Math.floor(s.t * 2) !== Math.floor((s.t - dt) * 2)) setClock(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
      if (s.phase === "waiting" && s.t > s.biteAt) { s.biteEnd = s.t + 1.4; go("bite"); setMsg("Phao chìm! Giật cần NGAY (Space)!"); }
      if (s.phase === "bite" && s.t > s.biteEnd) { go("idle"); setMsg("Cá nhả mồi mất rồi… Quăng lại nhé."); }
      if (s.phase === "fight" && s.fish) {
        const pull = s.fish.power * (0.5 + 0.5 * Math.sin(s.t * 3 + s.kg)) * (0.6 + s.kg / 10);
        if (s.reeling) { s.tension += dt * (0.35 + pull * 0.35); s.progress += dt * 0.12 / (0.5 + s.kg / 8); }
        else { s.tension -= dt * 0.45; s.progress -= dt * 0.03 * pull; }
        s.tension = Math.max(0, s.tension); s.fishX = 0.55 + (1 - s.progress) * 0.3 + Math.sin(s.t * 2) * 0.03;
        if (s.tension >= 1) { go("result"); setMsg(`Đứt thẻo rồi… mất con ${s.fish.name}!`); }
        else if (s.progress <= 0) { go("result"); setMsg(`${s.fish.name} thoát mất!`); }
        else if (s.progress >= 1) {
          const value = Math.round(s.kg * s.fish.price);
          const f = s.fish;
          setNet((n) => [...n, { name: f.name, kg: s.kg, value }]);
          go("result"); setMsg(`🎉 Lên ${f.name} ${s.kg} kg (≈ ${value}k)! Đã cho vào rọng.`);
        }
        setHud({ tension: Math.min(1, s.tension), progress: Math.max(0, Math.min(1, s.progress)) });
      }
      draw(ctx, c.width, c.height, s);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const totalKg = net.reduce((a, b) => a + b.kg, 0);
  const sell = () => { const v = net.reduce((a, b) => a + b.value, 0); setMoney((m) => m + v); setNet([]); setMsg(`Đã bán cá được ${v}k.`); setPanel(null); };

  const btn = "rounded-lg border border-border bg-card/80 px-3 py-1.5 text-sm text-card-foreground backdrop-blur hover:bg-secondary";
  return (
    <div className="relative h-screen w-full overflow-hidden bg-background text-foreground select-none">
      <canvas ref={cv} className="absolute inset-0 h-full w-full"
        onPointerDown={() => { if (st.current.phase === "fight") st.current.reeling = true; else action(); }}
        onPointerUp={() => (st.current.reeling = false)} onPointerLeave={() => (st.current.reeling = false)} />

      <div className="absolute left-3 top-3 rounded-xl border border-border bg-card/85 px-4 py-3 text-sm backdrop-blur">
        <h1 className="text-lg font-bold text-gold">🎣 Hội Câu Cá</h1>
        <div className="text-2xl font-bold">{clock} <span className="text-xs font-normal text-muted-foreground">Bình minh</span></div>
        <div className="text-muted-foreground">☀ Nắng · 27°C · Gió 2.0 m/s</div>
        <div>Rọng: {net.length} con · {totalKg.toFixed(2)} kg</div>
        <div className="font-bold text-gold">💰 {money}k</div>
        <a href="tel:0337523346" className="mt-1 block font-semibold text-primary">📞 0337523346</a>
      </div>

      <div className="absolute right-3 top-3 flex flex-wrap justify-end gap-2">
        <button className={btn} onClick={() => setPanel("net")}>🧺 Rọng</button>
        <button className={btn} onClick={() => setPanel("help")}>❓ Hướng dẫn</button>
        <a className={btn} href="tel:0337523346">📞 Liên hệ</a>
      </div>

      {phase === "fight" && (
        <div className="absolute left-1/2 top-24 w-80 -translate-x-1/2 space-y-2 rounded-xl border border-border bg-card/85 p-3 text-xs backdrop-blur">
          <div>Độ căng dây</div>
          <div className="h-3 overflow-hidden rounded bg-muted"><div className="h-full" style={{ width: `${hud.tension * 100}%`, background: hud.tension > 0.8 ? "var(--destructive)" : "var(--gold)" }} /></div>
          <div>Kéo cá vào bờ</div>
          <div className="h-3 overflow-hidden rounded bg-muted"><div className="h-full bg-primary" style={{ width: `${hud.progress * 100}%` }} /></div>
        </div>
      )}

      <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card/85 px-4 py-3 text-sm backdrop-blur">
        <div className="min-w-0 text-muted-foreground">Cần <b className="text-foreground">Cần Tre Làng 3m6</b> · Dây <b className="text-foreground">Trục 1.5</b> · Phao <b className="text-foreground">nano 1.2g</b><div className="text-foreground">{msg}</div></div>
        <button onClick={action} disabled={phase === "fight"}
          className="shrink-0 rounded-lg bg-primary px-5 py-2.5 font-bold text-primary-foreground disabled:opacity-50">
          {phase === "bite" ? "⚡ Giật cần!" : phase === "waiting" ? "Thu cần" : phase === "fight" ? "Giữ để kéo…" : "🎣 Quăng cần (Space)"}
        </button>
      </div>

      {panel && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/60 p-4" onClick={() => setPanel(null)}>
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 text-card-foreground" onClick={(e) => e.stopPropagation()}>
            {panel === "net" ? (<>
              <h2 className="mb-3 text-xl font-bold">🧺 Rọng cá</h2>
              {net.length === 0 ? <p className="mb-4 text-muted-foreground">Chưa có con nào.</p> :
                <ul className="mb-4 max-h-64 space-y-1 overflow-auto">{net.map((f, i) => <li key={i} className="flex justify-between"><span>{f.name}</span><span>{f.kg} kg · {f.value}k</span></li>)}</ul>}
              <div className="flex gap-2"><button disabled={!net.length} onClick={sell} className="rounded-lg bg-primary px-4 py-2 font-bold text-primary-foreground disabled:opacity-50">Bán hết</button><button onClick={() => setPanel(null)} className={btn}>Đóng</button></div>
            </>) : (<>
              <h2 className="mb-3 text-xl font-bold">❓ Hướng dẫn</h2>
              <ol className="list-decimal space-y-1 pl-5 text-sm">
                <li>Bấm <b>Quăng cần</b> hoặc phím Space.</li>
                <li>Khi phao chìm, giật cần ngay.</li>
                <li>Giữ chuột / Space để kéo; nhả ra khi dây căng đỏ kẻo đứt thẻo.</li>
                <li>Cá lên sẽ vào rọng, mở 🧺 Rọng để bán lấy tiền.</li>
              </ol>
              <p className="mt-4 text-sm">Liên hệ Hội Câu Cá: <a href="tel:0337523346" className="font-bold text-primary">0337523346</a></p>
              <button onClick={() => setPanel(null)} className={`${btn} mt-4`}>Đóng</button>
            </>)}
          </div>
        </div>
      )}
    </div>
  );
}

function draw(ctx: CanvasRenderingContext2D, W: number, H: number, s: { phase: Phase; t: number; fishX: number }) {
  const wl = H * 0.5;
  let g = ctx.createLinearGradient(0, 0, 0, wl);
  g.addColorStop(0, "#2c4a52"); g.addColorStop(1, "#7a9c8e"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, wl);
  ctx.fillStyle = "#f4d28a"; ctx.beginPath(); ctx.arc(W * 0.7, wl * 0.45, H * 0.04, 0, 7); ctx.fill();
  const hills = (col: string, base: number, amp: number, f: number) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, wl);
    for (let x = 0; x <= W; x += 20) ctx.lineTo(x, base - amp * (0.5 + 0.5 * Math.sin(x * f + base))); ctx.lineTo(W, wl); ctx.fill(); };
  hills("#4d6b66", wl * 0.75, wl * 0.35, 0.004); hills("#35524a", wl * 0.92, wl * 0.2, 0.007);
  g = ctx.createLinearGradient(0, wl, 0, H); g.addColorStop(0, "#2f6a62"); g.addColorStop(1, "#0f2a2a"); ctx.fillStyle = g; ctx.fillRect(0, wl, W, H - wl);
  ctx.fillStyle = "#1d1a14"; ctx.beginPath(); ctx.moveTo(W * 0.3, H); for (let x = W * 0.3; x <= W; x += 30) ctx.lineTo(x, H * 0.86 + Math.sin(x * 0.02) * 10); ctx.lineTo(W, H); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.15)"; for (let i = 0; i < 12; i++) { const x = ((i * 173 + s.t * 20) % W); ctx.fillRect(x, wl + 3 + (i % 3) * 6, 40, 2); }
  ctx.fillStyle = "#5b5a50"; ctx.fillRect(0, wl - H * 0.06, W * 0.14, H); ctx.fillStyle = "#3e3d36"; ctx.fillRect(0, wl - H * 0.06, W * 0.14, 8);
  const ax = W * 0.07, ay = wl - H * 0.06;
  ctx.fillStyle = "#3f5c45"; ctx.fillRect(ax - 14, ay - 60, 28, 40); ctx.fillStyle = "#d9b38c"; ctx.beginPath(); ctx.arc(ax, ay - 72, 12, 0, 7); ctx.fill();
  ctx.fillStyle = "#6c7f5a"; ctx.fillRect(ax - 16, ay - 86, 32, 8); ctx.fillStyle = "#2a3a30"; ctx.fillRect(ax - 18, ay - 20, 36, 20);
  ctx.fillStyle = "#2f5e3a"; ctx.beginPath(); ctx.moveTo(ax - 70, ay - 110); ctx.quadraticCurveTo(ax, ay - 190, ax + 70, ay - 110); ctx.fill();
  const fighting = s.phase === "fight"; const bend = fighting ? 40 + Math.sin(s.t * 8) * 8 : 0;
  const tipX = W * 0.42, tipY = wl - H * 0.18 + bend;
  ctx.strokeStyle = "#c9a66b"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(ax + 10, ay - 40); ctx.quadraticCurveTo(W * 0.25, wl - H * 0.2, tipX, tipY); ctx.stroke();
  if (s.phase === "idle") return;
  const floatX = fighting ? W * s.fishX : W * 0.6;
  let bob = Math.sin(s.t * 2) * 2; if (s.phase === "bite") bob = 14 + Math.sin(s.t * 20) * 4;
  ctx.strokeStyle = "rgba(255,255,255,0.6)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(tipX, tipY); ctx.lineTo(floatX, wl + bob); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(floatX, wl + bob); ctx.lineTo(floatX, wl + H * 0.25); ctx.stroke();
  ctx.fillStyle = "#ff5a3c"; ctx.fillRect(floatX - 2, wl + bob - 18, 4, 14); ctx.fillStyle = "#ffe066"; ctx.fillRect(floatX - 2, wl + bob - 24, 4, 6);
  if (fighting) { const fy = wl + H * 0.25; ctx.fillStyle = "#c7a24a"; ctx.beginPath(); ctx.ellipse(floatX + 20, fy, 34, 13, Math.sin(s.t * 6) * 0.2, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(floatX + 50, fy); ctx.lineTo(floatX + 68, fy - 12); ctx.lineTo(floatX + 68, fy + 12); ctx.fill(); }
}
