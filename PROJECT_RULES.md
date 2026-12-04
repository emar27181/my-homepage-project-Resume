# PROJECT_RULES

チャットや議論で確定した、このプロジェクト固有の仕様・値・ルールを記録する。
汎用の開発ルールは `CLAUDE.md` を参照。

---

## パッケージ管理

- **npm に統一する**（2026-08-27 確定）
  - `pnpm-lock.yaml` はリポジトリに置かない
  - 依存を追加・削除したら `package-lock.json` を必ず同じコミットに含める

- **ビルドコマンドは `netlify.toml` で固定する**
  - Netlify の管理画面側の設定より `netlify.toml` が優先される
  - 管理画面の設定だけを変えても、リポジトリを見ただけでは分からないため

```toml
[build]
	command = "npm run build"
	publish = "dist"
```

## デプロイ

- 本番デプロイ: `netlify deploy --prod`
- 公開URL: https://emar27181-resume.netlify.app

## ページ構成

- セクションの表示順は **制作物 → 趣味**（日本語版）
- 上部の目次リンク（`toc-link`）の順序は、実際のセクション順と一致させる

## レイアウト

- **カードはスマホでも2列で表示する**（2026-08-27 確定）
  - グリッドは `grid grid-cols-2 gap-2 sm:gap-3`
  - `ProjectCard` の画像はスマホで正方形（`aspect-square sm:aspect-auto sm:h-48`）
  - 文字と余白はスマホで縮小する（見出し `text-base sm:text-lg` / 本文 `text-sm sm:text-base` / 余白 `px-3 sm:px-5`）

- **説明文はスマホ用に短縮版を用意する**
  - `Card` / `ProjectCard` の `subheadingShort` に2文程度の要約を渡す
  - スマホでは `subheadingShort`、PCでは `subheading` を表示する
  - `subheadingShort` を省略した場合は `subheading` にフォールバックするため、元から短い説明には付けなくてよい

- 以下は2列にせず **1列のまま** にする
  - 学会発表セクション（埋め込み動画とリンク一覧を含み、半分幅では窮屈になるため）
  - スキルセクションのGitHub統計画像（横長で読めなくなるため）

## 文章表現

- 制作物・趣味の説明で **「自身が〜」という言い回しは使わない**
  - 例: 「自身が描いたイラスト」→「制作したイラスト」

## 制作物セクション

- **制作物データの唯一の定義元は `src/data/projects.json`**（2026-12-04 確定）
  - 掲載順 = 配列の順番。`collection` が `featured`（常に表示）/ `more`（「その他の制作物」に折りたたみ）を決める
  - 日本語・英語の見出し・説明文、公開URL、画像の対応（`id`）をここに1回だけ書く。ページ側（`src/pages/index.astro` / `src/pages/en/index.astro`）は `ProjectList` を置くだけで、カードを直接書かない
  - 現在の掲載順と折りたたみ設定は `src/data/projects.test.ts` で固定している。順番を変えるときはテストの期待値も同じコミットで直す
- **公開URLの無い制作物**は `url: null` とし、リンクにしない（カードは見出し入りのプレースホルダー表示）。撮影・リンクできない理由を `note` に必ず書く
  - Taraba Portfolio: 公開先は第三者個人のサイト。本人の掲載許可を確認できるまでリンク・撮影しない
  - TSU Portfolio / Web Pattern Lab: 公開先が見つからない
- **掲載しない**: SRUSA・K-Game・ライカ（テストで混入を検出する）
- **表記はサイト自身の名前に合わせる**（URLのスラッグではない）

  | 表記 | URL |
  | --- | --- |
  | TAKUS | `waste-tax.netlify.app` |
  | ThrowFlowDarts | `throw-frow-darts.netlify.app` |

## 制作物のスクリーンショット

- 保存先: `src/assets/projects/<id>.jpg`（`id` は `src/data/projects.json` の `id`）。他の場所に置かない
- 撮影は `node scripts/capture-project-thumbnails.mjs [id ...]` で行う。手作業で撮った画像を置かない
- 撮影条件: 出力 2560x1600（ビューポート 1280x800 / `deviceScaleFactor: 2`）/ JPEG 品質 82
  - 1280x800 では主要画面が収まらないサイトだけ、CSSビューポートを広げて倍率を下げ、出力画素数は同じ 2560x1600 に揃える（VALORANT Point Viewer: 1600x1000 @1.6）
- トップページではなく、最もよく使う画面・魅力が伝わる画面まで実際に操作してから撮る。Cookieバナー・読み込み画面・初回モーダルは閉じる
- ゲームは実際にプレイしている画面を撮る（Hit Flow: 射撃場ステージで1発撃った状態）
- 入力が必要な画面には、アプリ自身が表示する入力例かサンプルデータだけを使う。個人情報・非公開データは写さない
- GitHub Actions の `Capture project thumbnails` は手動実行のみ（push で自動撮影しない）。撮り直した画像は目視確認してから残す

## 公開表示名と検索

- トップページ（日英）の主見出しは `emar27181` とし、フルネームはトップに表示しない。
- ターミナル版の初期表示と研究者版のヒーローも公開名 `emar27181` に統一する。
- 氏名「江馬龍之介」（「江馬 龍之介」／「Ryunosuke Ema」）は検索・著者・研究実績のために保持し、`src/site.config.ts` の `portfolioIdentity` に一元管理する。

- フロントエンドに表示する本人の名前は `Ema` または `emar27181` のみ。トップ・ターミナルの `whoami` / `about/profile.md`・研究者版・フッターを含め統一する。
- **例外**: 論文・学会発表の著者表記は正式氏名のまま。検索用の description / Person 構造化データ / 著者メタデータも正式氏名を維持する。
- 連絡先メールアドレスや外部リンクURL中に含まれる文字列は表記変更の対象外とする。
