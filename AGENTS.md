# 開発エージェントの入口

- `CLAUDE.md` を最初に読み、特に「作業中断に備えたチェックポイント保存」を厳守する。
- サイト固有の仕様は `PROJECT_RULES.md`、変更履歴は `CHANGELOG.md`、設計は `docs/ARCHITECTURE.md` と `docs/DESIGN.md`。
- 作業の完了を待たず、保存可能な成果を小分けにコミット・pushし、再開時はリモートと既存PRを照合する。mainのリリース条件は維持する。
