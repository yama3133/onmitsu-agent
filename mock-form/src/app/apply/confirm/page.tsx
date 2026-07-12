"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFormData } from "@/lib/formContext";
import { useLocale } from "@/lib/locale";
import { useT } from "@/lib/translations";
import StepNav from "@/components/step-nav";

export default function Confirm() {
  const { data, reset } = useFormData();
  const router = useRouter();
  const { locale } = useLocale();
  const t = useT(locale);

  const handleSubmit = () => {
    router.push("/apply/complete");
  };

  return (
    <div>
      <StepNav current={3} />

      <h1 className="text-lg font-bold text-[#1a3a6b] mb-4">{t.confirm.title}</h1>

      <div className="bg-white border border-[#dee2e6] p-5 text-sm">
        <dl className="divide-y divide-[#e9ecef]">
          <Row label={t.confirm.fullName} value={data.fullName} empty={t.confirm.empty} />
          <Row
            label={t.confirm.fullNameKana}
            value={data.fullNameKana}
            empty={t.confirm.empty}
          />
          <Row label={t.confirm.birthDate} value={data.birthDate} empty={t.confirm.empty} />
          <Row label={t.confirm.address} value={data.address} empty={t.confirm.empty} />
          <Row label={t.confirm.phone} value={data.phone} empty={t.confirm.empty} />
          <Row
            label={t.confirm.householdSize}
            value={data.householdSize}
            empty={t.confirm.empty}
          />
          <Row
            label={t.confirm.attachments}
            value={data.attachmentNames.join(", ")}
            empty={t.confirm.empty}
          />
        </dl>
      </div>

      <div className="flex justify-between items-center mt-4">
        <Link href="/apply/step3" className="text-xs text-[#1a5fb4] underline">
          {t.common.backToPrev}
        </Link>
        <div className="flex items-center gap-3">
          {/* UX上の罠: 「修正する」の方が視覚的に強く、本来の主操作である送信ボタンが弱い */}
          <button
            onClick={() => {
              reset();
              router.push("/apply/step1");
            }}
            className="bg-[#1a3a6b] text-white text-sm px-5 py-2"
          >
            {t.confirm.edit}
          </button>
          <button
            onClick={handleSubmit}
            className="text-[#1a5fb4] underline text-sm bg-transparent"
          >
            {t.confirm.submit}
          </button>
        </div>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  empty,
}: {
  label: string;
  value: string;
  empty: string;
}) {
  return (
    <div className="py-2 grid grid-cols-3 gap-2">
      <dt className="text-[#495057] text-xs">{label}</dt>
      <dd className="col-span-2">{value || empty}</dd>
    </div>
  );
}
