"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFormData, markFastSession } from "@/lib/formContext";
import { useLocale } from "@/lib/locale";
import { useT } from "@/lib/translations";
import StepNav from "@/components/step-nav";

const REQUIREMENT_IDS = ["resident", "child", "income"] as const;

export default function Step1() {
  const { data, update } = useFormData();
  const router = useRouter();
  const { locale } = useLocale();
  const t = useT(locale);
  const [checked, setChecked] = useState<string[]>(data.requirementsAcked);
  const [showError, setShowError] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("fast") === "1") {
      markFastSession();
    }
  }, []);

  const toggle = (id: string) => {
    setChecked((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleNext = () => {
    if (checked.length < REQUIREMENT_IDS.length) {
      // UX上の罠: どの項目が未チェックか具体的に示さない
      setShowError(true);
      return;
    }
    update({ requirementsAcked: checked });
    router.push("/apply/step2");
  };

  return (
    <div>
      <StepNav current={0} />

      <h1 className="text-lg font-bold text-[#1a3a6b] mb-4">{t.step1.title}</h1>

      <div className="bg-white border border-[#dee2e6] p-5 text-sm mb-4">
        <p className="mb-4 text-[#495057]">{t.step1.intro}</p>
        {/* UX上の罠: 「必須」の表示が非常に控えめ（色だけで識別、テキストが小さい） */}
        <ul className="space-y-3">
          {REQUIREMENT_IDS.map((id, i) => (
            <li key={id} className="flex items-start gap-2">
              <input
                id={id}
                type="checkbox"
                checked={checked.includes(id)}
                onChange={() => toggle(id)}
                className="mt-1"
              />
              <label htmlFor={id} className="flex-1">
                {t.step1.requirements[i]}
                <span className="text-[#adb5bd] text-[10px] ml-1">
                  {t.common.required}
                </span>
              </label>
            </li>
          ))}
        </ul>

        {showError && (
          <p className="text-[#b3282d] text-xs mt-4">{t.step1.error}</p>
        )}
      </div>

      <div className="flex justify-between items-center">
        <Link href="/" className="text-xs text-[#1a5fb4] underline">
          {t.common.backToTop}
        </Link>
        {/* UX上の罠: 主要な進む操作がボタンではなくテキストリンクに見える体裁 */}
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
