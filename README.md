# tunalog

通信しづらかった場所と、そのときの使いづらさを投稿・共有する地図アプリの MVP です。
「どの場所で、どのキャリアを使い、どの用途が、どの程度使いづらかったか」を、利用者の体感ベースで地図に表示します。
電波強度の自動取得や速度測定は行いません。

> アプリ名は未定（リポジトリ名は tunalog）のため、画面には仮のロゴやタイトルを出していません。

## できること

- **地図**（起動時の画面）：投稿をピンで表示し、近くの投稿はまとめて件数つきで表示します。ピンの色は利用状況（緑＝快適 〜 赤＝全く使えない）、まとまりの枠の色はその中で最も悪い評価です。
- **投稿の詳細**：ピンをタップすると画面下にカードが出ます。×か地図のタップで閉じます。
- **絞り込み**：通信キャリア・利用ジャンル・利用状況で絞り込めます。同じ項目内は「いずれか」、項目どうしは「すべて満たす」で組み合わせます。「解除」で全件表示に戻ります。
- **投稿**：画面下の「投稿する」から 7 ステップで入力します（場所 → 日付 → キャリア → ジャンル → 利用状況 → 頻度 → 確認）。
  - 場所：駅名・施設名の検索、地図のタップ、ピンのドラッグで微調整。「現在地を使う」を押したときだけ位置情報を取得します（起動時には取得しません）。補足メモも入れられます。
  - 日付：キーボード入力が主で、カレンダーは補助。未来の日付・存在しない日付は入力できません。
  - キャリア：MNO（4社）か MVNO（事業者＋回線の両方が必須）。
  - 確認画面から各項目を修正でき、修正後は確認画面に戻ります。
- **保存**：投稿はブラウザの localStorage に保存し、再読み込み後も表示されます。保存データが壊れていたり保存できなかったりしても、アプリは止まらず注意を表示します。
- **サンプルデータ**：東京・大阪・札幌などに 17 件のサンプル投稿を表示します。詳細カードに「サンプル」と表示され、実際の投稿と区別できます。

## 技術構成

| 用途 | 採用 |
| --- | --- |
| ビルド | Vite |
| UI | React 19 + TypeScript |
| スタイル | Tailwind CSS v4 |
| 地図 | Leaflet + react-leaflet、クラスタリングは react-leaflet-cluster |
| 地図タイル | OpenStreetMap（APIキー不要） |
| 場所検索 | OpenStreetMap Nominatim（APIキー不要。検索ボタンを押したときだけ呼ぶ） |
| テスト | Vitest（jsdom） |

## 起動方法

```bash
npm install
npm run dev        # 開発サーバー（http://localhost:5173）
npm run build      # 型チェック + 本番ビルド（dist/）
npm run typecheck  # 型チェックのみ
npm test           # ユニットテスト
npm run preview    # ビルド結果の確認
```

## ファイル構成

```
src/
  types/report.ts            投稿データの型（保存用の値の定義）
  constants/labels.ts        画面に出す日本語ラベル、MVNO 事業者と回線の対応（モック）
  data/
    reportRepository.ts      データの読み書き（ReportRepository インターフェース + localStorage 実装）
    mockReports.ts           サンプル投稿
  hooks/useReports.ts        画面からデータ層を使うためのフック
  lib/
    validation.ts            入力・保存データの検証
    date.ts                  日付の検証・整形
    filters.ts               絞り込み
    geocode.ts               場所検索（Nominatim）
  components/
    MapView.tsx              地図・ピン・クラスタ
    ReportDetailCard.tsx     投稿の詳細カード
    FilterSheet.tsx          絞り込みシート
    post/                    投稿フロー（各ステップ、入力中データの管理）
  App.tsx                    画面全体
```

画面はデータの読み書きを `ReportRepository` 経由でしか行いません。保存先を変えるときは、このインターフェースを満たす実装を作って `reportRepository` を差し替えます。

## データ構造

1 レコード = 1 地点・1 発生日・1 ジャンル・1 評価・1 キャリア。複数ジャンルを報告したいときは、ジャンルごとに投稿します。

```ts
type Report = {
  id: string;
  latitude: number;            // 小数第6位まで保存
  longitude: number;
  place_name: string | null;   // 検索で選んだ施設名・駅名（地図タップ時は null）
  memo: string;                // 補足メモ（80文字まで）
  occurred_on: string;         // 通信しづらかった日付 YYYY-MM-DD
  carrier_type: "MNO" | "MVNO";
  carrier_name: string;
  mvno_network: "docomo" | "au" | "softbank" | null; // MNO は null
  genre: "sns" | "messaging" | "video" | "music" | "navigation" | "web" | "game" | "other";
  usability: 1 | 2 | 3 | 4;    // 1: 快適に使えた 〜 4: 全く使えなかった
  frequency: "every_time" | "often" | "sometimes" | "only_this_time" | "unknown";
  created_at: string;          // 投稿日時 ISO 8601（自動記録）
};
```

