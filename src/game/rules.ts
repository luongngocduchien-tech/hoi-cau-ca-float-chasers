// Quy tắc trò chơi Hội Câu Cá: giống cá, lực kéo, độ căng dây, kết quả một lượt câu.
// Module thuần TypeScript: không React, không DOM, chạy được cả trên server lẫn trình duyệt.

export type Phase = "idle" | "waiting" | "bite" | "fight" | "result";

export type Fish = {
  name: string;
  min: number;
  max: number;
  price: number;
  power: number;
  chance: number;
};

export const FISH: Fish[] = [
  { name: "Cá rô phi", min: 0.2, max: 1.2, price: 45, power: 0.8, chance: 30 },
  { name: "Cá chép", min: 0.5, max: 4, price: 70, power: 1.2, chance: 22 },
  { name: "Cá trắm cỏ", min: 1, max: 8, price: 60, power: 1.6, chance: 15 },
  { name: "Cá mè", min: 0.8, max: 5, price: 35, power: 1.1, chance: 18 },
  { name: "Cá diếc", min: 0.1, max: 0.6, price: 80, power: 0.6, chance: 12 },
  { name: "Cá lăng", min: 2, max: 12, price: 150, power: 2.2, chance: 3 },
];

/** Hiệu ứng của đồ câu lên lượt câu. */
export type GearEffects = {
  /** Tốc độ kéo cá vào bờ (lớn hơn = nhanh hơn). */
  progressRate: number;
  /** Tốc độ dây căng ra (nhỏ hơn = khó đứt hơn). */
  tensionRate: number;
  /** Số giây được giật cần khi phao chìm. */
  biteWindow: number;
  /** 0..1 — mồi ngon kéo thêm cá hiếm. */
  rareBoost: number;
};

export const BASE_EFFECTS: GearEffects = {
  progressRate: 1,
  tensionRate: 1,
  biteWindow: 1.4,
  rareBoost: 0,
};

/** Số giây chờ cá ăn mồi sau khi quăng cần. */
export function biteDelay(rand: () => number = Math.random): number {
  return 2 + rand() * 6;
}

/** Chọn loài cá theo tỉ lệ, mồi ngon (rareBoost) nghiêng về cá hiếm. */
export function pickFish(e: GearEffects = BASE_EFFECTS, rand: () => number = Math.random): Fish {
  const weights = FISH.map((f) => f.chance * (1 + e.rareBoost * ((30 - f.chance) / 30)));
  const total = weights.reduce((a, b) => a + b, 0);
  let r = rand() * total;
  for (let i = 0; i < FISH.length; i++) {
    r -= weights[i] ?? 0;
    if (r <= 0) return FISH[i] ?? FISH[0]!;
  }
  return FISH[FISH.length - 1]!;
}

export type FightState = {
  /** Thời gian đã trôi qua của lượt câu, dùng cho nhịp giãy của cá. */
  t: number;
  /** 0..1 — dây căng dần, 1 là đứt. */
  tension: number;
  /** 0..1 — cá cách bờ bao xa, 1 là lên bờ. */
  progress: number;
  /** Đang giữ chuột / giữ Space để kéo. */
  reeling: boolean;
  /** Khối lượng cá đang câu. */
  kg: number;
  /** Sức của loài cá. */
  power: number;
};

export type FightOutcome = "snap" | "escaped" | "landed";

const TENSION_BASE = 0.26;
const TENSION_PULL = 0.2;
/** Trần cho phần lực giãy, để cá lớn không làm đứt dây chỉ sau vài phần mười giây. */
const PULL_CAP = 2.2;
/** Tốc độ dây chùng ra khi nhả tay. */
const RELEASE_RATE = 0.5;
/** Tốc độ cá bơi ra xa khi không kéo. */
const SLACK_RATE = 0.035;
/** Điểm bắt đầu của lượt câu. */
export const FIGHT_START = { tension: 0.3, progress: 0.2 };

export function newFight(kg: number, power: number): FightState {
  return { t: 0, tension: FIGHT_START.tension, progress: FIGHT_START.progress, reeling: false, kg, power };
}

/** Lực cá giãy tại thời điểm hiện tại. */
export function fishPull(s: { t: number; kg: number; power: number }): number {
  return s.power * (0.5 + 0.5 * Math.sin(s.t * 3 + s.kg)) * (0.6 + s.kg / 10);
}

/**
 * Tiến một bước của lượt kéo cá. Trả về kết quả khi lượt câu kết thúc,
 * hoặc null khi vẫn còn đang câu.
 */
export function stepFight(s: FightState, dt: number, e: GearEffects = BASE_EFFECTS): FightOutcome | null {
  const pull = fishPull(s);
  if (s.reeling) {
    s.tension += dt * (TENSION_BASE + Math.min(pull, PULL_CAP) * TENSION_PULL) * e.tensionRate;
    s.progress += (dt * 0.22 * e.progressRate) / (0.55 + s.kg / 14);
  } else {
    s.tension -= dt * RELEASE_RATE;
    s.progress -= dt * SLACK_RATE;
  }
  s.tension = Math.max(0, s.tension);
  s.progress = Math.min(1, Math.max(0, s.progress));
  if (s.tension >= 1) return "snap";
  if (s.progress <= 0) return "escaped";
  if (s.progress >= 1) return "landed";
  return null;
}

/** Giá tiền của một con cá đã câu được. */
export function catchValue(f: Fish, kg: number): number {
  return Math.round(kg * f.price);
}
