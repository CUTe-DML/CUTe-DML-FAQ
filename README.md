# 中國科技大學 行銷與流通管理系｜升學 FAQ

給高三同學與家長的常見問題解答網站。純靜態網頁（HTML / CSS / JavaScript），**不需要安裝任何工具、不需要建置**，放上 GitHub 後用 GitHub Pages 就能對外開放。

涵蓋 9 大分類、約 50 則問答：認識中國科大、認識行管系、招生與報名、學費與獎助學金、課程與學習、證照與競賽、實習與就業、國際交流、校園生活與交通；並提供「同學／家長」視角篩選、下拉式分類選單、關鍵字搜尋、單題分享連結、深色模式與列印友善版面。

## 資料夾結構

```
.
├── index.html          # 網站首頁
├── assets/
│   ├── style.css       # 樣式（支援手機、深色模式、列印）
│   ├── app.js          # 搜尋、篩選、展開收合等互動
│   └── favicon.svg     # 網站圖示
├── data/
│   └── faq-data.js     # ★ 所有問答內容都在這裡，日常維護只改這一個檔案
├── .nojekyll           # 告訴 GitHub Pages 不要用 Jekyll 處理
└── README.md
```

## 上傳到 GitHub 並開啟網頁

1. 在 GitHub 建立一個新的倉庫（Repository），例如 `dml-faq`。
2. 把本壓縮檔**解壓縮後的所有檔案**（包含 `.nojekyll` 這個隱藏檔）放到倉庫根目錄，commit 並 push。
   - 不使用指令也可以：在倉庫頁面點「Add file → Upload files」，把解壓縮後的檔案與資料夾拖進去。
3. 到倉庫的 **Settings → Pages**，在 **Build and deployment** 選擇：
   - Source：`Deploy from a branch`
   - Branch：`main`，資料夾 `/ (root)`，按 Save。
4. 約 1–2 分鐘後，網址會是 `https://<你的帳號>.github.io/<倉庫名稱>/`。

> 本機預覽：直接雙擊 `index.html` 就能開啟（資料以 `<script>` 載入，不需要啟動伺服器）。

## 如何新增或修改問答

打開 `data/faq-data.js`，在 `items` 陣列中複製一筆現有的問答，改掉內容即可：

```js
{
  id: "my-new-question",        // 唯一代號（英文／數字／連字號），也是分享連結 #q-my-new-question
  cat: "admission",             // 分類代號：school / dept / admission / fee / learn / license / career / global / life
  aud: "b",                     // s = 同學、p = 家長、b = 兩者皆關心
  q: "問題文字？",
  a: [
    "一般段落，可用 **粗體** 與 [連結文字](https://example.com)。",
    { ul: ["清單項目一", "清單項目二"] },
    { table: { head: ["欄位A", "欄位B"], rows: [["甲", "乙"]] } },
    { note: "黃色提醒框" }
  ],
  timely: true,                 // 內容逐年變動時加上，畫面會顯示「時效性」標籤
  src: ["recruit-schedule"],    // 資料來源代號（定義在檔案上方的 sources）
  tags: ["額外", "搜尋", "關鍵字"]
}
```

其他可調整的地方都在同一個檔案：頁首標題與提醒文字（`meta`）、常用連結（`links`）、聯絡資訊（`contacts`）、分類（`categories`）與資料來源（`sources`）。

## 每年更新時要檢查的題目

標示為「時效性」的題目，內容會逐年變動，建議每次招生季前核對一次：

| 題目 | 去哪裡核對 |
| --- | --- |
| 各管道報名、放榜日程（`adm-schedule`）、學測／統測日期（`adm-exams`） | [招生管道時程](https://recruit.cute.edu.tw/schedule/) |
| 學費（`fee-tuition`）、住宿費（`life-dorm`） | [校園生活](https://recruit.cute.edu.tw/campus_life/)、[學雜費標準表](https://acco.gm.cute.edu.tw/check-in) |
| 新生獎學金（`fee-scholar`） | [新生優秀獎勵及補助](https://recruit.cute.edu.tw/cute_scholarship/) |
| 班級數、實習制度、競賽成果、MSU 雙聯學位人數 | 系網「本系簡介」「實習專區」「最新消息」「MSU雙聯學位」 |

**目前版本的資料狀態**：整理於 2026/12/02。招生網的日程頁當時顯示的是 **115 學年度**，因此 `adm-schedule`、`adm-exams` 以 115 學年度為參考；116 學年度日程公布後，請更新這兩題。

## 資料來源與免責

內容整理自下列公開網頁，所有數字與規定皆以官方公告為準：

- 中國科技大學：<https://www.cute.edu.tw/>
- 招生中心：<https://recruit.cute.edu.tw/>
- 行銷與流通管理系：<https://dml.gm.cute.edu.tw/>

本專案不含校徽、照片等受著作權保護的圖像，只使用文字與自製圖示。若要加入校徽或系 Logo，請先確認取得使用授權。

## 技術備註

- 無第三方套件、無外部字型、無追蹤碼，載入快速、隱私友善。
- 所有文字以 `textContent` 與 DOM API 輸出，並只允許 `http(s)`、`mailto`、`tel` 連結，避免注入問題。
- 自動產生 `FAQPage` 結構化資料（JSON-LD），有助於搜尋引擎理解頁面。
- 鍵盤操作：按 `/` 快速跳到搜尋框，`Esc` 清除搜尋。
