// Khe đồ câu và cách món đồ ảnh hưởng tới lượt câu. Module thuần, không gọi máy chủ.
import { BASE_EFFECTS, type GearEffects } from "./rules";
import { LAKES, SPECIES, TACKLE, type LakeSeed, type SpeciesSeed, type TackleSeed } from "./seed";

export type Lake = {
  id: string;
  name: string;
  capacity: number;
  stocked: number;
  enabled: boolean;
  sort_order: number;
};

export type Species = {
  id: string;
  name: string;
  min_kg: number;
  max_kg: number;
  price: number;
  power: number;
  chance: number;
  points: number;
  enabled: boolean;
  sort_order: number;
};

export type Tackle = {
  id: string;
  slot: string;
  name: string;
  price: number;
  blurb: string;
  progress_rate: number;
  tension_rate: number;
  bite_window: number;
  rare_boost: number;
  enabled: boolean;
  sort_order: number;
};

export type StockRow = { lake_id: string; species_id: string; quantity: number };

export const SLOT_ORDER = ["rod", "line", "float", "bait", "hook", "sinker", "net", "accessory"] as const;
export type Slot = (typeof SLOT_ORDER)[number];

export const SLOT_LABEL: Record<string, string> = {
  rod: "Cần",
  line: "Dây",
  float: "Phao",
  bait: "Mồi",
  hook: "Lưỡi câu",
  sinker: "Chì",
  net: "Rọng",
  accessory: "Phụ kiện",
};

/** Dữ liệu mẫu khi chưa đọc được từ máy chủ. */
export function fallbackLakes(): Lake[] {
  return LAKES.map((l: LakeSeed, i) => ({
    id: `seed-lake-${i}`,
    name: l.name,
    capacity: l.capacity,
    stocked: l.stocked,
    enabled: true,
    sort_order: i + 1,
  }));
}

export function fallbackSpecies(): Species[] {
  return SPECIES.map((s: SpeciesSeed, i) => ({ id: `seed-sp-${i}`, ...s, enabled: true, sort_order: i + 1 }));
}

export function fallbackTackle(): Tackle[] {
  return TACKLE.map((t: TackleSeed, i) => ({ id: `seed-tk-${i}`, ...t, enabled: true, sort_order: i + 1 }));
}

/** Mỗi khe đồ đóng góp phần tốt nhất của nó; không món nào làm hỏng món khác. */
export function effectsFrom(equipped: Record<string, string>, tackle: Tackle[]): GearEffects {
  const out: GearEffects = { ...BASE_EFFECTS };
  for (const slot of SLOT_ORDER) {
    const id = equipped[slot];
    if (!id) continue;
    const item = tackle.find((t) => t.id === id && t.enabled);
    if (!item) continue;
    out.progressRate = Math.max(out.progressRate, item.progress_rate);
    out.tensionRate = Math.min(out.tensionRate, item.tension_rate);
    out.biteWindow = Math.max(out.biteWindow, item.bite_window);
    out.rareBoost = Math.max(out.rareBoost, item.rare_boost);
  }
  return out;
}

/** Đồ mặc định của mỗi khe: món rẻ nhất đang bật. */
export function defaultEquipped(tackle: Tackle[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const slot of SLOT_ORDER) {
    const items = tackle
      .filter((t) => t.slot === slot && t.enabled)
      .sort((a, b) => a.price - b.price || a.sort_order - b.sort_order);
    const first = items[0];
    if (first) out[slot] = first.id;
  }
  return out;
}

/** Những món miễn phí người chơi có sẵn. */
export function defaultOwned(tackle: Tackle[]): string[] {
  return tackle.filter((t) => t.price === 0 && t.enabled).map((t) => t.id);
}

export function gearNames(equipped: Record<string, string>, tackle: Tackle[]): string {
  return SLOT_ORDER.map((slot) => tackle.find((t) => t.id === equipped[slot])?.name)
    .filter((n): n is string => Boolean(n))
    .join(" · ");
}

/** Sửa túi đồ cho khớp với danh mục thật: món không còn trong danh mục sẽ bị thay. */
export function normalizeBag(
  bag: { money: number; owned: string[]; equipped: Record<string, string> },
  tackle: Tackle[],
): { money: number; owned: string[]; equipped: Record<string, string> } {
  const ids = new Set(tackle.map((t) => t.id));
  const owned = bag.owned.filter((id) => ids.has(id));
  const base = { ...bag, owned: owned.length ? owned : defaultOwned(tackle) };
  const def = defaultEquipped(tackle);
  const equipped: Record<string, string> = {};
  for (const slot of SLOT_ORDER) {
    const current = base.equipped[slot];
    equipped[slot] = current && ids.has(current) ? current : (def[slot] ?? "");
  }
  return { ...base, equipped };
}

/** Loài cá đang có trong hồ, theo số lượng đã thả. */
export function speciesForLake(lakeId: string, stock: StockRow[], species: Species[]): Species[] {
  const available = species.filter((s) => s.enabled);
  const perLake = stock.filter((r) => r.lake_id === lakeId && r.quantity > 0);
  if (perLake.length === 0) return available;
  const ids = new Set(perLake.map((r) => r.species_id));
  const mixed = available.filter((s) => ids.has(s.id));
  return mixed.length ? mixed : available;
}
