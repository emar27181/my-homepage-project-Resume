# 開発エージェントの入口

- `CLAUDE.md` を最初に読み、特に「作業中断に備えたチェックポイント保存」を厳守する。
- サイト固有の仕様は `PROJECT_RULES.md`、変更履歴は `CHANGELOG.md`、設計は `docs/ARCHITECTURE.md` と `docs/DESIGN.md`。
- 作業の完了を待たず、保存可能な成果を小分けにコミット・pushし、再開時はリモートと既存PRを照合する。mainのリリース条件は維持する。

## 開発報告ではバージョンを必ず明記（2026-12-24・必須）
実装・進捗・修正・完了・developリンク・/previewのチャット報告は各アプリについて、正本のvMAJOR.MINOR.PATCH、develop HEAD短縮SHA（7桁以上）、コード更新日時(JST)、固定develop URL、実配信版/SHAと照合状態、変更URL、検証結果・未確認事項を必ず明記する。未採番・取得不能・旧版・失敗・未配信を区別し、HEADと配信SHAの一致証拠がない場合は最新配信済みとしない。integration未昇格の版は別記。詳細の正本: [WebPatternLab 共通開発ルール](https://github.com/emar27181/web-pattern-lab/blob/integration/docs/RULES.md)。既存の採番・CI・配信・main承認規約を維持し、規約変更だけで版を上げない。
