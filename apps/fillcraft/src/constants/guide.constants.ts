import type { GuideTab } from "../types/view/ui.types";

/** 操作例（Before / After）の定義 */
export interface GuideExample {
  readonly label: string;
  readonly settingSummary: string;
  readonly before: string;
  readonly after: string;
  readonly note?: string;
}

/** 説明セクションの定義 */
export interface GuideSection {
  readonly title: string;
  readonly description: string;
  readonly examples: readonly GuideExample[];
}

/** 属性タブごとの説明コンテンツ定義 */
export interface GuideTabContent {
  readonly tab: GuideTab;
  readonly title: string;
  readonly summary: string;
  readonly purpose: string;
  readonly sections: readonly GuideSection[];
}

export const GUIDE_TABS: readonly GuideTab[] = [
  "text",
  "choice",
  "date",
  "datetime",
  "fiscalYear",
] as const;

export const GUIDE_TAB_LABELS: Readonly<Record<GuideTab, string>> = {
  text: "文字列",
  choice: "選択肢（ラジオ・ドロップダウン）",
  date: "日付",
  datetime: "日時",
  fiscalYear: "年度",
};

const TEXT_GUIDE_CONTENT: GuideTabContent = {
  tab: "text",
  title: "文字列",
  summary:
    "自由入力のテキストを差し込む属性です。1行／複数行の切替に加え、文字種変換や整形オプションを組み合わせて表記を自動統一できます。",
  purpose:
    "手入力による全角・半角の混在や数値桁区切り漏れ、折り返しズレを防ぎ、整形済みの文章をそのまま定型文へ出力するために使用します。",
  sections: [
    {
      title: "入力設定（1行／複数行・初期値・箇条書き）",
      description:
        "1行入力と複数行入力を切り替え、作成画面を開いたときの初期値を指定できます。複数行モードでは「箇条書き」を有効にすると各非空行の行頭に「・」が自動付与されます。",
      examples: [
        {
          label: "初期値の設定",
          settingSummary: "1行入力 / 初期値: 確認中",
          before: "（未編集のまま出力）",
          after: "確認中",
        },
        {
          label: "複数行＋箇条書き",
          settingSummary: "複数行入力: ON / 箇条書き: ON",
          before: "要件整理\n・画面設計\n\nテスト実施",
          after: "・要件整理\n・画面設計\n\n・テスト実施",
          note: "すでに「・」で始まる行への二重付与や、途中の空行への付与は行われません。",
        },
      ],
    },
    {
      title: "文字種変換（デフォルト／全角変換／半角変換）",
      description:
        "英数字・記号・スペース・カタカナを全角または半角へ一括変換します。箇条書きの「・」は文字種変換の対象外として全角のまま維持されます。",
      examples: [
        {
          label: "全角変換",
          settingSummary: "文字種変換: 全角変換",
          before: "ABC 123 ｶﾞｷﾞｸﾞ",
          after: "ＡＢＣ　１２３　ガギグ",
          note: "半角カタカナの濁点・半濁点も1文字の全角カナへ結合されます。",
        },
        {
          label: "半角変換（箇条書き併用）",
          settingSummary: "複数行＋箇条書き: ON / 文字種変換: 半角変換",
          before: "ＡＢＣ　１２３　アイウ",
          after: "・ABC 123 ｱｲｳ",
        },
      ],
    },
    {
      title: "整形オプションと適用順序",
      description:
        "整形処理は「数値をカンマ区切りに変換 → 先頭に指定桁数の半角空白設定（＋箇条書き） → 指定文字数で自動改行 → 全角/半角変換」の順で適用されます。",
      examples: [
        {
          label: "数値カンマ区切り",
          settingSummary: "数値をカンマ区切りに変換: ON",
          before: "請求額: 1250000.50円",
          after: "請求額: 1,250,000.50円",
          note: "整数部のみ3桁ごとにカンマを挿入し、小数部はそのまま保持します。",
        },
        {
          label: "先頭空白＋箇条書き＋自動改行",
          settingSummary:
            "複数行＋箇条書き: ON / 先頭空白: 1桁 / 自動改行: 5文字",
          before: "あいうえおかき",
          after: " ・あいう\n   えお\n   かき",
          note: "自動改行後の2行目以降には、先頭空白に加えて「・」分の空白（デフォルト/半角時は半角空白2つ、全角変換時は全角空白1つ）が付与されます。",
        },
      ],
    },
  ],
};

