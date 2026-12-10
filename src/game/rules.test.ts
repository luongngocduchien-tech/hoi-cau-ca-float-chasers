import { describe, expect, it } from "vitest";
import {
  BASE_EFFECTS,
  FIGHT_START,
  catchValue,
  pickFish,
  stepFight,
  newFight,
  type FightState,
  type GearEffects,
} from "./rules";
import { effectsFor, DEFAULT_EQUIPPED } from "./gear";

const DT = 1 / 60;

function lcg(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Giữ khi dây còn chùng, nhả khi dây gần đứt — cách người chơi thật kéo cá. */
function playFight(s: FightState, e: GearEffects, seconds: number) {
  for (let i = 0; i < seconds * 60; i++) {
    s.reeling = s.tension < 0.55;
    const out = stepFight(s, DT, e);
    if (out) return { out, t: (i + 1) * DT, s };
  }
  return { out: null as null | "snap" | "escaped" | "landed", t: seconds, s };
}

describe("kéo cá", () => {
  it("giữ mãi thì dây đứt, nhưng không đứt ngay lập tức", () => {
    const s = newFight(0.7, 0.8); // cá rô phi
    s.reeling = true;
    let t = 0;
    let out: string | null = null;
    while (out === null && t < 30) {
      out = stepFight(s, DT, BASE_EFFECTS);
      t += DT;
    }
    expect(out).toBe("snap");
    expect(t).toBeGreaterThan(1.5);
    expect(t).toBeLessThan(6);
  });

  it("không kéo thì cá thoát", () => {
    const s = newFight(3, 1.2);
    s.reeling = false;
    let t = 0;
    let out: string | null = null;
    while (out === null && t < 30) {
      out = stepFight(s, DT, BASE_EFFECTS);
      t += DT;
    }
    expect(out).toBe("escaped");
    expect(t).toBeGreaterThan(3);
  });

  it("kéo đúng nhịp thì cá lên bờ", () => {
    const s = newFight(2.1, 1.2); // cá chép
    const r = playFight(s, BASE_EFFECTS, 40);
    expect(r.out).toBe("landed");
    expect(r.s.tension).toBeLessThan(1);
  });

  it("cá lăng 12kg kéo lên được, không phải cá bất khả thi", () => {
    const s = newFight(12, 2.2);
    const r = playFight(s, BASE_EFFECTS, 60);
    expect(r.out).toBe("landed");
  });

  it("dây Kevlar giữ cá lớn dễ hơn dây thường", () => {
    const kevlar = effectsFor({ ...DEFAULT_EQUIPPED, line: "line_kevlar" });
    const plain = effectsFor(DEFAULT_EQUIPPED);
    expect(kevlar.tensionRate).toBeLessThan(plain.tensionRate);

    const a = newFight(12, 2.2);
    const b = newFight(12, 2.2);
    const withKevlar = playFight(a, kevlar, 60);
    const withPlain = playFight(b, plain, 60);
    expect(withKevlar.out).toBe("landed");
    expect(withPlain.out).toBe("landed");
    expect(withKevlar.s.tension).toBeLessThan(withPlain.s.tension);
  });

  it("cần Carbon kéo cá vào bờ nhanh hơn cần tre", () => {
    const carbon = effectsFor({ ...DEFAULT_EQUIPPED, rod: "rod_carbon" });
    const tre = effectsFor(DEFAULT_EQUIPPED);
    const s = newFight(4, 1.2);
    s.reeling = true;
    const before = s.progress;
    stepFight(s, 1, tre);
    const afterTre = s.progress - before;
    s.progress = before;
    stepFight(s, 1, carbon);
    expect(s.progress - before).toBeGreaterThan(afterTre);
  });

  it("lượt câu bắt đầu với dây chùng và cá còn xa bờ", () => {
    const s = newFight(5, 1.6);
    expect(s.tension).toBe(FIGHT_START.tension);
    expect(s.progress).toBe(FIGHT_START.progress);
  });
});

describe("chọn cá", () => {
  it("mồi hương đặc biệt kéo cá hiếm lên rõ rệt", () => {
    const rand = lcg(20261210);
    const count = (e: GearEffects) => {
      let hit = 0;
      for (let i = 0; i < 20000; i++) if (pickFish(e, rand).name === "Cá lăng") hit++;
      return hit;
    };
    const plain = count(BASE_EFFECTS);
    const fragrant = count({ ...BASE_EFFECTS, rareBoost: 0.8 });
    expect(fragrant).toBeGreaterThan(plain);
    expect(plain).toBeGreaterThan(0);
  });

  it("giá cá làm tròn theo kg nhân giá", () => {
    expect(catchValue({ name: "Cá chép", min: 0.5, max: 4, price: 70, power: 1.2, chance: 22 }, 2.12)).toBe(148);
    expect(catchValue({ name: "Cá mè", min: 0.8, max: 5, price: 35, power: 1.1, chance: 18 }, 0.84)).toBe(29);
  });
});
