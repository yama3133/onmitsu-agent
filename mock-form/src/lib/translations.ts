import type { Locale } from "./locale";

export const translations = {
  ja: {
    common: {
      langToggle: "English",
      backToTop: "トップページに戻る",
      backToPrev: "前のステップに戻る",
      next: "次のステップへ進む場合はこちら",
      required: "必須",
    },
    banner:
      "このサイトは「隠密」プロジェクトのUX調査用に作成した架空の模擬サイトです。実在の省庁・給付金制度ではありません。",
    header: {
      org: "くらし支援庁（模擬）",
      title: "子育て応援臨時給付金 オンライン申請システム",
    },
    footer: {
      line1:
        "※本サイトは「隠密」（AI覆面調査員エージェント）のUX/アクセシビリティ調査対象として作成した模擬サイトです。",
      line2: "くらし支援庁（架空） 電子申請課",
    },
    home: {
      breadcrumb: "トップ > 子育て支援 > 臨時給付金",
      title: "子育て応援臨時給付金について",
      updated: "最終更新日：令和8年6月30日",
      body: "子育て世帯の生活を支援するため、一定の要件を満たす世帯に対し臨時の給付金を支給します。対象となる世帯の範囲、支給額及び申請方法については、下記の関連情報および要件をご確認のうえ、お手続きください。なお、本制度は予算の範囲内で実施するものであり、予告なく受付を終了する場合があります。",
      relatedInfo: "関連情報",
      linkOverview: "子育て応援臨時給付金 制度概要（PDF）",
      linkFaq: "よくあるご質問",
      linkPrevYear: "子育て応援臨時給付金（令和7年度分）の申請について",
      linkThisYear: "子育て応援臨時給付金（令和8年度分）の申請について",
      linkCallCenter: "子育て応援臨時給付金 コールセンターのご案内",
      footerNote:
        "申請にあたっては、あらかじめ要件および必要書類をご確認ください。ページ下部に申請手続きへのリンクがあります。",
    },
    steps: ["要件確認", "申請者情報", "必要書類", "確認・送信"],
    sessionExpired: {
      message: "セッションがタイムアウトしました。最初からやり直してください。",
      ok: "OK",
    },
    step1: {
      title: "要件の確認",
      intro:
        "以下の項目について、該当する場合は必ずしもチェックが必要とは限りませんが、申請内容によってはご確認をお願いする場合があります。",
      requirements: [
        "申請日時点で対象自治体に住民登録があること",
        "18歳未満の児童を扶養していること",
        "世帯の所得が基準額未満であること（詳細は要件PDF参照）",
      ],
      error: "入力内容に誤りがあります。ご確認のうえ再度お試しください。",
    },
    step2: {
      title: "申請者情報の入力",
      legend: "項目名の後ろに「*」が付いている場合、入力が必要な場合があります。",
      fullName: "氏名*",
      fullNameKana: "氏名（カナ）*",
      birthDate: "生年月日*",
      birthDatePlaceholder: "例: 1990/01/01",
      address: "住所*",
      phone: "連絡先*",
      householdSize: "世帯人数*",
      error: "入力エラーです。もう一度ご確認ください。",
    },
    step3: {
      title: "必要書類の添付",
      fileLabel: "所得証明書類",
      errorMissing: "添付書類が確認できませんでした。",
      errorInvalid:
        "添付書類が確認できませんでした。ファイルをご確認のうえ、再度お試しください。",
      detailToggle: "添付に関する注意事項",
      detailText: "PNG・JPEG・PDF形式、1ファイルあたり2MBまで対応しています。",
    },
    confirm: {
      title: "入力内容の確認",
      fullName: "氏名",
      fullNameKana: "氏名（カナ）",
      birthDate: "生年月日",
      address: "住所",
      phone: "連絡先",
      householdSize: "世帯人数",
      attachments: "添付書類",
      empty: "（未入力）",
      edit: "内容を修正する",
      submit: "この内容で送信する",
    },
    complete: {
      title: "申請を受け付けました",
      body: "子育て応援臨時給付金の申請を受け付けました。審査結果は後日、登録された連絡先へご連絡します。",
      appNoLabel: "お問い合わせの際は次の番号が必要です：",
    },
  },
  en: {
    common: {
      langToggle: "日本語",
      backToTop: "Back to top page",
      backToPrev: "Back to previous step",
      next: "Click here to proceed to the next step",
      required: "required",
    },
    banner:
      "This site is a fictional mock site built for the UX research of the 'Onmitsu' project. It is not affiliated with any real government agency or benefit program.",
    header: {
      org: "Life Support Agency (mock)",
      title: "Child-Rearing Support Special Benefit Online Application System",
    },
    footer: {
      line1:
        "*This site is a mock site created as a target for UX/accessibility research by 'Onmitsu' (an AI mystery-shopper agent).",
      line2: "Life Support Agency (fictional) e-Application Division",
    },
    home: {
      breadcrumb: "Top > Child-Rearing Support > Special Benefit",
      title: "About the Child-Rearing Support Special Benefit",
      updated: "Last updated: June 30, Reiwa 8",
      body: "To support the livelihoods of households raising children, a special benefit is paid to households that meet certain requirements. Please check the related information and requirements below before proceeding with the application, regarding eligible households, benefit amounts, and how to apply. Note that this program is implemented within budget limits and may end without prior notice.",
      relatedInfo: "Related Information",
      linkOverview: "Child-Rearing Support Special Benefit Program Overview (PDF)",
      linkFaq: "Frequently Asked Questions",
      linkPrevYear:
        "About the Child-Rearing Support Special Benefit (Reiwa 7 fiscal year) Application",
      linkThisYear:
        "About the Child-Rearing Support Special Benefit (Reiwa 8 fiscal year) Application",
      linkCallCenter: "Child-Rearing Support Special Benefit Call Center Information",
      footerNote:
        "Before applying, please check the requirements and required documents in advance. A link to the application procedure is at the bottom of this page.",
    },
    steps: [
      "Requirements",
      "Applicant Info",
      "Documents",
      "Confirm & Submit",
    ],
    sessionExpired: {
      message: "Your session has timed out. Please start over from the beginning.",
      ok: "OK",
    },
    step1: {
      title: "Confirm Requirements",
      intro:
        "For the items below, checking the box is not necessarily required depending on whether it applies to you, but we may ask you to confirm it depending on your application.",
      requirements: [
        "Registered as a resident of the target municipality as of the application date",
        "Supporting a child under the age of 18",
        "Household income is below the threshold (see the requirements PDF for details)",
      ],
      error: "There is an error in your input. Please check and try again.",
    },
    step2: {
      title: "Enter Applicant Information",
      legend: "Fields marked with '*' after the label may require input.",
      fullName: "Full Name*",
      fullNameKana: "Full Name (Furigana)*",
      birthDate: "Date of Birth*",
      birthDatePlaceholder: "e.g. 1990/01/01",
      address: "Address*",
      phone: "Contact*",
      householdSize: "Household Size*",
      error: "There is an input error. Please check again.",
    },
    step3: {
      title: "Attach Required Documents",
      fileLabel: "Proof of Income Documents",
      errorMissing: "We could not verify the attached document.",
      errorInvalid:
        "We could not verify the attached document. Please check the file and try again.",
      detailToggle: "Notes on attachments",
      detailText: "PNG, JPEG, and PDF formats are supported, up to 2MB per file.",
    },
    confirm: {
      title: "Confirm Your Information",
      fullName: "Full Name",
      fullNameKana: "Full Name (Furigana)",
      birthDate: "Date of Birth",
      address: "Address",
      phone: "Contact",
      householdSize: "Household Size",
      attachments: "Attachments",
      empty: "(not entered)",
      edit: "Edit information",
      submit: "Submit this information",
    },
    complete: {
      title: "Your Application Has Been Received",
      body: "We have received your Child-Rearing Support Special Benefit application. We will contact you at the registered contact once the review is complete.",
      appNoLabel: "You will need the following number for inquiries: ",
    },
  },
} satisfies Record<Locale, unknown>;

// ja/enの構造が一致していることをコンパイル時に検証する
type Dict = typeof translations.ja;
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const _structureCheck: Dict = translations.en;

export function useT(locale: Locale) {
  return translations[locale] as Dict;
}
