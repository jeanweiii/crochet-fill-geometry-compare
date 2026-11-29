# 填充補償織圖實驗

以相同針目間距生成兩組鉤織網格，比較填充補償是否改變排針前的外殼尺寸與生成織面。

| 組別 | 排針用外殼 |
| --- | --- |
| A 原尺寸基準 | 直接使用目標成品尺寸 |
| B 填充補償空殼 | 依指定棉花重量反推填充前的尺寸 |

## 本機執行

需要 Python 3 與支援 WebAssembly 的瀏覽器。在儲存庫根目錄執行：

```sh
python -m http.server 8000
```

開啟 http://localhost:8000/ 。

## 重現比較

1. 點選「試跑 8 cm 球體／7.44 g」。兩組使用 5 mm 的試跑針目間距。
2. 在「生成織面的 A／B 比較」查看同一毫米比例的並排織面與尺寸差。
3. 切換「投影疊圖」觀察置中後的輪廓重疊範圍。
4. 自訂實驗可用內建形狀或匯入封閉 STL，確認單位後再設定棉花重量與針目間距。

畫面和差值表比較填充前的生成織面。織面數為三角面數。補償模型的參數仍需透過實體鉤織與量測校正。

## 原始碼

- `compensation.js` 和 `fill-lab.js`：形變、尺寸補償及 STL 工作流程。
- `remesh-worker.js`：執行 WebAssembly Remesher。
- `remesh-preview.js`：同尺度並排、投影疊圖和尺寸比較。

CrochetPARADE Remesher 由 Svetlin Tassev 開發，依 GNU GPL v3 或後續版本授權。隨附 [授權](LICENCE.txt)及[對應原始碼](CrochetPARADE_Remesher-source.tar.gz)。