const CHOICE_GUIDE_CONTENT: GuideTabContent = {
  tab: "choice",
  title: "選択肢（ラジオボタン・ドロップダウンリスト）",
  summary:
    "あらかじめ定義した候補リストから1つを選択する属性です。パラメータ上で直接候補を追加・並び替えするほか、設定画面のリストセットを一括呼び出しできます。",
  purpose:
    "選択肢を固定化して表記ゆれをなくし、定型文ごとの入力スピードと品質を高めるために使用します。",
  sections: [
    {
      title: "ラジオボタンとドロップダウンリストの使い分け",
      description:
        "ラジオボタンは全候補を並べて表示するため選択肢が少ない（2〜5個程度）項目に、ドロップダウンリストは省スペースでクリア操作も可能なため候補が多い項目に適しています。",
      examples: [
        {
          label: "ラジオボタン（一覧から即時選択）",
          settingSummary: "属性: ラジオボタン / 選択肢: 承認, 差戻, 保留",
          before: "ラジオボタンで「承認」を選択",
          after: "承認",
        },
        {
          label: "ドロップダウンリスト（クリア可）",
          settingSummary: "属性: ドロップダウンリスト / 選択肢: 高, 中, 低",
          before:
            "ドロップダウンで「高」を選択（クリアボタンで未選択に戻せる）",
          after: "高",
        },
      ],
    },
    {
      title: "インライン選択肢・リストセット呼び出し・初期選択値",
      description:
        "その場で項目を追加・上下移動して順序を調整できるほか、設定画面で登録済みの「リストセット」を複数組み合わせて重複なしに一括取り込みできます。",
      examples: [
        {
          label: "リストセット呼び出しによる一括追加",
          settingSummary:
            "リストセット「優先度（高/中/低）」＋インライン項目「最優先」",
          before: "リストセットを選択して「追加」を実行",
          after: "選択肢一覧: 最優先 / 高 / 中 / 低",
          note: "既存の選択肢と重複する項目名は自動的に除外されます。",
        },
        {
          label: "初期選択値の設定",
          settingSummary: "初期選択値: 中",
          before: "作成画面を開いた直後（またはリセット実行時）",
          after: "中",
        },
      ],
    },
  ],
};

const DATE_GUIDE_CONTENT: GuideTabContent = {
  tab: "date",
  title: "日付",
  summary:
    "カレンダー UI から日付を選択し、西暦・和暦・西暦8桁のいずれかの形式へ整形して出力する属性です。曜日の出力有無や複数行の箇条書き、終了日の範囲指定にも対応します。",
  purpose:
    "曜日付きまたは日付のみの日付・和暦表記や連番の期間表記を手計算なしで正確に出力し、曜日間違いやフォーマット不統一を防ぐために使用します。",
  sections: [
    {
      title: "出力形式（西暦／和暦／西暦8桁）と曜日オプション",
      description:
        "作成画面の初期値を「当日日付」または「空欄」から選べます。出力形式が「西暦」「和暦」の場合は「曜日を含める」スイッチで曜日の有無を切り替えられます（「西暦8桁」選択時は無効化）。",
      examples: [
        {
          label: "西暦（曜日あり／なし）",
          settingSummary: "出力形式: 西暦 / 曜日を含める: ON・OFF",
          before: "選択日付: 2026-04-01",
          after: "曜日あり: 2026/04/01 (水)\n曜日なし: 2026/04/01",
        },
        {
          label: "和暦・西暦8桁",
          settingSummary: "出力形式: 和暦 ／ 西暦8桁",
          before: "選択日付: 2026-04-01（2019-05-01 は「令和元年」）",
          after:
            "和暦（曜日あり）: 令和8年4月1日（水）\n和暦（曜日なし）: 令和8年4月1日\n西暦8桁: 20260401",
        },
      ],
    },
    {
      title: "箇条書きと範囲指定（経過日数）",
      description:
        "「箇条書き」を有効にすると複数日付の行追加・個別リセット・行削除が可能になります。「範囲指定」では開始日＋経過日数を終了日として「開始 ～ 終了」形式で連結出力します。",
      examples: [
        {
          label: "範囲指定（経過日数: 2日）",
          settingSummary: "出力形式: 西暦 / 範囲指定: ON（2日後）",
          before: "開始日付: 2026-04-01",
          after: "2026/04/01 (水) ～ 2026/04/03 (金)",
        },
        {
          label: "箇条書き＋範囲指定の併用",
          settingSummary: "箇条書き: ON / 範囲指定: ON（2日後）",
          before: "1行目: 2026-04-01 / 行追加ボタン押下",
          after:
            "・2026/04/01 (水) ～ 2026/04/03 (金)\n・2026/04/03 (金) ～ 2026/04/05 (日)",
          note: "範囲指定が有効な場合、行追加時の初期値には「直前行＋経過日数」が自動セットされます。",
        },
      ],
    },
  ],
};

