"use client";

import { useLocale } from "@/lib/locale";
import { useT } from "@/lib/translations";

const MARKS = ["①", "②", "③", "④"];

export default function StepNav({ current }: { current: number }) {
  const { locale } = useLocale();
  const t = useT(locale);

  return (
    <ol className="flex text-[11px] text-[#495057] mb-6 gap-1">
      {t.steps.map((label, i) => (
        <li key={label} className="flex gap-1">
          <span className={i === current ? "font-bold text-[#1a3a6b]" : ""}>
            {MARKS[i]} {label}
          </span>
          {i < t.steps.length - 1 && <span>&gt;</span>}
        </li>
      ))}
    </ol>
  );
}
