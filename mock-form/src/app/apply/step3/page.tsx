"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFormData } from "@/lib/formContext";
import { useLocale } from "@/lib/locale";
import { useT } from "@/lib/translations";
import StepNav from "@/components/step-nav";

const MAX_SIZE = 2 * 1024 * 1024; // 2MB
const ALLOWED = ["image/png", "image/jpeg", "application/pdf"];

export default function Step3() {
  const { update } = useFormData();
  const router = useRouter();
  const { locale } = useLocale();
  const t = useT(locale);
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList) return;
    setFiles(Array.from(fileList));
    setError(null);
  };

  const handleNext = () => {
    if (files.length === 0) {
      setError(t.step3.errorMissing);
      return;
    }
    for (const f of files) {
      if (f.size > MAX_SIZE || !ALLOWED.includes(f.type)) {
        // UX上の罠: 事前に上限やファイル形式を示さず、アップロード後に初めてエラーとして表示する
        setError(t.step3.errorInvalid);
        return;
      }
    }
    update({ attachmentNames: files.map((f) => f.name) });
    router.push("/apply/confirm");
  };

  return (
    <div>
      <StepNav current={2} />

      <h1 className="text-lg font-bold text-[#1a3a6b] mb-4">{t.step3.title}</h1>

      <div className="bg-white border border-[#dee2e6] p-5 text-sm space-y-4">
        <div>
          <label className="block text-[11px] text-[#495057] mb-1">
            {t.step3.fileLabel}
          </label>
          <input
            type="file"
            multiple
            onChange={(e) => handleFiles(e.target.files)}
            className="text-sm"
          />
        </div>

        {files.length > 0 && (
          <ul className="text-xs text-[#495057] list-disc pl-5">
            {files.map((f) => (
              <li key={f.name}>{f.name}</li>
            ))}
          </ul>
        )}

        {error && <p className="text-[#b3282d] text-xs">{error}</p>}

        {/* UX上の罠: ファイル形式・サイズ上限の説明がアコーディオンの奥に隠れている */}
        <button
          type="button"
          onClick={() => setShowDetail((v) => !v)}
          className="text-[11px] text-[#868e96] underline"
        >
          {t.step3.detailToggle}
        </button>
        {showDetail && (
          <p className="text-[10px] text-[#868e96]">{t.step3.detailText}</p>
        )}
      </div>

      <div className="flex justify-between items-center mt-4">
        <Link href="/apply/step2" className="text-xs text-[#1a5fb4] underline">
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
