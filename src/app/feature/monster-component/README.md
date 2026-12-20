# The Untouchable Angular Component：範例程式碼

對應文章：[The Untouchable Angular Component: How "Good Components" Slowly Become Monsters!](https://uxplanet.org/the-untouchable-angular-component-how-good-components-slowly-become-monsters-c32a12a35757)（Priyabrata Saha）

> 元件不會因為一個糟糕的決定變成怪物，而是因為**上百個各自合理的決定**。
> 問題不在行數，而在**職責**。

## 執行

```bash
npm start
# ❌ 壞味道：http://localhost:4200/monster/before
# ✅ 改善後：http://localhost:4200/monster/after/101

npx ng test --watch=false --include="src/app/feature/monster-component/**/*.spec.ts"
```

刪除訂單時，打開 DevTools Console 可以看到每個副作用的執行紀錄。

## 目錄結構

```
monster-component/
├── shared/                         # 兩個版本共用的模型與模擬後端
│   ├── order.models.ts
│   └── mock-backend.ts
├── before/
│   └── order-details-monster.ts    # ❌ 一個檔案做所有事
└── after/
    ├── order-details.page.ts       # Container：協調頁面
    ├── application/                # 協調層
    │   ├── order-details.facade.ts       # 資料流 + 使用者意圖
    │   ├── order-delete.workflow.ts      # 刪除流程（順序、失敗處理）
    │   └── order-deleted.effects.ts      # 刪除後副作用，一個副作用一個類別
    ├── domain/                     # 純函式，不依賴 Angular
    │   ├── discount.policy.ts            # 折扣規則（唯一一份）
    │   ├── order-permissions.ts          # 按鈕能不能出現
    │   └── order-ui-state.ts             # 狀態機
    ├── data/
    │   └── order.api.ts                  # 只負責跟後端溝通
    └── ui/                         # Presentational：只有 input / output
        ├── order-summary.ts
        ├── order-actions.ts
        ├── shipping-history.ts
        └── payment-details.ts
```

依賴方向只有一個：`ui ← page → facade → (domain, data, workflow)`。`domain` 不依賴任何東西。

## 壞味道對照表

| # | 壞味道（文章章節） | ❌ before 的樣子 | ✅ 消除方法 | ✅ after 的位置 |
|---|---|---|---|---|
| 1 | **元件變成迷你應用程式**<br>The Component Slowly Becomes the Application | `ngOnInit` 一次載入所有資料，要等全部 API 回來才顯示任何東西 | 頁面拆成 container + presentational 元件，每個區塊各有自己的 resource，先回來的先顯示 | `order-details.page.ts`、`ui/*` |
| 2 | **元件定義商業規則**<br>When Components Start Owning Business Rules | `calculateDiscount()` 的 if/else 寫在元件裡，還被複製到其他畫面 | 規則搬到 domain 的純函式，以資料表表達，全專案只有一份 | `domain/discount.policy.ts` |
| 3 | **Subscription 墳場**<br>Welcome to the Subscription Graveyard | 多個 `subscribe()` 各自改屬性，還有巢狀 subscribe | 用 `rxResource` 宣告資料來源，依賴關係寫在 `params`，衍生資料用 `computed`；完全沒有手動 subscribe | `application/order-details.facade.ts` |
| 4 | **Boolean 爆炸**<br>The Boolean Explosion | 12 個 boolean，`!loading && editing && !saving && ...` | 用 discriminated union 加上 `transition()` 狀態機，在型別上就寫不出不可能的狀態 | `domain/order-ui-state.ts` |
| 5 | **副作用堆積**<br>A Production Story I'll Never Forget | `deleteOrder()` 裡 9 行 fire-and-forget，沒人知道哪行能刪、順序能不能換 | 分成「前置條件、刪除、刪除後副作用」三段；每個副作用一個類別，寫清楚為什麼存在、誰負責 | `application/order-delete.workflow.ts`、`order-deleted.effects.ts` |
| 6 | **樣板變成怪物**<br>When the Template Becomes the Monster | 巢狀 `@if` 加上一長串按鈕條件 | 樣板只呼叫 `canDelete()`，規則放在 domain；用 `@switch` 對狀態分支 | `domain/order-permissions.ts`、`ui/order-actions.ts` |
| 7 | **永久的暫時程式碼**<br>Nothing Is More Permanent Than Temporary Code | `// TODO Remove after migration` | 確認後直接刪除，把移除寫進 Definition of Done；決策記在 commit 或 ADR | 已移除（見 `order-deleted.effects.ts` 註解） |
| 8 | **把程式碼搬走 ≠ 重構**<br>Moving Code Isn't the Same as Refactoring | （常見的錯誤解法）把元件內容全部塞進一個 2,500 行的 `OrderService` | 依**職責**拆：API、狀態、規則、流程、副作用各有一個家 | 整個 `after/` 的分層 |
| 9 | **測試在跟你作對**<br>When Your Tests Start Fighting You | 測試綁在元件內部實作，改個屬性名稱就壞 40 個測試 | 主要邏輯都是純函式，直接測行為；改寫元件內部不會讓測試失敗 | `domain/*.spec.ts`、`order-delete.workflow.spec.ts` |

## 幾個值得注意的點

### 換成 signal 不會讓設計自動變好

`before/` 刻意用 signal 寫（專案是 zoneless）。12 個 boolean signal 一樣是 12 個 boolean，
Signal First 解決的是「反應性」，不是「職責」。

### 「新需求要加在哪裡」變得很明確

以「加上推薦商品」為例：

- **before**：再加一個 `loadRecommendations()`、一個 `showRecommendations` boolean、樣板再多一層 `@if`
- **after**：新增 `ui/recommendations.ts`，facade 加一個 `rxResource`，頁面加一個標籤。
  既有的區塊都不用改，多人並行開發時也比較不會在同一個檔案裡發生 merge conflict。

### 每次 code review 都問一句

> **「這個職責真的屬於這裡嗎？」**

最好的時機不是元件已經 2,000 行的時候，而是你心裡想著「我再加一個東西就好」的那一刻。
