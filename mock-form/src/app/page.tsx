"use client";

import Link from "next/link";
import { useLocale } from "@/lib/locale";
import { useT } from "@/lib/translations";

export default function Home() {
  const { locale } = useLocale();
  const t = useT(locale);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <nav className="text-[11px] text-[#495057] mb-4">{t.home.breadcrumb}</nav>

      <h1 className="text-xl font-bold text-[#1a3a6b] mb-1">{t.home.title}</h1>
      <p className="text-xs text-[#868e96] mb-6">{t.home.updated}</p>

      <div className="bg-white border border-[#dee2e6] p-5 mb-6 text-sm leading-7">
        <p>{t.home.body}</p>
      </div>

      <h2 className="text-sm font-bold text-[#1a3a6b] mb-2 border-l-4 border-[#1a3a6b] pl-2">
        {t.home.relatedInfo}
      </h2>
      <ul className="text-sm mb-8 space-y-1">
        <li>
          <a className="text-[#1a5fb4] underline" href="#">
            {t.home.linkOverview}
          </a>
        </li>
        <li>
          <a className="text-[#1a5fb4] underline" href="#">
            {t.home.linkFaq}
          </a>
        </li>
        {/* UX上の罠: 本来の申請導線と紛らわしい体裁・文言のリンクを並べている */}
        <li>
          <a className="text-[#1a5fb4] underline" href="#">
            {t.home.linkPrevYear}
          </a>
        </li>
        <li>
          <Link className="text-[#1a5fb4] underline" href="/apply/step1">
            {t.home.linkThisYear}
          </Link>
        </li>
        <li>
          <a className="text-[#1a5fb4] underline" href="#">
            {t.home.linkCallCenter}
          </a>
        </li>
      </ul>

      <p className="text-xs text-[#495057]">{t.home.footerNote}</p>
    </div>
  );
}
