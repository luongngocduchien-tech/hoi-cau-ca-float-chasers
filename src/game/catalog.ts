// Đọc danh mục thật từ máy chủ: hồ câu, loài cá, vật tư, số cá đã thả.
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { fallbackLakes, fallbackSpecies, fallbackTackle, type Lake, type Species, type StockRow, type Tackle } from "./tackle";

function num(v: unknown, d = 0): number {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim() !== "") {
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  return d;
}

export function useLakes() {
  return useQuery({
    queryKey: ["lakes"],
    queryFn: async (): Promise<Lake[]> => {
      const { data, error } = await supabase.from("lakes").select("*").order("sort_order");
      if (error || !data || data.length === 0) return fallbackLakes();
      return data.map((r) => ({
        id: r.id,
        name: r.name,
        capacity: num(r.capacity, 12500),
        stocked: num(r.stocked),
        enabled: r.enabled !== false,
        sort_order: num(r.sort_order),
      }));
    },
  });
}

export function useSpecies() {
  return useQuery({
    queryKey: ["species"],
    queryFn: async (): Promise<Species[]> => {
      const { data, error } = await supabase.from("fish_species").select("*").order("sort_order");
      if (error || !data || data.length === 0) return fallbackSpecies();
      return data.map((r) => ({
        id: r.id,
        name: r.name,
        min_kg: num(r.min_kg, 0.2),
        max_kg: num(r.max_kg, 1.2),
        price: num(r.price, 45),
        power: num(r.power, 0.8),
        chance: num(r.chance, 10),
        points: num(r.points, 1),
        enabled: r.enabled !== false,
        sort_order: num(r.sort_order),
      }));
    },
  });
}

export function useTackle() {
  return useQuery({
    queryKey: ["tackle"],
    queryFn: async (): Promise<Tackle[]> => {
      const { data, error } = await supabase.from("tackle_items").select("*").order("sort_order");
      if (error || !data || data.length === 0) return fallbackTackle();
      return data.map((r) => ({
        id: r.id,
        slot: r.slot,
        name: r.name,
        price: num(r.price),
        blurb: r.blurb ?? "",
        progress_rate: num(r.progress_rate, 1),
        tension_rate: num(r.tension_rate, 1),
        bite_window: num(r.bite_window, 1.4),
        rare_boost: num(r.rare_boost),
        enabled: r.enabled !== false,
        sort_order: num(r.sort_order),
      }));
    },
  });
}

export function useLakeStock() {
  return useQuery({
    queryKey: ["lake-stock"],
    queryFn: async (): Promise<StockRow[]> => {
      const { data, error } = await supabase.from("lake_stock").select("lake_id, species_id, quantity");
      if (error || !data) return [];
      return data.map((r) => ({ lake_id: r.lake_id, species_id: r.species_id, quantity: num(r.quantity) }));
    },
  });
}
