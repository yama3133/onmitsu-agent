"use client";

import { FormProvider, useFormData } from "@/lib/formContext";
import { useLocale } from "@/lib/locale";
import { useT } from "@/lib/translations";

function SessionExpiryOverlay() {
  const { sessionExpired, dismissExpiry } = useFormData();
  const { locale } = useLocale();
  const t = useT(locale);
  if (!sessionExpired) return null;
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white max-w-sm w-full p-6 text-sm">
        <p className="mb-4">{t.sessionExpired.message}</p>
        <button
          onClick={dismissExpiry}
          className="bg-[#1a3a6b] text-white text-xs px-4 py-2"
        >
          {t.sessionExpired.ok}
        </button>
      </div>
    </div>
  );
}

export default function ApplyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <FormProvider>
      <div className="max-w-5xl mx-auto px-4 py-8">{children}</div>
      <SessionExpiryOverlay />
    </FormProvider>
  );
}
