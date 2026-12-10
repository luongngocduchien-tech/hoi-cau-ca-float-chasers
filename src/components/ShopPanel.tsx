import { useMemo } from "react";
import { GEAR, SLOT_LABEL, type GearSlot } from "@/game/gear";
import type { Bag } from "@/game/bag";

type Props = {
  bag: Bag;
  cloud: boolean;
  onBuy: (id: string) => void;
  onEquip: (id: string) => void;
  onClose: () => void;
};

const SLOTS: GearSlot[] = ["rod", "line", "float", "bait"];

export default function ShopPanel({ bag, cloud, onBuy, onEquip, onClose }: Props) {
  const bySlot = useMemo(
    () => SLOTS.map((slot) => ({ slot, items: GEAR.filter((g) => g.slot === slot) })),
    [],
  );

  return (
    <div className="w-full max-w-2xl rounded-2xl border border-border bg-card p-6 text-card-foreground">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">🛒 Cửa hàng đồ câu</h2>
          <p className="text-sm text-muted-foreground">
            Bán cá lấy tiền rồi mua đồ. Đồ xịn kéo cá nhanh hơn, dây dai hơn, phao nhạy hơn, mồi ngon kéo cá hiếm.
          </p>
        </div>
        <div className="shrink-0 rounded-lg border border-border bg-muted px-3 py-1.5 text-sm font-bold text-gold">
          💰 {bag.money}k
        </div>
      </div>

      {!cloud && (
        <p className="mb-4 rounded-lg border border-border bg-muted px-3 py-2 text-xs text-muted-foreground">
          Đang đăng nhập: đồ mua được lưu trên máy này. Đăng nhập để giữ túi đồ trên mọi thiết bị.
        </p>
      )}

      <div className="max-h-[55vh] space-y-5 overflow-auto pr-1">
        {bySlot.map(({ slot, items }) => (
          <section key={slot}>
            <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-muted-foreground">{SLOT_LABEL[slot]}</h3>
            <ul className="grid gap-2 sm:grid-cols-3">
              {items.map((item) => {
                const owned = bag.owned.includes(item.id);
                const equipped = bag.equipped[slot] === item.id;
                const canBuy = !owned && bag.money >= item.price;
                return (
                  <li
                    key={item.id}
                    className={`flex flex-col gap-2 rounded-xl border p-3 text-sm ${
                      equipped ? "border-primary bg-primary/10" : "border-border bg-muted/40"
                    }`}
                  >
                    <div className="font-semibold leading-tight">{item.name}</div>
                    <div className="min-h-10 text-xs text-muted-foreground">{item.desc}</div>
                    <div className="mt-auto flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-gold">{item.price === 0 ? "Miễn phí" : `${item.price}k`}</span>
                      {equipped ? (
                        <span className="text-xs font-semibold text-primary">Đang dùng</span>
                      ) : owned ? (
                        <button
                          onClick={() => onEquip(item.id)}
                          className="rounded-lg border border-border bg-card px-2.5 py-1 text-xs hover:bg-secondary"
                        >
                          Lắp
                        </button>
                      ) : (
                        <button
                          onClick={() => onBuy(item.id)}
                          disabled={!canBuy}
                          className="rounded-lg bg-primary px-2.5 py-1 text-xs font-bold text-primary-foreground disabled:opacity-40"
                        >
                          Mua
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      <div className="mt-5 flex justify-end">
        <button
          onClick={onClose}
          className="rounded-lg border border-border bg-card/80 px-3 py-1.5 text-sm hover:bg-secondary"
        >
          Đóng
        </button>
      </div>
    </div>
  );
}
