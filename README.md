# 填充補償織圖實驗｜A／B 工作台

## Windows 11 啟動

需要 Python 3 與支援 WebAssembly 的瀏覽器。解壓縮或下載完整專案後，以 `C:\Users\JW\Desktop\crochet` 為專案資料夾，在終端機執行：

```powershell
cd C:\Users\JW\Desktop\crochet\dist
python -m http.server 8000
```

接著在瀏覽器開啟 [http://localhost:8000/](http://localhost:8000/)。

網站入口是 `dist/index.html`，所以必須先進入 `dist` 再啟動伺服器。若專案存放在其他位置，請將上面的路徑換成該專案的 `dist` 資料夾。保持終端機開啟；結束時按 Ctrl+C 停止伺服器。

直接雙擊 HTML 會使瀏覽器限制 Web Worker 及 Wasm 載入，請透過上述本機 HTTP 網址開啟。網站已附編譯好的引擎。

## 試跑

保留內建 8 cm 球形，將填充設為約 8 g、針目間距設為 5 mm，按「生成兩組織圖」。A 使用 8 cm 的目標模型，B 使用較小的補償空殼；兩組都用同樣的填充重量與針目間距。可各下載 STL、CrochetPARADE 文字指令及 JSON。5 mm 是試跑值，實作時請代入用同一紗線、勾針與短針樣片量得的間距。

| 檔案 | 用途 |
| --- | --- |
| `dist/index.html`、`dist/style.css` | 介面和排版 |
| `dist/fill-lab.js`、`dist/compensation.js` | 形變預覽、尺寸和空殼反推 |
| `dist/stl-worker.js`、`dist/export-worker.js` | STL 匯入及以毫米輸出 |
| `dist/remesh-ui.js`、`dist/remesh-worker.js` | 直接把 A／B 網格交給 Remesher，顯示結果及下載 |
| `dist/vendor/` | Rust 編譯的 Wasm、對應的原始碼壓縮檔和 GPL 授權 |
| `serve.py`、`Start-Windows.bat` | 本機啟動 |

上游引擎為 Svetlin Tassev 的 [CrochetPARADE Remesher](https://github.com/stassev/CrochetPARADE_Remesher)。若要修改 Rust，需要先解開 `dist/vendor/CrochetPARADE_Remesher-source.tar.gz`。在原始碼資料夾安裝 Wasm target（`rustup target add wasm32-unknown-unknown`），執行 `cargo build --release --target wasm32-unknown-unknown --lib`。將輸出的 `target/wasm32-unknown-unknown/release/crochet_remesh.wasm` 放到 `dist/vendor/` 並命名為 `crochet_remesh_wasm_bg.wasm`，保留相符的 JavaScript 包裝檔。

本版保留原站的示範物理參數與整體軸向縮放。尺寸表是模型預測，實際成品尺寸需要秤重及量測驗證。

## 站內 Remesher 操作

可分別生成 A、B，或依序生成兩組。進階設定提供引擎原生的起針方式、編織方向和引拔針開關。兩組一起生成時使用同一組設定。結果卡可旋轉 Remesher 生成的織面，以橘色虛線疊加接合位置，並下載 TXT、JSON、GLB。織面預覽是引擎生成的幾何，各組會自動縮放。GLB 封裝引擎輸出的 glTF 與二進位資料，使用引擎座標。


## 球體參考參數與63 mm小熊

新版移除任意補償百分比，改用球體資料估計有效外殼剛度，並共用於正向預測與空殼反推。可切回原示範模型作比較。按「載入63 mm小熊／1 g」可使用已檢查的STL。5 mm間距試跑輸出隨站附上。

估計假設、量測限制與實際引擎數值見 [驗證紀錄](docs/2026-12-12-teddy-validation.md)。這些程式檢查不保證小熊實物尺寸；生成指令仍包含需要核對的特殊接針。

檢查：`node tests/compensation.test.cjs`、`node tests/fill-ui.test.cjs`、`node tests/pattern-references.test.cjs`。


## 手作織圖顯示更新

- 預設短針優先，可選全短針或原針法；限制由引擎的操作優先序處理，不是把hdc/ss字樣替換成sc。針法變更後整套A/B會重新生成。
- Magic ring手作轉譯只處理可辨識的單點起始：一個中心鎖針、一個外圈鎖針及N個短針；外圈鎖針改為第一個短針，因此MR為N+1針。另檢查下一段使用的舊針目數一致。其他起始保留原鎖針，不能任意改成MR6。
- 同一個針目上的Z/FL/S/T別名合併成一個人類記號；定位與縫合都保留。手作TXT使用記號1、2等，原始TXT/JSON仍保留引擎語法。
- 全短針的小熊A/B已實際執行Wasm，主體無hdc/ss；但分支接合可能較多。短針優先保留少量中長針收尾。兩種模式皆未實鉤驗證。
- 檢查：`node tests/craft-pattern.test.cjs`、`node tests/remesh-config.test.mjs`。


## 預覽方向

上方模型、下方A/B及投影疊圖共用顯示方向。「上下翻轉視圖」僅對投影頂點套用X軸180度旋轉；原始網格、尺度、反推、STL匯出及起針設定維持不變，也不會清除已生成織圖。載入名稱以Easy_Bear_Head_40mm開頭的STL時預設翻正顯示，保留從下巴起針的檔案方向。


## 熊頭A/B逐項插針說明修正

重新跑同一個40mm熊頭、各填1g、5mm、全短針：A原始指令與上一版全短針相同，B亦相同。已重現短針優先A的混合六併針：與全短針A相比前9段相同，差異從第10段開始。短針優先B與全短針B的全部10段相同。

修正不是把中長針字樣換成短針，而是全短針模式由引擎重新計算。網站預設改成全短針，載入Easy_Bear_Head_40mm名稱的STL時亦選取全短針與MR。

轉譯保留每個併針針腳的定位，不能只把@FL附在整個scNtog後面。A第10段sc5tog的第2插入處為記號5；A第11段dec第1插入處為記號2。B第9段sc4tog第3插入處為記號7；B第10段sc5tog第1插入處為記號3。以上對照原始sc/scdec串接順序，屬語法與拓撲解讀，非實鉤驗證。複合指令整組定位與重複併針定位若有歧義，仍標示待核對，不提供猜測的逐針操作。

測試：tests/head-insertions.test.cjs 使用實際A/B引擎指令固定樣本，檢查四個定位插入序號、3sc同底針＋4inc產生11針、段末生成針目數與縫合端點。


## 中英文切換 / Language switching

頁首可切換繁體中文與 English，首次開啟預設繁中，瀏覽器會記住語言。切換僅更新顯示文字，不重新計算、不清除模型、參數或已生成的織圖，也會保留展開的逐項操作說明。

介面、動態狀態、公式說明、記號與逐項手作步驟都有英譯。英文針法名稱採美式術語（US terms）。「下載手作 TXT」依目前語言輸出；原始 TXT、JSON、GLB 與 STL 保持引擎格式。既有小熊試跑 ZIP 仍為中文範例，英文連結已註明。翻譯集中在 `dist/i18n.js`，新增動態文字請透過 `uiText` 或在呈現前呼叫 `FillI18n.localize`。

Use the header controls to switch between Traditional Chinese and English. Your browser remembers the language. Switching preserves model settings, generated results, camera controls and expanded instructions. Readable TXT follows the selected language; raw engine exports keep their original format. English crochet terminology uses US terms.

檢查：`node tests/i18n.test.cjs`。
