import { useState } from "react";
import type { OAuthProvider } from "@lovable.dev/cloud-auth-js";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { lovable } from "@/integrations/lovable";
import { Button } from "@/components/ui/button";

// Màu và logo theo đúng hướng dẫn nhận diện của Google cho nút "Continue with Google".
const GOOGLE_THEME = { background: "#131314", borderColor: "#8E918F", color: "#E3E3E3" };

function GoogleMark() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={18}
      height={18}
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H.29v3.09C2.26 21.3 6.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H.29v3.09C-.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

type Props = {
  onSignedIn: () => void;
  onClose: () => void;
};

export default function SignInPanel({ onSignedIn, onClose }: Props) {
  const [busy, setBusy] = useState<OAuthProvider | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const go = async (provider: OAuthProvider) => {
    setBusy(provider);
    setNote(null);
    const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin });
    if (result.error) {
      setBusy(null);
      setNote("Đăng nhập không được, bạn thử lại nhé.");
      return;
    }
    if (result.redirected) return;
    setBusy(null);
    onSignedIn();
  };

  const theme = {
    backgroundColor: GOOGLE_THEME.background,
    borderColor: GOOGLE_THEME.borderColor,
    color: GOOGLE_THEME.color,
    paddingLeft: 12,
    paddingRight: 12,
    gap: 10,
  } as const;

  return (
    <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 text-card-foreground">
      <h2 className="text-xl font-bold">Đăng nhập vào hội</h2>
      <p className="mt-1 mb-4 text-sm text-muted-foreground">
        Đăng nhập để nhắn tin với mọi người, lên bảng xếp hạng và giữ túi đồ câu của mình.
      </p>

      <div className="flex flex-col gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={busy !== null}
          onClick={() => void go("google")}
          className="w-full justify-center font-medium"
          style={theme}
        >
          <GoogleMark />
          Tiếp tục với Google
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={busy !== null}
          onClick={() => void go("lovable")}
          className="w-full justify-center font-medium"
          style={theme}
        >
          <LovableMark width={18} height={18} />
          Tiếp tục với Lovable
        </Button>
      </div>

      {note && <p className="mt-3 text-sm text-destructive">{note}</p>}

      <button onClick={onClose} className={`${"mt-4 w-full rounded-lg border border-border bg-card/80 px-3 py-1.5 text-sm hover:bg-secondary"}`}>
        Để sau
      </button>
    </div>
  );
}
