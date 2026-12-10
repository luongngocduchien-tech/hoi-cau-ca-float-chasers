import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Angler } from "@/game/presence";

type Props = {
  userId: string | null;
  displayName: string;
  others: Angler[];
  onSignIn: () => void;
  onClose: () => void;
};

const MAX_LEN = 300;

export default function CommunityPanel({ userId, displayName, others, onSignIn, onClose }: Props) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const chat = useQuery({
    queryKey: ["chat"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("chat_messages")
        .select("display_name, body, created_at")
        .order("created_at", { ascending: false })
        .limit(60);
      if (error) throw error;
      return (data ?? []).slice().reverse();
    },
  });

  const board = useQuery({
    queryKey: ["leaderboard"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("catches")
        .select("display_name, fish_name, kg, value, created_at")
        .order("kg", { ascending: false })
        .limit(10);
      if (error) throw error;
      return data ?? [];
    },
  });

  useEffect(() => {
    const channel = supabase
      .channel(`chat-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "chat_messages" }, () => {
        queryClient.invalidateQueries({ queryKey: ["chat"] });
      })
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "catches" }, () => {
        queryClient.invalidateQueries({ queryKey: ["leaderboard"] });
      })
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [queryClient]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [chat.data]);

  const messages = useMemo(() => chat.data ?? [], [chat.data]);

  const send = async () => {
    const body = draft.trim().slice(0, MAX_LEN);
    if (!body || !userId) return;
    setSending(true);
    setNote(null);
    const { error } = await supabase
      .from("chat_messages")
      .insert({ user_id: userId, display_name: displayName || "Bạn câu", body });
    setSending(false);
    if (error) {
      setNote("Gửi không được, thử lại nhé.");
      return;
    }
    setDraft("");
    void queryClient.invalidateQueries({ queryKey: ["chat"] });
  };

  return (
    <div className="flex w-full max-w-3xl flex-col gap-4 rounded-2xl border border-border bg-card p-6 text-card-foreground md:flex-row">
      <div className="flex-1">
        <h2 className="text-xl font-bold">🏆 Bảng xếp hạng</h2>
        <p className="mb-2 text-xs text-muted-foreground">Con cá to nhất của hội.</p>
        {board.isPending ? (
          <p className="text-sm text-muted-foreground">Đang tải…</p>
        ) : board.data && board.data.length ? (
          <ol className="space-y-1 text-sm">
            {board.data.map((row, i) => (
              <li key={`${row.display_name}-${row.created_at}-${i}`} className="flex justify-between gap-3">
                <span className="truncate">
                  <b className="text-gold">{i + 1}.</b> {row.display_name} · {row.fish_name}
                </span>
                <span className="shrink-0 font-semibold">
                  {Number(row.kg).toFixed(2)} kg · {row.value}k
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-sm text-muted-foreground">Chưa có ai câu được con nào. Bạn sẽ là người đầu tiên!</p>
        )}

        <h3 className="mt-4 text-sm font-bold uppercase tracking-wide text-muted-foreground">Đang ngồi câu</h3>
        <p className="text-sm">
          {others.length ? others.map((o) => `${o.name}${o.fishing ? " 🎣" : ""}`).join(" · ") : "Chỉ có mình bạn ở hồ."}
        </p>
      </div>

      <div className="flex w-full flex-col md:w-80">
        <h2 className="text-xl font-bold">💬 Trò chuyện</h2>
        <div ref={listRef} className="mt-2 max-h-56 flex-1 space-y-1.5 overflow-auto rounded-xl border border-border bg-muted/40 p-3 text-sm">
          {chat.isPending ? (
            <p className="text-muted-foreground">Đang tải…</p>
          ) : messages.length ? (
            messages.map((m, i) => (
              <div key={`${m.created_at}-${i}`}>
                <b className="text-primary">{m.display_name}:</b> <span className="break-words">{m.body}</span>
              </div>
            ))
          ) : (
            <p className="text-muted-foreground">Chưa có tin nhắn nào.</p>
          )}
        </div>

        {userId ? (
          <div className="mt-2 flex gap-2">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value.slice(0, MAX_LEN))}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void send();
                }
              }}
              placeholder="Nhắn với hội…"
              className="min-w-0 flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
            />
            <button
              onClick={() => void send()}
              disabled={sending || !draft.trim()}
              className="shrink-0 rounded-lg bg-primary px-3 py-2 text-sm font-bold text-primary-foreground disabled:opacity-40"
            >
              Gửi
            </button>
          </div>
        ) : (
          <button
            onClick={onSignIn}
            className="mt-2 rounded-lg border border-border bg-card/80 px-3 py-2 text-sm hover:bg-secondary"
          >
            Đăng nhập để nhắn với hội
          </button>
        )}
        {note && <p className="mt-1 text-xs text-destructive">{note}</p>}
      </div>

      <button onClick={onClose} className="absolute right-4 top-4 text-xs text-muted-foreground hover:text-foreground">
        Đóng
      </button>
    </div>
  );
}
