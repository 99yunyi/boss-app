# MVP 功能驗收清單

> 版本：v1.0  
> 日期：2026-06-04

---

## 已完成功能

### Phase 1｜專案初始化

- [x] Next.js 16 (App Router, TypeScript, Tailwind v4)
- [x] Prisma v7 + SQLite (`dev.db`)
- [x] `@prisma/adapter-better-sqlite3` 驅動
- [x] Prisma schema（User / Task / TaskLog / Reward / PointTransaction）
- [x] 初始 migration
- [x] `src/lib/prisma.ts` singleton
- [x] Seed 資料（1 使用者、4 任務、3 商品）

### Phase 2｜REST API

| API | 方法 | 說明 |
|-----|------|------|
| `/api/user` | GET, PATCH | 使用者資料與設定 |
| `/api/tasks` | GET, POST | 任務列表、新增 |
| `/api/tasks/[id]` | PATCH, DELETE | 編輯、停用（soft delete）|
| `/api/task-logs` | GET, POST | 任務完成紀錄、含點數計算 |
| `/api/rewards` | GET, POST | 商品列表（含 canRedeem/remainingPoints）、新增 |
| `/api/rewards/[id]` | PATCH, DELETE | 編輯、刪除（已兌換不可操作）|
| `/api/rewards/[id]/redeem` | POST | 兌換商品，含點數扣除 |
| `/api/point-transactions` | GET, POST | 點數紀錄、手動調整 |
| `/api/stats` | GET | Dashboard 統計資料 |

### Phase 3｜前端 UI

- [x] AppLayout + BottomNav（5 項：首頁、記錄、任務、商品、設定）
- [x] Dashboard（`/`）：點數餘額、本週／本月統計、最常任務、快速操作按鈕
- [x] 記錄任務（`/log`）：任務選單、時間輸入、即時點數預覽、成功畫面
- [x] 任務管理（`/tasks`）：新增、inline 編輯、停用確認、全部任務顯示
- [x] 商品清單（`/rewards`）：新增、編輯、刪除確認、兌換確認、連結顯示
- [x] 歷史紀錄（`/history`）：Tab 切換（任務紀錄／點數紀錄）、載入更多
- [x] 設定（`/settings`）：使用者設定編輯、手動調整點數、即時預覽

### Phase 4｜收尾優化

- [x] ESLint 零錯誤
- [x] TypeScript 零錯誤
- [x] BottomNav 縮減為 5 項（移除歷史紀錄）
- [x] `/history` 改為次要頁面，加返回按鈕
- [x] Dashboard 加「查看歷史紀錄」入口
- [x] `topTask` 穩定排序（count → completedAt → taskName）

---

## 測試過的核心流程

| 流程 | 驗證方式 | 結果 |
|------|---------|------|
| 新增任務（weight=0.8）| POST /api/tasks | ✅ |
| 記錄任務（45min × 350 × 0.8 = 210pts）| POST /api/task-logs | ✅ |
| Dashboard 點數同步更新 | GET /api/stats | ✅ |
| 新增商品 | POST /api/rewards | ✅ canRedeem 即時計算 |
| 點數足夠時兌換商品 | POST /api/rewards/[id]/redeem | ✅ 扣點、狀態更新 |
| 點數不足時阻止兌換 | POST /api/rewards/[id]/redeem | ✅ 回傳差多少點 |
| 已兌換商品不可刪除 | DELETE /api/rewards/[id] | ✅ 400 錯誤 |
| 手動增加點數 | POST /api/point-transactions | ✅ |
| 手動減少超過餘額 | POST /api/point-transactions | ✅ 400 錯誤 |
| 停用任務（soft delete）| DELETE /api/tasks/[id] | ✅ isActive=false |
| 停用任務不可記錄 | POST /api/task-logs | ✅ 400 錯誤 |
| 任務紀錄分頁 | GET /api/task-logs?page=1&pageSize=5 | ✅ |
| 點數紀錄篩選 | GET /api/point-transactions?type=EARN | ✅ |
| 所有頁面 HTTP 200 | curl / / /log / /tasks / /rewards / /history / /settings | ✅ |

---

## 已知問題

| 問題 | 嚴重度 | 說明 |
|------|--------|------|
| Turbopack 不支援中文路徑 | 低 | 已改用 `--webpack` flag，功能正常 |
| 終端 curl 中文亂碼 | 低 | Windows cmd/PowerShell 預設非 UTF-8。瀏覽器輸入完全正常，非應用 bug |
| `topTask` 平手時依名稱升冪 | 低 | 可接受的設計選擇，資料累積後自然分出勝負 |
| `/history` 無 BottomNav active 狀態 | 低 | 次要頁面設計，符合預期 |
| 資料庫無備份機制 | 中 | 手動備份 `dev.db` 即可；未來可加定期備份 |
| 無 PWA / 手機 App 安裝 | 低 | 瀏覽器書籤可用 |

---

## 未來可做功能

### 使用者體驗

- [ ] 深色模式（`globals.css` 已有 `.dark` CSS 變數，需加 toggle）
- [ ] PWA 支援（Service Worker + manifest.json，可安裝到手機桌面）
- [ ] 離線模式（Service Worker 快取）
- [ ] 動畫效果（點數增加時的計數動畫）

### 任務功能

- [ ] 任務分類 / 標籤
- [ ] 定時任務（設定預計完成時間，計時器）
- [ ] 任務模板（常用任務快速複製）
- [ ] 每日目標設定

### 統計功能

- [ ] 週期統計圖表（Chart.js 或 Recharts）
- [ ] 任務完成趨勢
- [ ] 點數消耗分析
- [ ] 連續天數追蹤（streak）

### 商品功能

- [ ] 商品分類
- [ ] 優先順序排序
- [ ] 商品圖片上傳
- [ ] 兌換記念截圖

### 系統功能

- [ ] 多使用者支援（需加 NextAuth.js）
- [ ] 資料匯出（CSV / JSON）
- [ ] 資料備份自動化
- [ ] 歷史紀錄搜尋與篩選
- [ ] 點數期限設定（過期點數）

### 進階整合

- [ ] 行事曆整合（Google Calendar API）
- [ ] Webhook 通知（達成里程碑時）
- [ ] 定期報告（每週摘要 Email）
