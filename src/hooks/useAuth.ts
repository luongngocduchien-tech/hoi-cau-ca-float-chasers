import { useEffect, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

/** Tên hiển thị của người chơi: lấy từ hồ sơ đăng nhập, nếu không có thì dùng địa chỉ thư. */
export function displayNameOf(user: User | null | undefined): string {
  if (!user) return "";
  const meta = user.user_metadata as Record<string, unknown>;
  const fromMeta = meta["full_name"] ?? meta["name"] ?? meta["user_name"];
  if (typeof fromMeta === "string" && fromMeta.trim()) return fromMeta.trim().slice(0, 40);
  const email = user.email ?? "";
  return email ? email.split("@")[0]!.slice(0, 40) : "Bạn câu";
}

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      setSession(data.session);
      setReady(true);
    });
    const sub = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setReady(true);
    });
    return () => {
      alive = false;
      sub.data.subscription.unsubscribe();
    };
  }, []);

  return {
    session,
    ready,
    user: session?.user ?? null,
    userId: session?.user.id ?? null,
    displayName: displayNameOf(session?.user),
  };
}
