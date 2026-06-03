# 做自己的老闆

個人任務點數系統。完成任務後依花費時間、時薪與任務權重累積點數，再用點數兌換想要的商品。

---

## 專案介紹

透過設定時薪，將現實中花費的時間轉換成有價值的「點數」，累積後可兌換預先設定的商品（如飲料、書籍、訂閱服務等），幫助建立自律習慣並獲得獎勵回饋。

**點數公式：**

```
點數 = 花費時間（小時）× 時薪 × 任務權重
```

範例：唸英文 60 分鐘，時薪 300，權重 1.5 → 獲得 **450 點**

---

## 技術架構

| 項目 | 技術 |
|------|------|
| Framework | Next.js 16 (App Router, webpack) |
| Language | TypeScript |
| Database | SQLite（本機檔案）|
| ORM | Prisma v7 |
| DB Adapter | `@prisma/adapter-better-sqlite3` |
| UI | Tailwind CSS v4 + shadcn/ui (base-nova) |
| 驗證 | Zod v4 |

---

## 安裝方式

### 前置需求

- Node.js 18+
- npm 8+

### 步驟

```bash
# 1. 進入專案目錄
cd boss-app

# 2. 安裝依賴
npm install

# 3. 建立環境設定
cp .env.example .env   # 若無 .env.example，手動建立 .env
# 確認內容：DATABASE_URL="file:./dev.db"

# 4. 建立資料庫並執行 migration
npx prisma migrate dev --name init

# 5. 匯入初始資料
npx prisma db seed

# 6. 啟動開發伺服器
npm run dev
```

開啟 http://localhost:3000 即可使用。

---

## 常用指令

```bash
# 開發
npm run dev          # 啟動開發伺服器（使用 webpack）

# 建置
npm run build        # 建置正式版本
npm run start        # 啟動正式伺服器

# 程式碼品質
npm run lint         # ESLint 檢查

# Prisma
npx prisma migrate dev --name <名稱>   # 建立並套用新 migration
npx prisma db seed                      # 匯入種子資料（upsert，可重複執行）
npx prisma studio                       # 開啟 Prisma 資料庫 GUI

# 直接執行 seed（不透過 prisma）
npm run seed
```

---

## 主要功能

### 首頁 Dashboard（`/`）

- 顯示目前點數餘額
- 本週／本月獲得點數
- 最常完成的任務
- 已兌換商品數量
- 快速連結：記錄任務、查看商品、歷史紀錄

### 記錄任務（`/log`）

- 選擇 active 任務
- 輸入花費時間（分鐘）
- 可選填備註與完成日期（預設今天）
- 即時預覽可獲得點數
- 送出後點數自動累積

### 任務管理（`/tasks`）

- 新增、編輯任務（名稱、說明、權重 0.1–5.0）
- 停用任務（soft delete，保留歷史紀錄）
- 顯示全部任務（包含已停用）

### 商品清單（`/rewards`）

- 新增想購買的商品（名稱、所需點數、售價、連結、備註）
- 即時顯示是否可兌換（依點數餘額計算）
- 兌換確認流程，避免誤觸
- 已兌換商品不可再編輯或刪除

### 歷史紀錄（`/history`）

- 任務完成紀錄（名稱、時間、權重、點數、日期）
- 點數異動紀錄（EARN / SPEND / ADJUST）
- 支援「載入更多」分頁

### 設定（`/settings`）

- 設定使用者名稱、時薪、幣別、是否四捨五入點數
- 手動調整點數（需填原因，扣點後餘額不可為負）

---

## 已知限制（MVP 範圍外）

- **單一使用者**：不支援多帳戶，無登入功能
- **無金流**：不串接付款，兌換只是標記狀態
- **無自動下單**：不串接購物平台 API
- **無社群功能**：無分享、排名等社群特性
- **無 AI 推薦**：任務需手動建立，不會自動推薦
- **資料備份**：SQLite 本機檔案，需自行備份 `dev.db`
- **中文路徑限制**：若專案目錄包含中文，Turbopack 會崩潰，已改用 webpack（`--webpack` flag）

---

## 目錄結構

```
boss-app/
├── prisma/
│   ├── schema.prisma          # 資料庫 schema
│   ├── seed.ts                # 初始資料
│   └── migrations/            # Migration 紀錄
├── src/
│   ├── app/                   # Next.js App Router 頁面
│   │   ├── api/               # REST API routes
│   │   ├── log/               # 記錄任務頁
│   │   ├── tasks/             # 任務管理頁
│   │   ├── rewards/           # 商品清單頁
│   │   ├── history/           # 歷史紀錄頁
│   │   └── settings/          # 設定頁
│   ├── components/
│   │   ├── layout/            # AppLayout、BottomNav
│   │   └── ui/                # shadcn/ui 元件
│   ├── generated/prisma/      # Prisma 自動生成（勿手動修改）
│   └── lib/
│       ├── api.ts             # 統一回應格式工具
│       ├── data.ts            # Dashboard 資料取得
│       ├── points.ts          # 點數計算邏輯
│       ├── prisma.ts          # Prisma client singleton
│       ├── utils.ts           # cn() 工具
│       └── validations.ts     # Zod schemas
├── dev.db                     # SQLite 資料庫（本機，不提交 git）
├── prisma.config.ts           # Prisma v7 設定
└── next.config.ts             # Next.js 設定
```
