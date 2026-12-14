"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";

import { Toaster } from "@/components/ui/sonner";
import { getBrowserSupabase } from "@/lib/supabase/browser";

export type Language = "ar" | "en";

export type AppSession = {
  user: User | null;
  language: Language;
  setLanguage: (language: Language) => void;
  dark: boolean;
  setDark: (dark: boolean) => void;
};

const Context = createContext<AppSession>({
  user: null,
  language: "ar",
  setLanguage: () => {},
  dark: false,
  setDark: () => {},
});

export function PlatformProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [language, setLanguageState] = useState<Language>("ar");
  const [dark, setDarkState] = useState(false);

  useEffect(() => {
    const storedLanguage = window.localStorage.getItem("ruya-language");
    if (storedLanguage === "ar" || storedLanguage === "en") {
      setLanguageState(storedLanguage);
    }
    setDarkState(window.localStorage.getItem("ruya-theme") === "dark");
  }, []);

  useEffect(() => {
    const supabase = getBrowserSupabase();
    let mounted = true;

    void supabase.auth.getUser().then(({ data }) => {
      if (mounted) setUser(data.user);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") {
        return;
      }
      setUser(session?.user ?? null);
      router.refresh();
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [router]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    document.documentElement.classList.toggle("dark", dark);
  }, [language, dark]);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    window.localStorage.setItem("ruya-language", next);
  }, []);

  const setDark = useCallback((next: boolean) => {
    setDarkState(next);
    window.localStorage.setItem("ruya-theme", next ? "dark" : "light");
  }, []);

  const value = useMemo(
    () => ({ user, language, setLanguage, dark, setDark }),
    [user, language, setLanguage, dark, setDark],
  );

  return (
    <Context.Provider value={value}>
      {children}
      <Toaster richColors position="bottom-left" />
    </Context.Provider>
  );
}

export const usePlatform = () => useContext(Context);

export function useText() {
  const { language } = usePlatform();
  return useCallback((ar: string, en: string) => (language === "ar" ? ar : en), [language]);
}
