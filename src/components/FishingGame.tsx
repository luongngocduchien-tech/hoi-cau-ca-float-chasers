import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { buy, equip, useBag } from "@/game/bag";
import { effectsFor, gearNames } from "@/game/gear";
import { useLakePresence } from "@/game/presence";
import {
  biteDelay,
  catchValue,
  newFight,
  pickFish,
  stepFight,
  type FightState,
  type Fish,
  type GearEffects,
  type Phase,
} from "@/game/rules";
import { ClientOnly } from "./ClientOnly";
import CommunityPanel from "./CommunityPanel";
import ShopPanel from "./ShopPanel";
import SignInPanel from "./SignInPanel";

// Cảnh 3D chỉ nạp khi người chơi bật nó, và chỉ trên trình duyệt.
const Lake3D = lazy(() => import("./game3d/Lake3D"));

type Catch = { name: string; kg: number; value: number };

type Runtime = {
  phase: Phase;
  t: number;
  biteAt: number;
  biteEnd: number;
  fight: FightState | null;
  fish: Fish | null;
  fishX: number;
  hudAcc: number;
};

type Panel = null | "net" | "help" | "shop" | "community" | "signin";

export default function FishingGame() {
  const cv = useRef<HTMLCanvasElement>(null);
  const st = useRef<Runtime>({
    phase: "idle",
    t: 0,
    biteAt: 0,
    biteEnd: 0,
    fight: null,
    fish: null,
    fishX: 0.6,
    hudAcc: 0,
  });
  const [phase, setPhase] = useState<Phase>("idle");
  const [net, setNet] = useState<Catch[]>([]);
  const [msg, setMsg] = useState("Bấm “Quăng cần” (Space) để bắt đầu câu.");
  const [hud, setHud] = useState({ tension: 0, progress: 0 });
  const [clock, setClock] = useState("06:30");
  const [panel, setPanel] = useState<Panel>(null);
  const [view, setView] = useState<"2d" | "3d">("2d");

  const { user, userId, displayName } = useAuth();
  const { bag, setBag, cloud } = useBag(userId);
  const effects = useMemo(() => effectsFor(bag.equipped), [bag.equipped]);

  const effectsRef = useRef<GearEffects>(effects);
  effectsRef.current = effects;
  const whoRef = useRef({ userId, displayName });
  whoRef.current = { userId, displayName };

  const fishing = phase === "waiting" || phase === "bite" || phase === "fight";
  const others = useLakePresence(user ? displayName : null, fishing);

  const go = (p: Phase) => {
    st.current.phase = p;
    setPhase(p);
  };

  const action = () => {
    const s = st.current;
    if (s.phase === "idle" || s.phase === "result") {
      s.biteAt = s.t + biteDelay();
      s.fight = null;
      s.fish = null;
      go("waiting");
      setMsg("Đang chờ cá ăn mồi… nhìn phao!");
    } else if (s.phase === "waiting") {
      go("idle");
      setMsg("Giật sớm quá, cá chưa ăn. Quăng lại nhé.");
    } else if (s.phase === "bite") {
      const f = pickFish(effectsRef.current);
      const kg = +(f.min + Math.random() * (f.max - f.min)).toFixed(2);
      s.fish = f;
      s.fight = newFight(kg, f.power);
      go("fight");
      setMsg("Dính rồi! Giữ chuột / Space để kéo, nhả khi dây căng đỏ.");
    }
  };

  const pull = () => {
    const s = st.current;
    if (s.phase === "fight" && s.fight) s.fight.reeling = true;
    else action();
  };

  const release = () => {
    const f = st.current.fight;
    if (f) f.reeling = false;
  };

  useEffect(() => {
    const c = cv.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let last = performance.now();
    let minutes = 390;

    const resize = () => {
      c.width = c.clientWidth * devicePixelRatio;
      c.height = c.clientHeight * devicePixelRatio;
    };
    resize();
    window.addEventListener("resize", resize);

    const down = (e: KeyboardEvent) => {
      if (e.code !== "Space") return;
      e.preventDefault();
      const s = st.current;
      if (s.phase === "fight" && s.fight) s.fight.reeling = true;
      else if (!e.repeat) action();
    };
    const up = (e: KeyboardEvent) => {
      if (e.code !== "Space") return;
      const f = st.current.fight;
      if (f) f.reeling = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = st.current;
      s.t += dt;

      minutes += dt * 2;
      const h = Math.floor(minutes / 60) % 24;
      const m = Math.floor(minutes % 60);
      if (Math.floor(s.t * 2) !== Math.floor((s.t - dt) * 2)) {
        setClock(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
      }

      if (s.phase === "waiting" && s.t > s.biteAt) {
        s.biteEnd = s.t + effectsRef.current.biteWindow;
        go("bite");
        setMsg("Phao chìm! Giật cần NGAY (Space)!");
      }
      if (s.phase === "bite" && s.t > s.biteEnd) {
        go("idle");
        setMsg("Cá nhả mồi mất rồi… Quăng lại nhé.");
      }
      if (s.phase === "fight" && s.fight && s.fish) {
        const f = s.fight;
        f.t += dt;
        const out = stepFight(f, dt, effectsRef.current);
        s.fishX = 0.55 + (1 - f.progress) * 0.3 + Math.sin(s.t * 2) * 0.03;

        if (out === "snap") {
          go("result");
          setMsg(`Đứt thẻo rồi… mất con ${s.fish.name}!`);
        } else if (out === "escaped") {
          go("result");
          setMsg(`${s.fish.name} thoát mất!`);
        } else if (out === "landed") {
          const fish = s.fish;
          const kg = f.kg;
          const value = catchValue(fish, kg);
          setNet((n) => [...n, { name: fish.name, kg, value }]);
          const who = whoRef.current;
          if (who.userId) {
            void supabase.from("catches").insert({
              user_id: who.userId,
              display_name: who.displayName || "Bạn câu",
              fish_name: fish.name,
              kg,
              value,
            });
          }
          go("result");
          setMsg(`🎉 Lên ${fish.name} ${kg} kg (≈ ${value}k)! Đã cho vào rọng.`);
        }

        s.hudAcc += dt;
        if (s.hudAcc > 0.08) {
          s.hudAcc = 0;
          setHud({
            tension: Math.min(1, Math.max(0, f.tension)),
            progress: Math.min(1, Math.max(0, f.progress)),
          });
        }
      }

      draw(ctx, c.width, c.height, s);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const totalKg = net.reduce((a, b) => a + b.kg, 0);

  const sell = () => {
    const v = net.reduce((a, b) => a + b.value, 0);
    if (v > 0) setBag({ ...bag, money: bag.money + v });
    setNet([]);
    setMsg(`Đã bán cá được ${v}k.`);
    setPanel(null);
  };

  const doBuy = (id: string) => {
    const next = buy(bag, id);
    if (next) {
      setBag(next);
      setMsg("Đã mua xong, lắp luôn vào cần.");
    }
  };

  const doEquip = (id: string) => {
    const next = equip(bag, id);
    if (next) {
      setBag(next);
      setMsg("Đã đổi đồ câu.");
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setPanel(null);
  };

  const btn = "rounded-lg border border-border bg-card/80 px-3 py-1.5 text-sm text-card-foreground backdrop-blur hover:bg-secondary";

  return (
    <div className="relative h-screen w-full overflow-hidden bg-background text-foreground select-none">
      {view === "3d" ? (
        <ClientOnly>
          <Suspense
            fallback={
              <div className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">
                Đang dựng hồ 3D…
              </div>
            }
          >
            <Lake3D
              phase={phase}
              tension={hud.tension}
              progress={hud.progress}
              onPull={pull}
              onRelease={release}
            />
          </Suspense>
        </ClientOnly>
      ) : (
        <canvas
          ref={cv}
          className="absolute inset-0 h-full w-full"
          onPointerDown={pull}
          onPointerUp={release}
          onPointerLeave={release}
        />
      )}

      <div className="absolute left-3 top-3 rounded-xl border border-border bg-card/85 px-4 py-3 text-sm backdrop-blur">
        <h1 className="text-lg font-bold text-gold">🎣 Hội Câu Cá</h1>
        <div className="text-2xl font-bold">
          {clock} <span className="text-xs font-normal text-muted-foreground">Bình minh</span>
        </div>
        <div className="text-muted-foreground">☀ Nắng · 27°C · Gió 2.0 m/s</div>
        <div>Rọng: {net.length} con · {totalKg.toFixed(2)} kg</div>
        <div className="font-bold text-gold">💰 {bag.money}k</div>
        <a href="tel:0337523346" className="mt-1 block font-semibold text-primary">
          📞 0337523346
        </a>
      </div>

      <div className="absolute right-3 top-3 flex max-w-[70vw] flex-wrap justify-end gap-2">
        <button className={btn} onClick={() => setView(view === "3d" ? "2d" : "3d")}>
          {view === "3d" ? "🖼 2D" : "🧊 3D"}
        </button>
        <button className={btn} onClick={() => setPanel("net")}>
          🧺 Rọng
        </button>
        <button className={btn} onClick={() => setPanel("shop")}>
          🛒 Cửa hàng
        </button>
        <button className={btn} onClick={() => setPanel("community")}>
          💬 Cộng đồng
        </button>
        <button className={btn} onClick={() => setPanel("help")}>
          ❓ Hướng dẫn
        </button>
        <a className={btn} href="tel:0337523346">
          📞 Liên hệ
        </a>
        {user ? (
          <button className={btn} onClick={() => void signOut()}>
            {displayName} · Đăng xuất
          </button>
        ) : (
          <button className={btn} onClick={() => setPanel("signin")}>
            🔑 Đăng nhập
          </button>
        )}
      </div>

      {phase === "fight" && (
        <div className="absolute left-1/2 top-24 w-80 -translate-x-1/2 space-y-2 rounded-xl border border-border bg-card/85 p-3 text-xs backdrop-blur">
          <div>Độ căng dây</div>
          <div className="h-3 overflow-hidden rounded bg-muted">
            <div
              className="h-full"
              style={{
                width: `${hud.tension * 100}%`,
                background: hud.tension > 0.8 ? "var(--destructive)" : "var(--gold)",
              }}
            />
          </div>
          <div>Kéo cá vào bờ</div>
          <div className="h-3 overflow-hidden rounded bg-muted">
            <div className="h-full bg-primary" style={{ width: `${hud.progress * 100}%` }} />
          </div>
        </div>
      )}

      <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card/85 px-4 py-3 text-sm backdrop-blur">
        <div className="min-w-0 text-muted-foreground">
          <span className="text-foreground">{gearNames(bag.equipped)}</span>
          <div className="text-foreground">{msg}</div>
        </div>
        <button
          onClick={action}
          disabled={phase === "fight"}
          className="shrink-0 rounded-lg bg-primary px-5 py-2.5 font-bold text-primary-foreground disabled:opacity-50"
        >
          {phase === "bite"
            ? "⚡ Giật cần!"
            : phase === "waiting"
              ? "Thu cần"
              : phase === "fight"
                ? "Giữ để kéo…"
                : "🎣 Quăng cần (Space)"}
        </button>
      </div>

      {panel && (
        <div
          className="absolute inset-0 flex items-center justify-center bg-background/60 p-4"
          onClick={() => setPanel(null)}
        >
          <div className="relative w-full max-w-2xl" onClick={(e) => e.stopPropagation()}>
            {panel === "net" && (
              <div className="rounded-2xl border border-border bg-card p-6 text-card-foreground">
                <h2 className="mb-3 text-xl font-bold">🧺 Rọng cá</h2>
                {net.length === 0 ? (
                  <p className="mb-4 text-muted-foreground">Chưa có con nào.</p>
                ) : (
                  <ul className="mb-4 max-h-64 space-y-1 overflow-auto">
                    {net.map((f, i) => (
                      <li key={i} className="flex justify-between">
                        <span>{f.name}</span>
                        <span>
                          {f.kg} kg · {f.value}k
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="flex gap-2">
                  <button
                    disabled={!net.length}
                    onClick={sell}
                    className="rounded-lg bg-primary px-4 py-2 font-bold text-primary-foreground disabled:opacity-50"
                  >
                    Bán hết
                  </button>
                  <button onClick={() => setPanel(null)} className={btn}>
                    Đóng
                  </button>
                </div>
              </div>
            )}

            {panel === "help" && (
              <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 text-card-foreground">
                <h2 className="mb-3 text-xl font-bold">❓ Hướng dẫn</h2>
                <ol className="list-decimal space-y-1 pl-5 text-sm">
                  <li>Bấm <b>Quăng cần</b> hoặc phím Space.</li>
                  <li>Khi phao chìm, giật cần ngay.</li>
                  <li>Giữ chuột / Space để kéo; nhả ra khi dây căng đỏ kẻo đứt thẻo.</li>
                  <li>Cá lên sẽ vào rọng, mở 🧺 Rọng để bán lấy tiền.</li>
                  <li>Mở 🛒 Cửa hàng mua cần, dây, phao, mồi — đồ xịn giúp kéo cá to dễ hơn.</li>
                  <li>Mở 💬 Cộng đồng để xem bảng xếp hạng, thấy ai đang ngồi câu và nhắn với hội.</li>
                </ol>
                <p className="mt-4 text-sm">
                  Liên hệ Hội Câu Cá:{" "}
                  <a href="tel:0337523346" className="font-bold text-primary">
                    0337523346
                  </a>
                </p>
                <button onClick={() => setPanel(null)} className={`${btn} mt-4`}>
                  Đóng
                </button>
              </div>
            )}

            {panel === "shop" && (
              <ShopPanel bag={bag} cloud={cloud} onBuy={doBuy} onEquip={doEquip} onClose={() => setPanel(null)} />
            )}

            {panel === "community" && (
              <CommunityPanel
                userId={userId}
                displayName={displayName}
                others={others}
                onSignIn={() => setPanel("signin")}
                onClose={() => setPanel(null)}
              />
            )}

            {panel === "signin" && (
              <div className="mx-auto w-full max-w-sm">
                <SignInPanel onSignedIn={() => setPanel("community")} onClose={() => setPanel(null)} />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function draw(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  s: { phase: Phase; t: number; fishX: number },
) {
  const wl = H * 0.5;
  let g = ctx.createLinearGradient(0, 0, 0, wl);
  g.addColorStop(0, "#2c4a52");
  g.addColorStop(1, "#7a9c8e");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, wl);
  ctx.fillStyle = "#f4d28a";
  ctx.beginPath();
  ctx.arc(W * 0.7, wl * 0.45, H * 0.04, 0, 7);
  ctx.fill();
  const hills = (col: string, base: number, amp: number, f: number) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(0, wl);
    for (let x = 0; x <= W; x += 20) ctx.lineTo(x, base - amp * (0.5 + 0.5 * Math.sin(x * f + base)));
    ctx.lineTo(W, wl);
    ctx.fill();
  };
  hills("#4d6b66", wl * 0.75, wl * 0.35, 0.004);
  hills("#35524a", wl * 0.92, wl * 0.2, 0.007);
  g = ctx.createLinearGradient(0, wl, 0, H);
  g.addColorStop(0, "#2f6a62");
  g.addColorStop(1, "#0f2a2a");
  ctx.fillStyle = g;
  ctx.fillRect(0, wl, W, H - wl);
  ctx.fillStyle = "#1d1a14";
  ctx.beginPath();
  ctx.moveTo(W * 0.3, H);
  for (let x = W * 0.3; x <= W; x += 30) ctx.lineTo(x, H * 0.86 + Math.sin(x * 0.02) * 10);
  ctx.lineTo(W, H);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.15)";
  for (let i = 0; i < 12; i++) {
    const x = (i * 173 + s.t * 20) % W;
    ctx.fillRect(x, wl + 3 + (i % 3) * 6, 40, 2);
  }
  ctx.fillStyle = "#5b5a50";
  ctx.fillRect(0, wl - H * 0.06, W * 0.14, H);
  ctx.fillStyle = "#3e3d36";
  ctx.fillRect(0, wl - H * 0.06, W * 0.14, 8);
  const ax = W * 0.07;
  const ay = wl - H * 0.06;
  ctx.fillStyle = "#3f5c45";
  ctx.fillRect(ax - 14, ay - 60, 28, 40);
  ctx.fillStyle = "#d9b38c";
  ctx.beginPath();
  ctx.arc(ax, ay - 72, 12, 0, 7);
  ctx.fill();
  ctx.fillStyle = "#6c7f5a";
  ctx.fillRect(ax - 16, ay - 86, 32, 8);
  ctx.fillStyle = "#2a3a30";
  ctx.fillRect(ax - 18, ay - 20, 36, 20);
  ctx.fillStyle = "#2f5e3a";
  ctx.beginPath();
  ctx.moveTo(ax - 70, ay - 110);
  ctx.quadraticCurveTo(ax, ay - 190, ax + 70, ay - 110);
  ctx.fill();
  const fighting = s.phase === "fight";
  const bend = fighting ? 40 + Math.sin(s.t * 8) * 8 : 0;
  const tipX = W * 0.42;
  const tipY = wl - H * 0.18 + bend;
  ctx.strokeStyle = "#c9a66b";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(ax + 10, ay - 40);
  ctx.quadraticCurveTo(W * 0.25, wl - H * 0.2, tipX, tipY);
  ctx.stroke();
  if (s.phase === "idle") return;
  const floatX = fighting ? W * s.fishX : W * 0.6;
  let bob = Math.sin(s.t * 2) * 2;
  if (s.phase === "bite") bob = 14 + Math.sin(s.t * 20) * 4;
  ctx.strokeStyle = "rgba(255,255,255,0.6)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  ctx.lineTo(floatX, wl + bob);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(floatX, wl + bob);
  ctx.lineTo(floatX, wl + H * 0.25);
  ctx.stroke();
  ctx.fillStyle = "#ff5a3c";
  ctx.fillRect(floatX - 2, wl + bob - 18, 4, 14);
  ctx.fillStyle = "#ffe066";
  ctx.fillRect(floatX - 2, wl + bob - 24, 4, 6);
  if (fighting) {
    const fy = wl + H * 0.25;
    ctx.fillStyle = "#c7a24a";
    ctx.beginPath();
    ctx.ellipse(floatX + 20, fy, 34, 13, Math.sin(s.t * 6) * 0.2, 0, 7);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(floatX + 50, fy);
    ctx.lineTo(floatX + 68, fy - 12);
    ctx.lineTo(floatX + 68, fy + 12);
    ctx.fill();
  }
}
