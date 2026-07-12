"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLocale } from "@/lib/locale";
import { useT } from "@/lib/translations";

function generateApplicationNumber() {
  const now = Date.now().toString().slice(-8);
  return `KS-${now}`;
}

export default function Complete() {
  const { locale } = useLocale();
  const t = useT(locale);
  const [appNo, setAppNo] = useState("");

  useEffect(() => {
    // Date.now()依存のためSSRとの値の不一致を避け、マウント後にのみ生成する
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAppNo(generateApplicationNumber());
  }, []);

  return (
    <div>
      <h1 className="text-lg font-bold text-[#1a3a6b] mb-4">{t.complete.title}</h1>

      <div className="bg-white border border-[#dee2e6] p-5 text-sm space-y-4">
        <p>{t.complete.body}</p>
        {/* UX上の罠: 控えるべき申請番号が非常に目立たず、コピーもしづらい */}
        <p className="text-[10px] text-[#adb5bd]">
          {t.complete.appNoLabel}
          <span className="select-none">{appNo}</span>
        </p>
      </div>

      <Link href="/" className="text-xs text-[#1a5fb4] underline mt-4 inline-block">
        {t.common.backToTop}
      </Link>
    </div>
  );
}
