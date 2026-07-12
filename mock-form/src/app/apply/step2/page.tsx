"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFormData } from "@/lib/formContext";
import { useLocale } from "@/lib/locale";
import { useT } from "@/lib/translations";
import StepNav from "@/components/step-nav";

const KANA_RE = /^[゠-ヿ　]+$/;
const DATE_RE = /^\d{4}\/\d{2}\/\d{2}$/;

export default function Step2() {
  const { data, update } = useFormData();
  const router = useRouter();
  const { locale } = useLocale();
  const t = useT(locale);
  const [form, setForm] = useState({
    fullName: data.fullName,
    fullNameKana: data.fullNameKana,
    birthDate: data.birthDate,
    address: data.address,
    phone: data.phone,
    householdSize: data.householdSize,
  });
  const [error, setError] = useState<string | null>(null);

  const set = (key: keyof typeof form) => (v: string) =>
    setForm((prev) => ({ ...prev, [key]: v }));

  const handleNext = () => {
    // UX上の罠: 具体的にどの項目が問題かを示さず、まとめて一つのエラー文言のみ表示する
    if (!form.fullName || !form.address || !form.phone || !form.householdSize) {
      setError(t.step2.error);
      return;
    }
    // UX上の罠: 英語UIでもラベルは翻訳されるが、実際のバリデーションは
    // 全角カタカナ入力を要求したまま（非日本語話者にとっての典型的な躓き）
    if (!KANA_RE.test(form.fullNameKana)) {
      setError(t.step2.error);
      return;
    }
    if (!DATE_RE.test(form.birthDate)) {
      setError(t.step2.error);
      return;
    }
    update(form);
    router.push("/apply/step3");
  };

  return (
    <div>
      <StepNav current={1} />

      <h1 className="text-lg font-bold text-[#1a3a6b] mb-1">{t.step2.title}</h1>
      {/* UX上の罠: 必須表示の凡例が本文と紛れて目立たない */}
      <p className="text-[10px] text-[#adb5bd] mb-4">{t.step2.legend}</p>

      <div className="bg-white border border-[#dee2e6] p-5 text-sm space-y-4">
        <Field label={t.step2.fullName}>
          <input
            className="border border-[#ced4da] px-2 py-1 w-full text-sm"
            value={form.fullName}
            onChange={(e) => set("fullName")(e.target.value)}
          />
        </Field>

        <Field label={t.step2.fullNameKana}>
          {/* UX上の罠: 全角カタカナで入力する必要があることが事前に説明されていない */}
          <input
            className="border border-[#ced4da] px-2 py-1 w-full text-sm"
            value={form.fullNameKana}
            onChange={(e) => set("fullNameKana")(e.target.value)}
          />
        </Field>

        <Field label={t.step2.birthDate}>
          {/* UX上の罠: 期待するフォーマット(YYYY/MM/DD)がプレースホルダーにしか書かれていない */}
          <input
            className="border border-[#ced4da] px-2 py-1 w-full text-sm"
            placeholder={t.step2.birthDatePlaceholder}
            value={form.birthDate}
            onChange={(e) => set("birthDate")(e.target.value)}
          />
        </Field>

        <Field label={t.step2.address}>
          <input
            className="border border-[#ced4da] px-2 py-1 w-full text-sm"
            value={form.address}
            onChange={(e) => set("address")(e.target.value)}
          />
        </Field>

        {/* UX上の罠: 「連絡先」が電話番号なのかメールなのか曖昧なラベル */}
        <Field label={t.step2.phone}>
          <input
            className="border border-[#ced4da] px-2 py-1 w-full text-sm"
            value={form.phone}
            onChange={(e) => set("phone")(e.target.value)}
          />
        </Field>

        <Field label={t.step2.householdSize}>
          <input
            type="number"
            className="border border-[#ced4da] px-2 py-1 w-24 text-sm"
            value={form.householdSize}
            onChange={(e) => set("householdSize")(e.target.value)}
          />
        </Field>

        {error && <p className="text-[#b3282d] text-xs">{error}</p>}
      </div>

      <div className="flex justify-between items-center mt-4">
        <Link href="/apply/step1" className="text-xs text-[#1a5fb4] underline">
          {t.common.backToPrev}
        </Link>
        <button
          onClick={handleNext}
          className="text-[#1a5fb4] underline text-sm bg-transparent"
        >
          {t.common.next}
        </button>
      </div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-[11px] text-[#495057] mb-1">{label}</label>
      {children}
    </div>
  );
}
