import { useCallback, useEffect, useRef, useState } from "react";
import { request, toApiError, type PageMeta } from "@/lib/api";

/** An expired login goes back to the login page. Other errors return a message to show. */
export function adminError(failure: unknown) {
  const error = toApiError(failure);
  if (error.code === 401) window.location.assign("/admin/login");
  return error;
}

/** Load admin data, reload it on demand, and refresh when the owner returns to the tab. */
export function useAdminData<T>(path: string) {
  const [result, setResult] = useState<{ data: T; meta: PageMeta | null } | null>(null);
  const [error, setError] = useState("");
  const latest = useRef(path);

  const reload = useCallback(async () => {
    latest.current = path;
    try {
      const next = await request<T>(path);
      if (latest.current !== path) return; // a newer filter was chosen meanwhile
      setResult(next);
      setError("");
    } catch (failure) {
      if (latest.current === path) setError(adminError(failure).message);
    }
  }, [path]);

  useEffect(() => {
    reload();
    window.addEventListener("focus", reload);
    return () => window.removeEventListener("focus", reload);
  }, [reload]);

  return { data: result?.data, meta: result?.meta, error, reload };
}
