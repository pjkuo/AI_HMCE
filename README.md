# AI_HMCE

AI-HMCE（AI 人機協作能力評量指標）獨立單元：匿名、單次施測的互動問卷。

- 學生作答（3 頁，約 3–5 分鐘）：https://pjkuo.github.io/AI_HMCE/
- 單元說明：https://pjkuo.github.io/AI_HMCE/about.html
- 教師頁：https://pjkuo.github.io/AI_HMCE/teacher.html（需教師金鑰）

## 架構

| 部分 | 位置 | 內容 |
|---|---|---|
| 前端 | 本儲存庫（GitHub Pages） | 作答頁、單元說明、教師頁 |
| 後端 | Google Apps Script（不公開） | 題庫、正解、核對、計分、作答品質標記 |
| 資料庫 | Google 試算表（不公開） | 匿名作答、樣本流程、模擬參數 |

- 本單元獨立運作，不與 ai-empower 共用程式或資料庫。
- 題目與正解不在本儲存庫。請勿提交後端程式、教師金鑰或作答資料。
- `config.js` 設定後端網址。
