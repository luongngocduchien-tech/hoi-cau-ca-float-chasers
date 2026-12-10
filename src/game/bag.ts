// Túi đồ của người chơi: tiền, đồ đã mua, đồ đang lắp.
// Người đã đăng nhập: lưu trên Lovable Cloud. Người chơi chưa đăng nhập: lưu trên máy này.
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { defaultEquipped, defaultOwned, fallbackTackle, type Tackle } from "./tackle";

export type Bag = {
  money: number;
  owned: string[];
  equipped: Record<string, string>;
};

const KEY = "hoi-cau-ca-bag-v2";
const SEED_TACKLE = fallbackTackle();

export const START_BAG: Bag = {
  money: 500,
  owned: defaultOwned(SEED_TACKLE),
  equipped: defaultEquipped(SEED_TACKLE),
};

function isRecord(v: unknown): v is Record<string, string> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function readLocal(): Bag {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...START_BAG, owned: [...START_BAG.owned], equipped: { ...START_BAG.equipped } };
    const parsed = JSON.parse(raw) as Partial<Bag>;
    return {
      money: typeof parsed.money === "number" ? parsed.money : START_BAG.money,
      owned: Array.isArray(parsed.owned) && parsed.owned.length ? parsed.owned : [...START_BAG.owned],
      equipped: isRecord(parsed.equipped) ? { ...START_BAG.equipped, ...parsed.equipped } : { ...START_BAG.equipped },
    };
  } catch {
    return { ...START_BAG, owned: [...START_BAG.owned], equipped: { ...START_BAG.equipped } };
  }
}

function writeLocal(bag: Bag) {
  try {
    localStorage.setItem(KEY, JSON.stringify(bag));
  } catch {
    // trình duyệt chặn bộ nhớ tạm thì bỏ qua, game vẫn chơi được
  }
}

/** Đọc túi đồ của người đang đăng nhập. */
export async function loadCloudBag(userId: string): Promise<Bag> {
  const { data, error } = await supabase.from("player_state").select("*").eq("user_id", userId).maybeSingle();
  if (error || !data) return readLocal();
  const equipped = isRecord(data.equipped) ? (data.equipped as Record<string, string>) : {};
  return {
    money: typeof data.money === "number" ? data.money : START_BAG.money,
    owned: Array.isArray(data.owned_gear) && data.owned_gear.length ? data.owned_gear : [...START_BAG.owned],
    equipped: { ...START_BAG.equipped, ...equipped },
  };
}

/** Ghi túi đồ lên máy chủ, đồng thời giữ bản trên máy này. */
export async function saveCloudBag(userId: string, bag: Bag): Promise<void> {
  writeLocal(bag);
  await supabase.from("player_state").upsert({
    user_id: userId,
    money: bag.money,
    owned_gear: bag.owned,
    equipped: bag.equipped,
    updated_at: new Date().toISOString(),
  });
}

export type BagApi = {
  bag: Bag;
  setBag: (next: Bag) => void;
  /** true khi túi đồ đang đọc từ máy chủ. */
  cloud: boolean;
};

export function useBag(userId: string | null): BagApi {
  const [bag, setBagState] = useState<Bag>(() => readLocal());
  const [cloud, setCloud] = useState(false);

  useEffect(() => {
    if (!userId) {
      setCloud(false);
      setBagState(readLocal());
      return;
    }
    let alive = true;
    void loadCloudBag(userId).then((b) => {
      if (!alive) return;
      setBagState(b);
      setCloud(true);
    });
    return () => {
      alive = false;
    };
  }, [userId]);

  const setBag = (next: Bag) => {
    setBagState(next);
    if (userId) void saveCloudBag(userId, next);
    else writeLocal(next);
  };

  return { bag, setBag, cloud };
}

/** Mua một món; trả về túi đồ mới nếu đủ tiền và chưa sở hữu. */
export function buy(bag: Bag, item: Tackle): Bag | null {
  if (bag.owned.includes(item.id)) return null;
  if (bag.money < item.price) return null;
  return {
    money: bag.money - item.price,
    owned: [...bag.owned, item.id],
    equipped: { ...bag.equipped, [item.slot]: item.id },
  };
}

/** Lắp món đã sở hữu vào đúng khe. */
export function equip(bag: Bag, item: Tackle): Bag | null {
  if (!bag.owned.includes(item.id)) return null;
  if (bag.equipped[item.slot] === item.id) return null;
  return { ...bag, equipped: { ...bag.equipped, [item.slot]: item.id } };
}