const DATETIME_GUIDE_CONTENT: GuideTabContent = {
  tab: "datetime",
  title: "日時",
  summary:
    "日付と時刻（時・分）を指定し、西暦・和暦・タイムスタンプ形式へ出力する属性です。曜日の出力有無や経過日数・経過時間による範囲指定、複数日時の箇条書き出力に対応します。",
  purpose:
    "打ち合わせ時間や作業時間帯、ログ・ファイル名向けのタイムスタンプを統一された書式で素早く生成するために使用します。",
  sections: [
    {
      title: "出力形式（西暦／和暦／タイムスタンプ）と曜日オプション",
      description:
        "初期値は「当日日時」または「空欄」を選べます（カレンダー手動選択時は 00 秒 000 ミリ秒扱い）。「西暦」「和暦」では「曜日を含める」スイッチで曜日の有無を切り替えられます（「タイムスタンプ」選択時は無効化）。",
      examples: [
        {
          label: "西暦・和暦（曜日あり／なし）",
          settingSummary: "出力形式: 西暦 ／ 和暦（曜日を含める: ON・OFF）",
          before: "選択日時: 2026-04-01 09:30",
          after:
            "西暦（曜日あり）: 2026/04/01 (水) 09:30\n西暦（曜日なし）: 2026/04/01 09:30\n和暦（曜日あり）: 令和8年4月1日（水）09:30\n和暦（曜日なし）: 令和8年4月1日 09:30",
        },
        {
          label: "タイムスタンプ（17桁）",
          settingSummary: "出力形式: タイムスタンプ（yyyyMMddHHmmssSSS）",
          before: "選択日時: 2026-04-01 09:30:12.345",
          after: "20260401093012345",
        },
      ],
    },
    {
      title: "範囲指定（経過日数・経過時間）と箇条書き",
      description:
        "「範囲指定」では経過日数と経過時間を加算した終了日時を連結出力します。西暦・和暦で開始と終了が同じ日の場合は、終了側を時刻（HH:mm）のみで簡潔に出力します。",
      examples: [
        {
          label: "同日の範囲指定（終了時刻のみ表示）",
          settingSummary:
            "出力形式: 西暦 / 範囲指定: ON（0日 2時間後） / 箇条書き: ON",
          before: "選択日時: 2026-04-01 09:00",
          after: "・2026/04/01 (水) 09:00 ～ 11:00",
        },
        {
          label: "日付を跨ぐ範囲指定",
          settingSummary: "出力形式: 西暦 / 範囲指定: ON（1日 3時間後）",
          before: "選択日時: 2026-04-01 22:00",
          after: "2026/04/01 (水) 22:00 ～ 2026/04/03 (金) 01:00",
          note: "タイムスタンプ形式では同日であっても開始・終了ともフル桁で出力されます。",
        },
      ],
    },
  ],
};

const FISCAL_YEAR_GUIDE_CONTENT: GuideTabContent = {
  tab: "fiscalYear",
  title: "年度",
  summary:
    "4/1〜翌年 3/31 を 1 年度として現在年度を初期選択し、前後 5 年（計 11 年分・昇順）からリストボックスで選択して出力する属性です。",
  purpose:
    "契約年度や事業年度などの表記を毎年手動更新せずに素早く選択し、西暦・和暦・和暦略称や全角表記を統一して出力するために使用します。",
  sections: [
    {
      title: "出力形式（西暦／和暦／和暦略称）",
      description:
        "出力形式は「西暦」「和暦」「和暦略称」から選択できます。リストボックス内の選択肢表示も選択中の出力形式に合わせて切り替わります。",
      examples: [
        {
          label: "西暦・和暦・和暦略称の変換例",
          settingSummary: "対象年度: 2026年度",
          before: "リストボックスから 2026 年度を選択",
          after: "西暦: 2026年度\n和暦: 令和8年度\n和暦略称: R8年度",
          note: "改元初年（1年目）は和暦が「令和元年度」、和暦略称が「R1年度」となります。",
        },
      ],
    },
    {
      title: "全角変換とクリア操作",
      description:
        "「全角変換」スイッチをオンにすると数字やアルファベット略称を全角へ変換します。作成画面のリストボックスはクリアボタン（with-clear）で未選択（{{パラメータ名}}）へ戻すことも可能です。",
      examples: [
        {
          label: "全角変換の適用",
          settingSummary: "全角変換: ON（西暦 / 和暦 / 和暦略称）",
          before: "対象年度: 2026年度",
          after: "西暦: ２０２６年度\n和暦: 令和８年度\n和暦略称: Ｒ８年度",
        },
      ],
    },
  ],
};

const GUIDE_CONTENT_MAP: Readonly<Record<GuideTab, GuideTabContent>> = {
  text: TEXT_GUIDE_CONTENT,
  choice: CHOICE_GUIDE_CONTENT,
  date: DATE_GUIDE_CONTENT,
  datetime: DATETIME_GUIDE_CONTENT,
  fiscalYear: FISCAL_YEAR_GUIDE_CONTENT,
};

/** 指定したタブに対応するパラメータ属性説明コンテンツを返す */
export function getGuideTabContent(tab: GuideTab): GuideTabContent {
  return GUIDE_CONTENT_MAP[tab];
}
