# 功和建設　紙レス請求・承認・経理システム

React + Node.js (Express) + MongoDB で実装した、協力業者請求のオンライン提出・承認・経理集計システムです。

## 技術スタック

- **Frontend:** React 18, Vite, React Router, Axios
- **Backend:** Node.js, Express
- **Database:** MongoDB
- **Auth:** JWT (Cookie + Bearer)

## ディレクトリ構成

```
├── backend/                 # Express API
│   ├── src/
│   │   ├── config/          # DB接続
│   │   ├── controllers/
│   │   ├── middleware/      # auth, role, upload, error
│   │   ├── models/          # User, Vendor, Site, Project, Invoice, Approval, Attachment
│   │   ├── routes/
│   │   ├── scripts/         # seed
│   │   ├── utils/
│   │   └── server.js
│   ├── uploads/             # 添付ファイル（自動作成）
│   ├── .env.example
│   └── package.json
├── frontend/                # React SPA
│   ├── src/
│   │   ├── components/
│   │   ├── context/         # AuthContext
│   │   ├── pages/           # Login, Dashboard, Vendor, Invoice, Approval, Accounting, Admin
│   │   ├── services/        # api.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
└── README.md
```

## セットアップ

### 1. MongoDB

MongoDB を起動している状態にしてください（例: ローカル `mongodb://localhost:27017`）。

### 2. バックエンド

```bash
cd backend
cp .env.example .env
# .env の MONGODB_URI, JWT_SECRET を必要に応じて編集
npm install
npm run seed    # 初期ユーザー・協力業者・現場・工事を作成
npm run dev     # ポート 5000
```

### 3. フロントエンド

```bash
cd frontend
npm install
npm run dev     # ポート 5173、/api は 5000 にプロキシ
```

ブラウザで `http://localhost:5173` を開き、以下でログインできます。

| メール | パスワード | ロール |
|--------|------------|--------|
| admin@kowa.co.jp | admin123 | 管理者 |
| vendor@example.com | vendor123 | 協力業者 |
| site@kowa.co.jp | site123 | 現場担当 |
| director@kowa.co.jp | director123 | 所長 |
| executive@kowa.co.jp | exec123 | 役員 |
| accounting@kowa.co.jp | acc123 | 経理 |

## 主な機能

- **認証:** ログイン / ログアウト / 新規登録（協力業者）/ パスワード変更・リセット（API のみ）
- **協力業者マスタ:** 一覧・詳細・編集（自社は協力業者、他社は管理者のみ）
- **現場・工事:** 管理者が現場・工事を登録
- **請求入力:** 出来高 / 常用 / 材料の3種。明細行・税自動計算・下書き保存・提出
- **承認フロー:** 提出 → 現場確認 → 所長承認 → 役員承認 → 経理確定。各段階で承認・差し戻し
- **経理集計:** 対象年月で経理確定済みを集計、協力業者別・明細。Excel / CSV 出力
- **ユーザー管理:** 管理者がユーザー追加（ロール・協力業者紐付け）

## API 概要

- `POST /api/auth/register` - 協力業者登録
- `POST /api/auth/login` - ログイン
- `GET /api/auth/me` - 自分
- `GET/POST/PATCH /api/vendors` - 協力業者
- `GET/POST/PATCH /api/sites` - 現場
- `GET/POST/PATCH /api/projects` - 工事
- `GET/POST/PATCH /api/invoices` - 請求
- `POST /api/invoices/:id/submit` - 提出
- `POST /api/invoices/:id/approve` - 承認
- `POST /api/invoices/:id/reject` - 差し戻し
- `GET /api/accounting/aggregation` - 集計
- `GET /api/accounting/export/excel` - Excel 出力
- `GET /api/accounting/export/csv` - CSV 出力
- `GET/POST/PATCH /api/users` - ユーザー（管理者のみ）

## 本番ビルド

```bash
# フロント
cd frontend && npm run build
# 静的ファイルは backend から配信するか、別ホストで配信

# バックエンド
cd backend && NODE_ENV=production npm start
```

本番では `.env` の `JWT_SECRET`、`MONGODB_URI`、`CLIENT_URL` を適切に設定してください。