依頼時の仕様に対して、詳細カードで施設名・駅名を出すため `place_name` を追加しています。
localStorage のキーは `tunalog:reports:v1` です。

## 動作確認したこと

- `npm run build`（型チェック + ビルド）：エラーなし
- `npm test`：14 件すべて成功（日付の検証、保存と再読み込み、不正データの拒否、壊れた保存データの扱い、保存失敗時の扱い、絞り込み、MVNO の回線の絞り込み）
- iPhone 13 相当の画面で、地図表示 → クラスタ拡大 → 詳細カード → 絞り込み → 投稿フロー全体（検索・未入力エラー・未来日付エラー・確認画面からの修正）→ 投稿後の地図反映 → 再読み込み後の保持、をブラウザで操作して確認。デスクトップ幅の表示も確認。コンソールのエラー・警告なし
  - 確認環境がオフラインだったため、地図タイルと場所検索の応答は差し替えています。実際のタイル表示と検索の応答はまだ確認していません。

## 現時点の制約・未実装

- 投稿はその端末のブラウザにだけ保存され、他の人とは共有されません。
- アカウント、プロフィール、投稿の編集・削除は未実装です（投稿は匿名）。
- 地図タップで選んだ地点の住所や施設名は取得しません（逆ジオコーディングなし）。
- MVNO 事業者と回線の対応は表示確認用の仮データで、網羅していません。本番化時は最新情報を確認してください。
- Nominatim は無料ですが、利用規約で大量アクセスが禁止されています（目安 1 秒 1 回）。利用者が増える場合は、自前ホストか別の検索サービスへの切り替えが必要です。OpenStreetMap の公式タイルも同様で、大量アクセス向けではありません。

## 本番公開前に必要な対応

誰でも投稿できるサービスとして公開する前に、次を検討・実装してください。

- **スパム・不正投稿対策**：投稿頻度の制限（IP・端末単位）、bot 対策（Turnstile など）、同一内容の連投検出
- **通報機能**と、**管理者による削除・非表示**の仕組み、管理画面
- **利用規約・プライバシーポリシー**（位置情報の扱い、投稿内容の公開範囲）
- **位置情報の扱い**：自宅などが特定されないよう、表示時の座標の丸めや、少数投稿地点の表示方法を検討
- **地図タイル・検索の提供元**：OSM 公式サーバーの利用規約に沿うか、商用タイルや自前ホストに切り替える
- 補足メモの不適切な表現への対策（NG ワード、文字数制限は実装済み）
- キャリアの乗り換え参考情報として使う場合は、投稿件数の少なさや偏りを示す表示

## Supabase + PostgreSQL（PostGIS）へ移行する場合

1. **テーブル作成**（例）

   ```sql
   create extension if not exists postgis;

   create table reports (
     id uuid primary key default gen_random_uuid(),
     location geography(Point, 4326) not null,
     place_name text,
     memo text not null default '' check (char_length(memo) <= 80),
     occurred_on date not null check (occurred_on <= current_date),
     carrier_type text not null check (carrier_type in ('MNO', 'MVNO')),
     carrier_name text not null check (char_length(carrier_name) between 1 and 40),
     mvno_network text check (mvno_network in ('docomo', 'au', 'softbank')),
     genre text not null check (genre in ('sns','messaging','video','music','navigation','web','game','other')),
     usability smallint not null check (usability between 1 and 4),
     frequency text not null check (frequency in ('every_time','often','sometimes','only_this_time','unknown')),
     created_at timestamptz not null default now(),
     check ((carrier_type = 'MNO') = (mvno_network is null))
   );
   create index reports_location_idx on reports using gist (location);
   ```

2. **読み書きの権限（RLS）**：匿名ユーザーは「読み取り」と「追加」のみ許可し、更新・削除は管理者だけにする。
3. **データ層の差し替え**：`ReportRepository` を満たす `SupabaseReportRepository` を作る。緯度・経度は `location` との相互変換が必要（取得はビューか RPC で `ST_Y(location::geometry)` / `ST_X(...)` を返すのが簡単）。
4. **表示範囲での取得**：投稿が増えたら全件取得をやめ、地図の表示範囲（`ST_MakeEnvelope` + `&&`）で取得する。件数が多い場合はサーバー側での集計も検討する。
5. **サンプルデータの扱い**：本番ではサンプルを表示しない（`includeSamples: false`）か、開発環境だけに入れる。
6. **既存の localStorage 投稿の移行**：MVP で端末に保存した投稿を送信するかどうかを決める（不要なら案内だけでよい）。
7. スパム対策（Edge Function での投稿頻度制限など）を投稿 API に組み込む。
