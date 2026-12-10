// "Ai đang ngồi câu bên hồ" — dùng kênh hiện diện của Lovable Cloud, không cần bảng dữ liệu.
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type Angler = { name: string; fishing: boolean };

export function useLakePresence(name: string | null, fishing: boolean) {
  const [others, setOthers] = useState<Angler[]>([]);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const fishingRef = useRef(fishing);
  fishingRef.current = fishing;

  useEffect(() => {
    if (!name) {
      setOthers([]);
      return;
    }
    const channel = supabase.channel("lake");
    channelRef.current = channel;
    channel.on("presence", { event: "sync" }, () => {
      const state = channel.presenceState();
      const list: Angler[] = [];
      for (const group of Object.values(state)) {
        for (const raw of group) {
          const meta = raw as Record<string, unknown>;
          list.push({
            name: typeof meta["name"] === "string" ? meta["name"] : "Bạn câu",
            fishing: Boolean(meta["fishing"]),
          });
        }
      }
      setOthers(list);
    });
    channel.subscribe((status) => {
      if (status === "SUBSCRIBED") void channel.track({ name, fishing: fishingRef.current });
    });
    return () => {
      channelRef.current = null;
      void supabase.removeChannel(channel);
    };
  }, [name]);

  useEffect(() => {
    if (!name) return;
    void channelRef.current?.track({ name, fishing });
  }, [name, fishing]);

  return others;
}
