"use client";

import { LocaleProvider, useLocale } from "@/lib/locale";
import { useT } from "@/lib/translations";

function Chrome({ children }: { children: React.ReactNode }) {
  const { locale, setLocale } = useLocale();
  const t = useT(locale);

  return (
    <>
      <div className="bg-[#b3282d] text-white text-xs text-center py-1 px-2">
        {t.banner}
      </div>
      <header className="bg-[#1a3a6b] text-white">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-white/90 flex items-center justify-center text-[#1a3a6b] font-bold text-sm shrink-0">
            暮
          </div>
          <div className="flex-1">
            <p className="text-[11px] leading-none opacity-80">{t.header.org}</p>
            <p className="text-sm font-bold leading-tight">{t.header.title}</p>
          </div>
          <button
            type="button"
            onClick={() => setLocale(locale === "ja" ? "en" : "ja")}
            className="text-xs border border-white/40 rounded px-2 py-1 shrink-0"
          >
            {t.common.langToggle}
          </button>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="bg-[#e9ecef] text-[10px] text-[#495057] py-6 mt-12">
        <div className="max-w-5xl mx-auto px-4">
          <p>{t.footer.line1}</p>
          <p>{t.footer.line2}</p>
        </div>
      </footer>
    </>
  );
}

export default function ChromeShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <LocaleProvider>
      <Chrome>{children}</Chrome>
    </LocaleProvider>
  );
}
