"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";

export type ApplicationData = {
  requirementsAcked: string[];
  fullName: string;
  fullNameKana: string;
  birthDate: string;
  address: string;
  phone: string;
  householdSize: string;
  attachmentNames: string[];
};

const emptyData: ApplicationData = {
  requirementsAcked: [],
  fullName: "",
  fullNameKana: "",
  birthDate: "",
  address: "",
  phone: "",
  householdSize: "",
  attachmentNames: [],
};

const STORAGE_KEY = "kurashi-shien-application";
const FAST_KEY = "kurashi-shien-fast-session";

// 通常は20分。UX調査を短時間で行えるよう ?fast=1 で15秒に短縮できる。
const NORMAL_TIMEOUT_MS = 20 * 60 * 1000;
const FAST_TIMEOUT_MS = 15 * 1000;

type FormContextValue = {
  data: ApplicationData;
  update: (patch: Partial<ApplicationData>) => void;
  reset: () => void;
  sessionExpired: boolean;
  dismissExpiry: () => void;
};

const FormContext = createContext<FormContextValue | null>(null);

export function FormProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [data, setData] = useState<ApplicationData>(emptyData);
  const [sessionExpired, setSessionExpired] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const saved = window.sessionStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        // sessionStorage(ブラウザ専用API)からの復元のためuseEffectで行う
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setData(JSON.parse(saved));
      } catch {
        // 壊れたデータは無視
      }
    }
  }, []);

  const timeoutMs =
    typeof window !== "undefined" &&
    window.sessionStorage.getItem(FAST_KEY) === "1"
      ? FAST_TIMEOUT_MS
      : NORMAL_TIMEOUT_MS;

  const resetTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setSessionExpired(true);
    }, timeoutMs);
  }, [timeoutMs]);

  useEffect(() => {
    resetTimer();
    const events = ["mousedown", "keydown", "touchstart"];
    const handler = () => resetTimer();
    events.forEach((e) => window.addEventListener(e, handler));
    return () => {
      events.forEach((e) => window.removeEventListener(e, handler));
      if (timerRef.current) clearTimeout(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const update = useCallback((patch: Partial<ApplicationData>) => {
    setData((prev) => {
      const next = { ...prev, ...patch };
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    setData(emptyData);
    window.sessionStorage.removeItem(STORAGE_KEY);
  }, []);

  const dismissExpiry = useCallback(() => {
    setSessionExpired(false);
    reset();
    router.push("/");
  }, [reset, router]);

  return (
    <FormContext.Provider
      value={{ data, update, reset, sessionExpired, dismissExpiry }}
    >
      {children}
    </FormContext.Provider>
  );
}

export function useFormData() {
  const ctx = useContext(FormContext);
  if (!ctx) throw new Error("useFormData must be used within FormProvider");
  return ctx;
}

export function markFastSession() {
  window.sessionStorage.setItem(FAST_KEY, "1");
}
