import { useEffect, useState, type ReactNode } from "react";

/** Chỉ hiện nội dung sau khi trình duyệt đã nạp xong — dùng cho cảnh 3D. */
export function ClientOnly({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return ready ? <>{children}</> : null;
}
