/* Translate presentation only. Meshes, stitch references and engine exports stay intact. */
(() => {
  const english = {
    '填充補償織圖實驗｜A／B 幾何比較': 'Stuffing Compensation Lab | A/B Geometry Comparison',
    '填充補償織圖實驗': 'Stuffing Compensation Lab',
    '以同一個毫米尺度比較 Remesher 生成的原尺寸與填充補償織面。': 'Compare original-size and stuffing-compensated meshes from Remesher at the same millimeter scale.',
    '前往織面比較': 'Go to mesh comparison',
    '介面語言': 'Interface language',
    '模型外殼 · 拖曳旋轉': 'Model shell · Drag to rotate',
    '上下翻轉視圖': 'Flip view upside down',
    '只調整預覽方向；織圖沿用原起針方向。': 'Changes the preview orientation only. Patterns keep their original starting direction.',
    '填充前後的三維外殼比較': '3D shell comparison before and after stuffing',
    '綠色｜目前外殼': 'Green | Current shell',
    '虛線框｜0 g 外接範圍': 'Dashed box | Bounds at 0 g',
    '填充模型': 'Stuffing model',
    '球體參考參數（新形狀待驗證）': 'Sphere reference (unvalidated)',
    '原示範參數': 'Original demo parameters',
    '棉花填充重量': 'Stuffing weight',
    '模型尺寸 X × Y × Z': 'Model dimensions X × Y × Z',
    '各軸伸長率 X × Y × Z': 'Axis extension X × Y × Z',
    '模型體積變化': 'Model volume change',
    '填充狀態': 'Stuffing state',
    '模型最長邊（cm）': 'Longest model dimension (cm)',
    '套用尺寸': 'Apply size',
    '等比例調整模型尺寸，填充重量維持整數公克。': 'Resize the model proportionally; stuffing weight uses whole grams.',
    '載入 63 mm 小熊／1 g': 'Load 63 mm teddy bear / 1 g',
    '匯入 STL': 'Import STL',
    '選擇 STL 檔案': 'Choose STL file',
    '尚未選擇檔案': 'No file selected',
    'STL 單位': 'STL units',
    '毫米': 'Millimeters', '公分': 'Centimeters', '英吋': 'Inches',
    '內建形狀': 'Built-in shape',
    '球形': 'Sphere', '膠囊形': 'Capsule', '梨形': 'Pear', '長方體': 'Box', '橢球形': 'Ellipsoid', '環形': 'Torus',
    '直徑 8 cm 球體': '8 cm diameter sphere',
    '長方體（8 × 5 × 4 cm）': 'Box (8 × 5 × 4 cm)',
    '橢球形（10 × 7 × 5 cm）': 'Ellipsoid (10 × 7 × 5 cm)',
    '環形（外徑 8 cm）': 'Torus (8 cm outer diameter)',
    '取消匯入': 'Cancel import', '回到球體': 'Reset to sphere',
    '畫面顯示外殼形變。檔案在瀏覽器內讀取。請使用封閉、無自交的外殼，並選對 STL 單位。匯入在背景執行。大型網格會使用抽樣預覽，尺寸與體積仍取自完整網格。': 'The preview shows shell deformation. Files are read in your browser. Use a closed shell without self-intersections and select the correct STL units. Imports run in the background. Large meshes use a sampled preview; dimensions and volume still come from the complete mesh.',
    '產生織圖前的尺寸補償': 'Size compensation before pattern generation',
    '沿用匯入模型尺寸及上方棉花重量': 'Use the current model size and stuffing weight above',
    '用原始模型的比例設定成品尺寸，再依預定棉花克數反推空殼。': 'Set the finished size using the original model proportions, then solve for the empty shell at the planned stuffing weight.',
    '成品最長邊（cm）': 'Longest finished dimension (cm)',
    '沿用目前模型尺寸': 'Use current model size',
    '預定棉花重量（整數 g）': 'Planned stuffing weight (whole g)',
    '輸入模型尺寸對照（X × Y × Z，cm；未含織面離散誤差）': 'Input model dimensions (X × Y × Z, cm; mesh discretization error excluded)',
    '組別': 'Group', '鉤織空殼': 'Empty crochet shell', '填充後模型預測': 'Predicted dimensions after stuffing',
    'A｜原尺寸': 'A | Original size', 'B｜填充補償': 'B | Stuffing compensation',
    '下載 A｜成品目標 STL': 'Download A | Target STL',
    '下載 B｜補償 STL': 'Download B | Compensated STL',
    '可下載目前形狀的兩份完整網格。': 'Download both complete meshes for the current shape.',
    '下載檔以毫米表示。下方會直接使用這兩份網格。補償採各軸整體縮放，目前參數由球體資料估計，新形狀的填充後尺寸仍須量測驗證。': 'Downloads use millimeters. Both meshes are passed directly to the workbench below. Compensation uses global scaling along each axis, with parameters estimated from sphere data. Stuffed dimensions of new shapes still need measurement validation.',
    'Remesher 織圖工作台': 'Remesher pattern workbench',
    '同一個針目間距會套用到兩組。A 以目標尺寸直接鉤織，B 以反推的補償空殼鉤織。兩組完成後填入相同克數，再量測 X、Y、Z。': 'Both groups use the same stitch spacing. Crochet A directly at the target size and B from the calculated compensated shell. Add the same stuffing weight to each, then measure X, Y and Z.',
    '針目間距（mm）': 'Stitch spacing (mm)',
    '63 mm 小熊／1 g／5 mm 試跑包：': '63 mm teddy bear / 1 g / 5 mm demo packages: ',
    '下載短針優先 A／B': 'Download sc-first A/B (Chinese sample)',
    '下載全短針 A／B': 'Download sc-only A/B (Chinese sample)',
    '。包含 MR 起針與手作 TXT，尚未經小熊實鉤驗證。': '. Includes MR starts and human-readable TXT; these teddy bear patterns have not been validated by crocheting.',
    '使用 Excel 紗線和 3.5 mm 勾針製作短針樣片後，量 10 針的寬度（mm）再除以 10。5 mm 是試跑值。': 'Make a single crochet swatch with Excel yarn and a 3.5 mm hook. Measure the width of 10 stitches in millimeters and divide by 10. The 5 mm value is for demonstration.',
    '針法模式': 'Stitch mode',
    '全短針（本次實驗建議）': 'Single crochet only (recommended)',
    '短針優先（可能含中長針收尾）': 'Sc-first (may finish with hdc)',
    '引擎原設定（可含其他針法）': 'Engine default (mixed stitches)',
    '兩種短針模式都會重新計算織圖。短針優先保留少量其他針法收尾；全短針模式可能增加分段與縫合，兩者仍可能需要多針併一。': 'Both single crochet modes recalculate the pattern. Sc-first may retain a few other stitches for finishing; sc-only may add segments and seams. Both modes may require multi-stitch decreases.',
    '進階織圖設定': 'Advanced pattern settings',
    '起針方式': 'Starting method', 'Magic ring（魔術環）': 'Magic ring (MR)', '引擎預設': 'Engine default',
    '單點／鎖針起針': 'Point / chain start', '鏈式起針': 'Slit chain start',
    '編織方向': 'Crochet direction', '逆時針': 'Counterclockwise', '順時針': 'Clockwise', '允許引拔針': 'Allow slip stitches',
    '魔術環依起始接針數轉譯；若輸出不符合條件，會保留鎖針並註明。': 'The magic ring translation follows the initial attachment count. If the output is incompatible, the chain start is retained with a note.',
    '生成兩組織圖': 'Generate both patterns', '試跑 8 cm 球體／8 g': 'Run demo: 8 cm sphere / 8 g',
    '只生成 A': 'Generate A only', '只生成 B': 'Generate B only', '停止生成': 'Stop generation',
    '生成織面的 A／B 比較': 'A/B comparison of generated meshes',
    '並排織面': 'Side-by-side meshes', '投影疊圖': 'Projection overlay', '視角': 'View',
    '立體': '3D', '正面 XZ': 'Front XZ', '側面 YZ': 'Side YZ', '頂視 XY': 'Top XY', '自由旋轉': 'Free rotation',
    'A｜原尺寸基準': 'A | Original-size baseline', 'B｜填充補償空殼': 'B | Compensated empty shell',
    'A 組織面。用方向鍵可同步旋轉。': 'Group A mesh. Use arrow keys to rotate both views.',
    'B 組織面。用方向鍵可同步旋轉。': 'Group B mesh. Use arrow keys to rotate both views.',
    '只有 A 的區域': 'A only', '只有 B 的區域': 'B only', '重疊區域': 'Overlap',
    'A 與 B 的投影疊圖。用方向鍵可旋轉。': 'Projection overlay of A and B. Use arrow keys to rotate.',
    'Remesher 輸出量測': 'Remesher output measurements', '項目': 'Measure',
    'A 原尺寸': 'A original size', 'B 補償': 'B compensated', '差值 B − A': 'Difference B − A',
    '尺寸取自生成織面的三軸外接範圍。織面數計算 Remesher 的三角面，可用來對照網格細分程度。最終針數要另看針目指令。': 'Dimensions are the axis-aligned bounds of the generated meshes. Face counts refer to Remesher triangles and indicate mesh subdivision. Check the stitch instructions for the final stitch counts.',
    'Remesher 引擎與授權': 'Remesher engine and license',
    '使用 Svetlin Tassev 的 CrochetPARADE Remesher Rust 引擎，透過 WebAssembly 在瀏覽器背景執行。在本站可旋轉生成的織面、查看針目指令和下載結果。實際鉤織前請檢視指令及接合位置。': 'Uses Svetlin Tassev’s CrochetPARADE Remesher Rust engine through WebAssembly in a browser background worker. Rotate the generated meshes, inspect stitch instructions and download results here. Review instructions and joining locations before crocheting.',
    '上游專案': 'Upstream project', 'Remesher 原始碼': 'Remesher source', 'GPL 授權': 'GPL license',
    '公式怎麼用在這個網站？': 'How are the formulas used here?',
    '滑桿提供棉花重量。程式依序算出腔體容量、棉花何時受壓，以及外殼被撐開後的尺寸。': 'The slider sets stuffing weight. The model calculates cavity volume, when the stuffing becomes compressed, and the shell dimensions after expansion.',
    '算起始腔體體積 V₀': 'Initial cavity volume V₀',
    '預設球體的半徑是 4 cm，所以 V₀ = 4πr³ ÷ 3 ≈ 268 cm³。匯入 STL 時，程式先依你選的單位換算成公分，再用封閉網格算體積。網站把這個體積視為起始腔體容量。': 'The default sphere has a 4 cm radius, so V₀ = 4πr³ ÷ 3 ≈ 268 cm³. Imported STL coordinates are converted to centimeters using the selected units. The volume of the closed mesh is treated as the initial cavity capacity.',
    '用克數估算棉花填滿的門檻': 'Estimate the loose-fill threshold from weight',
    '鬆散棉花體積 V': 'Loose stuffing volume V',
    '= m ÷ ρ₀。m 是滑桿選的重量，ρ₀ 是示範用的鬆散堆積密度 0.025 g/cm³。例如 5 g 約佔 200 cm³，小於球體的 268 cm³，所以畫面顯示「鬆散填入」。填滿門檻是 ρ₀ × V₀ ≈ 6.7 g。目前滑桿上限依所選模型的 B 可反推範圍設定，不是建議填充量。': '= m ÷ ρ₀. Here m is the selected weight and ρ₀ is the demo loose bulk density, 0.025 g/cm³. For example, 5 g occupies about 200 cm³, below the sphere’s 268 cm³, so the state is “Loose fill.” The threshold is ρ₀ × V₀ ≈ 6.7 g. The slider maximum follows the inverse solver’s range for B; it is not a recommended stuffing weight.',
    '外殼伸長怎麼算？': 'How is shell extension calculated?',
    '令 r = m ÷ (ρ₀V₀)，L 為三軸對數伸長量的總和，κ 為有效外殼相對剛度。程式解 exp(L) + κL = r；若 r ≤ 1，則 L = 0。κ 越大，同重量下的伸長越少。': 'Let r = m ÷ (ρ₀V₀), L be the sum of logarithmic extensions along the three axes, and κ be effective relative shell stiffness. The model solves exp(L) + κL = r; when r ≤ 1, L = 0. Larger κ gives less extension at the same weight.',
    '原示範模型使用 κ = 1；球體參考模式用既有球體資料估計 κ ≈ 8.68。這是整體流程的有效參數，可能吸收針目間距、Remesher 與量測誤差，不能解讀為獨立量得的材料彈性係數，也不能保證適用新形狀。': 'The original demo uses κ = 1. Sphere reference mode estimates κ ≈ 8.68 from existing sphere data. This effective parameter may absorb stitch-spacing, Remesher and measurement errors. It is not an independently measured material elastic modulus and is not guaranteed to apply to new shapes.',
    '三軸尺寸與反推': 'Axis dimensions and inverse compensation',
    '各軸權重 wᵢ = 該軸空殼尺寸 ÷ 三軸尺寸總和；各軸伸長 sᵢ = exp(Lwᵢ)，填充後尺寸為空殼尺寸乘 sᵢ。畫面、尺寸表與 STL 反推共用同一組 κ，不再額外乘任意補償百分比。': 'Axis weight wᵢ equals that empty-shell dimension divided by the sum of all three dimensions. Axis stretch sᵢ = exp(Lwᵢ); stuffed dimensions equal empty dimensions multiplied by sᵢ. The preview, dimension table and inverse STL calculation share the same κ, without an extra arbitrary compensation percentage.',
    '反推使用 m ÷ (ρ₀V目標) − 1 = κL exp(−L)，取連接零載荷的 L ≤ 1 分支，再迭代求空殼三軸。可反推上限為 ρ₀V目標(1 + κ/e)。這個界限只表示模型求解範圍。': 'The inverse calculation uses m ÷ (ρ₀V_target) − 1 = κL exp(−L), taking the L ≤ 1 branch connected to zero load, then iteratively solving the three empty-shell dimensions. The upper weight limit is ρ₀V_target(1 + κ/e). This limit describes the solver’s range only.',
    '非球形的限制': 'Limitations for non-spherical shapes',
    '三軸權重依外接尺寸分配，尚未辨識小熊頭、耳朵、四肢等局部剛度與填充分布。小模型的毫米級差異也可能在整數針目中消失。請以生成後的織面尺寸與針目指令一併檢查。': 'Axis weights follow the bounding dimensions. Local stiffness and stuffing distribution in the teddy bear’s head, ears and limbs are not modeled. Millimeter differences in small models may disappear when converted to whole stitches. Check both generated mesh dimensions and stitch instructions.',
    '方法來源與適用範圍': 'Method source and scope',
    '內部壓力與彈性外殼耦合的概念參考': 'The coupling of internal pressure and an elastic shell is informed by ',
    'Matyka 與 Ollila 的軟體壓力模型': 'Matyka and Ollila’s pressure model for soft bodies',
    '。棉花壓縮、密度及外殼模型是本網站的簡化假設；球體參考模式僅用單組球體資料估計有效剛度，未經獨立樣本驗證。非球形的方向權重也是示範假設。模型採各軸全域伸縮，省略局部鼓包、纖維分布、重力及空殼塌陷。實驗時可用同一鉤織樣本逐次加入已秤重的棉花，量測三軸尺寸並與網站結果比較。': '. Stuffing compression, density and the shell model are simplified assumptions of this site. Sphere reference mode estimates effective stiffness from one sphere dataset and has not been validated on independent samples. Direction weights for non-spherical shapes are also demo assumptions. Global axis scaling omits local bulging, fiber distribution, gravity and empty-shell collapse. For experiments, progressively add weighed stuffing to the same crochet sample, measure all three dimensions and compare with the predictions.',
    '空腔': 'Empty cavity', '受壓並撐開外殼': 'Compressed; shell expanding', '鬆散填入': 'Loose fill',
    '重量維持整數公克；針目間距須沿用實際樣片設定。': 'Use whole grams and the stitch spacing measured from your swatch.',
    '正在讀取 STL…': 'Reading STL…',
    '背景處理中止，可能是裝置資源不足。請嘗試簡化 STL。': 'Background processing stopped, possibly due to limited device resources. Try simplifying the STL.',
    '模型下載失敗，請重試或手動匯入。': 'Model download failed. Retry or import the file manually.',
    '原示範參數；尚未校正。': 'Original demo parameters; not calibrated.',
    '採用球體資料估計的有效外殼剛度。此估計也可能包含針目間距與織圖誤差；小熊與其他形狀尚待實物驗證。': 'Uses effective shell stiffness estimated from sphere data. The estimate may include stitch-spacing and pattern errors; the teddy bear and other shapes still need physical validation.',
    '請輸入大於 0 的成品尺寸，以及 0 或正整數的棉花重量（g）。': 'Enter a finished size greater than 0 and a stuffing weight of 0 or a positive whole number of grams.',
    '此重量下模型未預測外殼伸長，因此 A 與 B 的尺寸相同。': 'The model predicts no shell extension at this weight, so A and B have the same dimensions.',
    '正在準備完整網格…': 'Preparing the complete mesh…',
    '匯出中止，請嘗試簡化 STL 網格後再試。': 'Export stopped. Try simplifying the STL mesh and retrying.',
    '設定或模型已變更，請重新生成織圖。': 'Settings or model changed. Generate the patterns again.',
    '背景程式中止。': 'Background worker stopped.',
    '準備生成織圖。A、B 計算完成後一起顯示並排模型。': 'Preparing patterns. The side-by-side models will appear together when A and B are ready.',
    '已停止生成。': 'Generation stopped.',
    '全短針': 'Single crochet only', '短針優先': 'Prefer single crochet', '原針法': 'Original stitch settings',
    '查看 CrochetPARADE 指令': 'View CrochetPARADE instructions', '下載手作 TXT': 'Download readable TXT',
    '下載原始 TXT': 'Download raw TXT', '下載原始 JSON': 'Download raw JSON', '下載原始 GLB': 'Download raw GLB',
    '以兩組外接範圍的中心對齊。彩色邊緣代表該視角下只有其中一組覆蓋的區域。': 'The centers of the two bounding boxes are aligned. Colored edges show regions covered by only one group in this view.',
    '兩窗共用毫米比例與視角。拖曳任一模型或用方向鍵旋轉。虛線標示接合處。': 'Both views share the same millimeter scale and camera angle. Drag either model or use arrow keys to rotate. Dashed lines indicate seams.',
    '織面數': 'Mesh faces', 'X 寬度': 'X width', 'Y 深度': 'Y depth', 'Z 高度': 'Z height',
    'STL 的尺寸無法正規化。': 'The STL dimensions could not be normalized.',
    '引擎沒有產生可用的針目指令。': 'The engine did not produce usable stitch instructions.',
    'STL 含有無效座標。': 'The STL contains invalid coordinates.',
    'STL 含有重複頂點的三角面。': 'The STL contains a triangle with repeated vertices.',
    'STL 網格有重疊邊或面方向不一致。': 'The STL has overlapping edges or inconsistent face orientations.',
    '無法辨識 STL 格式。': 'The STL format could not be recognized.',
    'STL 三角面資料不完整。': 'The STL triangle data is incomplete.',
    'STL 網格有開口，無法可靠計算體積。': 'The STL mesh has open edges, so its volume cannot be calculated reliably.',
    '模型的體積或尺寸無效。': 'The model volume or dimensions are invalid.',
    '匯出座標超出 STL 可表示的範圍。': 'Export coordinates exceed the STL numeric range.',
    '匯出座標無效。': 'Export coordinates are invalid.',
    '操作段': 'Segment', '鉤織指令': 'Crochet instructions', '生成針目數': 'Stitches created',
    '需核對接針': 'Check attachments', '待核對接針': 'Check attachments', '逐項操作說明': 'Step-by-step instructions',
    '記號扣位置與用途': 'Marker locations and uses', '收尾接合': 'Finishing joins', '收尾接合：': 'Finishing joins:',
    'MR、併針與收尾說明': 'MR, decreases and finishing',
    'sc＝短針；inc＝同一針目鉤2sc；dec＝二針併一；sc3tog＝三針併一。記號1、2…用記號扣或不同顏色線頭標示；同一針只需一個記號。放記號時夾在前一項指令最後完成的針目上。以下為操作段，不一定是一整圈。': 'US crochet terms: sc = single crochet; inc = 2sc in one stitch; dec = sc2tog; sc3tog = decrease 3 stitches into 1. Markers 1, 2, etc. can be stitch markers or contrasting yarn. Use one marker per stitch. Place each marker on the last stitch completed by the preceding instruction. Each segment is an operation path and may not be a full round.',
    '此起始段無法安全轉成魔術環，保留原鎖針起針。': 'This start cannot be safely converted to a magic ring; the original chain start is retained.',
    'MR（Magic ring，魔術環）：用可拉緊的線圈起針，依本組指定數量鉤短針，再拉線尾收緊。MR 5sc 是5針，不是一律6針。': 'MR (magic ring): Start with an adjustable loop, work the specified number of single crochet stitches into it, then pull the tail tight. MR 5sc means 5 stitches; it is not always 6.',
    'sc3tog：接下來3個舊針目各插針、掛線拉出一圈，鉤針有4圈時掛線拉過全部，完成1個新針目；不是連鉤3個短針。sc4tog等依相同方式增加插入的舊針目數。': 'sc3tog: Insert into each of the next 3 existing stitches, yarn over and draw up a loop each time. With 4 loops on the hook, yarn over and draw through all loops to make 1 new stitch. For sc4tog and larger decreases, increase the number of insertion points accordingly.',
    '「回接記號」代表插針位置改到先前標記的針目，不能忽略。若併針中含回接，需依原始針序核對。': '“Work into marker” changes the insertion point to a previously marked stitch. Follow it explicitly. If a decrease includes such an attachment, check the original stitch order.',
    '封口前秤好並填入本組棉花重量。完成所有接合後留線尾、收口、藏線。特殊接合與手作轉譯仍待實鉤驗證。': 'Weigh and add the group’s stuffing before closing. Complete all joins, leave a yarn tail, close the opening and weave in the ends. Special joins and the readable translation still need physical validation.',
    '手作織圖：sc＝短針；inc＝同一針目鉤2sc；dec＝2個舊針目併成1sc；sc3tog＝3個舊針目併成1sc。': 'Readable pattern (US terms): sc = single crochet; inc = 2sc in one stitch; dec = sc2tog; sc3tog = decrease 3 existing stitches into 1sc.',
    '以下是依操作順序排列的「段」，不保證每段是一整圈。': 'The segments below follow operation order; a segment is not necessarily a full round.',
    '此起始段未通過魔術環轉譯條件，保留原鎖針。': 'This start does not meet the magic ring conversion conditions; the original chain start is retained.',
    '封口前填入本組指定重量。特殊接合與併針保留原始指令供核對；手作轉譯尚未經實物驗證。': 'Add the specified stuffing weight before closing. Retain the raw instructions to check special joins and decreases; the readable translation has not been physically validated.'
  };

  // Full-message templates keep values and user-supplied filenames separate from wording.
  const messages = [
    [/^(\d+) g · 模型可反推上限$/, (_, n) => `${n} g · Inverse-model limit`],
    [/^鬆散填滿門檻約 (.+) g，模型反推上限約 (.+) g。此為計算範圍，不代表實際可填容量。$/, (_, a, b) => `Loose-fill threshold ≈ ${a} g; inverse-model limit ≈ ${b} g. These are calculation limits, not actual stuffing capacity.`],
    [/^目前尺寸沒有可反推的正整數重量。使用 1 g 時，本模型最長邊至少約需 (.+) cm。$/, (_, n) => `No positive whole-gram weight is solvable at this size. For 1 g, this model needs a longest dimension of about ${n} cm or more.`],
    [/^兩組各填 (.+) g。A 沿用原始模型尺寸，B 依相同克數反推。上方模型顯示 A 填充後的預測。$/, (_, n) => `Add ${n} g to each group. A uses the original model size; B is solved at the same weight. The upper preview predicts A after stuffing.`],
    [/^此重量超過 B 的可反推範圍。請將重量降至 (.+) g 以下或調大目標尺寸。仍可單獨生成 A。$/, (_, n) => `This weight exceeds B’s inverse-model range. Use ${n} g or less, or increase the target size. You can still generate A alone.`],
    [/^空殼尺寸相對於目標縮小 (.+)（X × Y × Z）。$/, (_, n) => `Empty-shell reduction relative to target: ${n} (X × Y × Z).`],
    [/^目前模型｜(.+)（([\d,]+) 面）$/, (_, file, n) => `Current model | ${file} (${n} faces)`],
    [/^目前模型｜(.+)$/, (_, shape) => `Current model | ${translate(shape)}`],
    [/^正在檢查網格｜(.+) 面$/, (_, n) => `Checking mesh | ${n} faces`],
    [/^(.+)。匯入失敗：(.+)$/, (_, label, reason) => `${translate(label)}. Import failed: ${translate(reason)}`],
    [/^(.+)。已取消匯入。$/, (_, label) => `${translate(label)}. Import canceled.`],
    [/^匯出失敗：(.+)$/, (_, reason) => `Export failed: ${translate(reason)}`],
    [/^已準備下載 (.+)$/, (_, name) => `Ready to download ${name}`],
    [/^(.+)的 CrochetPARADE 指令$/, (_, label) => `${translate(label)} CrochetPARADE instructions`],
    [/^(.+) · 針目間距 (.+) mm · (\d+) 段編織路徑 · (\d+) 個織面(?: · 特殊接針需核對：(.+))?$/, (_, mode, mm, paths, faces, review) => `${translate(mode)} · Stitch spacing ${mm} mm · ${paths} path segments · ${faces} mesh faces${review ? ' · Check special attachments: ' + translate(review) : ''}`],
    [/^預定填充 (.+) g／組 · 針目間距 (.+) mm · 填充前的生成織面$/, (_, mass, mm) => `Planned stuffing ${mass} g per group · Stitch spacing ${mm} mm · Generated meshes before stuffing`],
    [/^(.+)：正在準備 STL…$/, (_, label) => `${translate(label)}: Preparing STL…`],
    [/^(.+)：Remesher 正在生成織圖，可以停止。$/, (_, label) => `${translate(label)}: Remesher is generating the pattern. You can stop it.`],
    [/^(.+)：正在整理結果，全部完成後一起顯示…$/, (_, label) => `${translate(label)}: Preparing results; all views will appear together…`],
    [/^兩組織圖已生成。每組各填 (.+) g。$/, (_, mass) => `Both patterns are ready. Add ${mass} g to each group.`],
    [/^織圖已生成。預定填充 (.+) g。$/, (_, mass) => `Pattern ready. Planned stuffing: ${mass} g.`],
    [/^(.+)。可調整針目間距或檢查網格後重試。$/, (_, reason) => `${reason.split('；').map(translate).join('; ')} Adjust stitch spacing or check the mesh, then retry.`],
    [/^(A｜原尺寸基準|B｜填充補償空殼)：(.+)$/, (_, group, reason) => `${translate(group)}: ${translate(reason)}`],
    [/^記號(\d+)：在第(\d+)段看到「放記號(\d+)」時夾上，保留至該處的回接與收尾全部完成。$/, (_, marker, segment, placed) => `Marker ${marker}: Place it when you reach “place marker ${placed}” in segment ${segment}. Keep it until all attachments and finishing at this location are complete.`],
    [/^記號(\d+) 與 記號(\d+) 接合，先保留記號，依原順序處理。$/, (_, a, b) => `Join marker ${a} to marker ${b}. Keep the markers and follow the original order.`],
    [/^記號(\d+) 與 記號(\d+) 接合。$/, (_, a, b) => `Join marker ${a} to marker ${b}.`],
    [/^(.+) 與 (.+) 接合，先保留記號，依原順序處理。$/, (_, a, b) => `Join ${translate(a)} to ${translate(b)}. Keep the markers and follow the original order.`],
    [/^(.+) 與 (.+) 接合。$/, (_, a, b) => `Join ${translate(a)} to ${translate(b)}.`],
    [/^第(\d+)段：(.+)｜生成針目數：(.+)$/, (_, n, instruction, count) => `Segment ${n}: ${translate(instruction)} | Stitches created: ${translate(count)}`],
    [/^步驟(\d+)：(.+)$/, (_, n, step) => `Step ${n}: ${translate(step)}`]
  ];

  // The parser keeps its canonical wording. Translate its human-readable presentation
  // at the boundary, preserving stitch order, counts, aliases and attachment indices.
  const craftRules = [
    [/魔術環內鉤 (\d+) 個短針，再拉緊線尾。/g, 'Work $1sc into the magic ring, then pull the yarn tail tight. '],
    [/魔術環內鉤 (\d+) 個短針，拉緊線尾。將起始鎖針的位置改作第一個短針，後續接針數維持不變。/g, 'Work $1sc into the magic ring and tighten the tail. The starting chain is replaced by the first sc, preserving the following attachment count. '],
    [/完成這項最後一個新針目後放記號\s*(\d+)/g, 'After completing the last new stitch of this operation, place marker $1'],
    [/在 (.+?) 接上新工作線，接著按下一項開始鉤。/g, 'Join new working yarn at $1, then follow the next operation. '],
    [/移過 (\d+) 個舊針目，不生成新針目。/g, 'Move past $1 existing stitches without creating a new stitch. '],
    [/此項尚未確認手作方式，請核對原始指令：/g, 'The manual method is unconfirmed; check the raw instruction: '],
    [/在下一個舊針目內鉤 (\d+) 個 (\w+)，再移到下一個舊針目。/g, 'Work $1 $2 into the next existing stitch, then advance to the following stitch. '],
    [/接下來 (\d+) 個舊針目，每個各鉤 (\d+) 個 (\w+)，共生成 (\d+) 針。/g, 'Work $2 $3 into each of the next $1 existing stitches, creating $4 stitches in total. '],
    [/此複合指令的定位作用範圍尚未確認，暫不提供逐針操作；請核對原始指令。/g, 'The attachment scope of this compound instruction is unconfirmed. Check the raw instruction before proceeding. '],
    [/在 (.+?) 所在的舊針目鉤 (\d+) 個 (\w+)。/g, 'Work $2 $3 into the existing stitch at $1. '],
    [/在前一針使用的同一個舊針目，再鉤 (\d+) 個 (\w+)。/g, 'Work another $1 $2 into the same existing stitch used by the preceding operation. '],
    [/接下來 (\d+) 個舊針目，各鉤 1 個 (\w+)。/g, 'Work 1 $2 into each of the next $1 existing stitches. '],
    [/此項含不同針法的併針，手作步驟尚未驗證；請先停止，核對原始指令。/g, 'This decrease mixes stitch types and its manual steps are unvalidated. Stop and check the raw instruction. '],
    [/連做 (\d+) 次以下併針，每次生成 1 個新針目。/g, 'Repeat the following decrease $1 times, creating 1 new stitch each time. '],
    [/把 (\d+) 個指定插入處併成 1 個短針；先保留各次拉出的線圈。/g, 'Decrease the $1 specified insertion points into 1sc, keeping each drawn-up loop on the hook. '],
    [/第(\d+)個插入處：改插 (.+?) 所在的針目，掛線拉出一圈。/g, 'Insertion $1: Insert into the stitch at $2, yarn over and draw up a loop. '],
    [/第(\d+)個插入處：前一針使用的同一個舊針目，掛線拉出一圈。/g, 'Insertion $1: Use the same existing stitch as the preceding operation; yarn over and draw up a loop. '],
    [/第(\d+)個插入處：接下來的舊針目，掛線拉出一圈。/g, 'Insertion $1: Use the next existing stitch; yarn over and draw up a loop. '],
    [/第(\d+)個插入處：上一個插入處之後的下一個舊針目，掛線拉出一圈。/g, 'Insertion $1: Advance to the existing stitch after the last insertion; yarn over and draw up a loop. '],
    [/鉤針有 (\d+) 圈時，掛線拉過全部線圈，完成 1 針。/g, 'With $1 loops on the hook, yarn over and draw through all loops to complete 1 stitch. '],
    [/記號(\d+) 標記位於 第(\d+)段，位置見該段的放記號提示。/g, 'Marker $1 is in segment $2; see that segment’s marker-placement note. '],
    [/([^ ]+) 找不到對應標記，需核對原始指令。/g, 'No matching label was found for $1; check the raw instruction. '],
    [/重複併針附帶定位，尚未確認各插入處；請核對原始指令。/g, 'A repeated decrease has an attachment with unconfirmed insertion points; check the raw instruction. '],
    [/整組複合指令附帶定位，需核對定位作用於哪個插入處。/g, 'A compound instruction has an attachment; check which insertion point it applies to. '],
    [/混合併針依序使用 (\d+) 個舊針目，各部分共用同一個完成後針目。針法順序為 (.+?)。/g, 'The mixed decrease uses $1 existing stitches in order and shares one completed stitch. Stitch order: $2. '],
    [/短針＋引拔針二併一：①插入下一個舊針目，掛線拉出線圈，鉤針留 2 圈。②直接插入再下一個舊針目，掛線，將線一次拉過該舊針目與鉤針上的 2 圈，完成 1 個新針目。若已將前一段最後的短針鉤完，先退回該短針的最後一次掛線，再做此併針。此為依接針圖轉譯的操作，尚未實鉤驗證。/g, 'Sc + slip-stitch decrease: (1) Insert into the next existing stitch, yarn over and draw up a loop, leaving 2 loops on the hook. (2) Insert into the following existing stitch, yarn over and draw through that stitch and both hook loops to create 1 new stitch. If the preceding sc is already complete, undo its final yarn-over before making this decrease. This translation from the attachment graph has not been validated by crocheting. '],
    [/此混合組合仍需核對手作步驟，請先停在該組合前，保留原始指令與線圈。/g, 'The manual steps for this mixed combination need checking. Stop before it and retain the raw instructions and live loops. '],
    [/（需核對前一針的接合）/g, ' (check the preceding stitch attachment)'],
    [/未找到的記號（([^）]+)）/g, 'unresolved marker ($1)'],
    [/同前一舊針目再鉤 /g, 'in the same existing stitch, work '],
    [/（同一舊針目）/g, ' (in the same existing stitch)'],
    [/(\d+)次〔/g, '$1 times ['],
    [/接新線於 /g, 'join new yarn at '], [/接新線/g, 'join new yarn'],
    [/跳過 (\d+) 個舊針目/g, 'skip $1 existing stitches'],
    [/第(\d+)個插入處用 /g, 'insertion $1 into '],
    [/定位作用範圍需核對/g, 'check attachment scope'],
    [/回接記號/g, 'work into marker '], [/放記號/g, 'place marker '], [/記號(\d+)/g, 'marker $1'],
    [/標記 /g, 'place marker '], [/接入 /g, 'work into '],
    [/混合(\d+)針併一（/g, 'mixed $1-stitch decrease ('],
    [/(sc|ss|hdc|dc|tr|dtr) (\d+) 針併一/g, '$1$2tog'],
    [/三捲長針/g, 'double treble crochet'], [/長長針/g, 'treble crochet'], [/中長針/g, 'half double crochet'],
    [/短針/g, 'single crochet'], [/引拔針/g, 'slip stitch'], [/長針/g, 'double crochet'],
    [/第(\d+)段/g, 'segment $1'], [/〔/g, '['], [/〕/g, ']'],
    [/（/g, '('], [/）/g, ')'], [/；/g, '; '], [/、/g, ', '], [/。/g, '. ']
  ];

  const textSources = new WeakMap();
  const attributeSources = new WeakMap();
  let language = 'zh-Hant';
  try { if (localStorage.getItem('crochet-fill-language') === 'en') language = 'en'; } catch {}

  function translate(source) {
    source = String(source);
    if (language !== 'en') return source.replace(/第(\d+)段/g, 'ROW R$1');
    const trimmed = source.trim();
    if (!trimmed) return source;
    let result = english[trimmed];
    if (result === undefined) {
      for (const [pattern, render] of messages) {
        const match = pattern.exec(trimmed);
        if (match) { result = render(...match); break; }
      }
    }
    if (result === undefined) {
      result = trimmed;
      for (const [pattern, replacement] of craftRules) result = result.replace(pattern, replacement);
    }
    result = result.replace(/\b[Ss]egment (\d+)/g, 'ROW R$1').replace(/第(\d+)段/g, 'ROW R$1');
    result = result.replace(/\b1 path segments\b/g, '1 path segment').replace(/\b1 existing stitches\b/g, '1 existing stitch');
    return source.slice(0, source.indexOf(trimmed)) + result.trimEnd() + source.slice(source.indexOf(trimmed) + trimmed.length);
  }

  function localize(root = document) {
    const doc = root.ownerDocument || root;
    const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.parentElement?.closest('script, style, textarea, code, [data-locale-ignore]')) continue;
      if (!textSources.has(node)) textSources.set(node, node.nodeValue);
      node.nodeValue = translate(textSources.get(node));
    }
    const elements = [...(root.querySelectorAll?.('[aria-label], [placeholder], [title]') || [])];
    if (root.nodeType === 1) elements.push(root);
    for (const element of elements) {
      if (element.matches('[data-locale-ignore]')) continue;
      let sources = attributeSources.get(element);
      if (!sources) { sources = {}; attributeSources.set(element, sources); }
      for (const name of ['aria-label', 'placeholder', 'title']) {
        if (!element.hasAttribute(name)) continue;
        if (!(name in sources)) sources[name] = element.getAttribute(name);
        element.setAttribute(name, translate(sources[name]));
      }
    }
  }

  function text(element, source) {
    element.textContent = String(source);
    localize(element);
  }

  function applyLanguage(next, persist = true) {
    language = next === 'en' ? 'en' : 'zh-Hant';
    document.documentElement.lang = language;
    localize();
    for (const button of document.querySelectorAll('[data-language]')) {
      button.setAttribute('aria-pressed', String(button.dataset.language === language));
    }
    if (persist) { try { localStorage.setItem('crochet-fill-language', language); } catch {} }
    document.dispatchEvent(new Event('language-change'));
  }

  globalThis.FillI18n = {
    translate, text, localize, setLanguage: applyLanguage,
    get language() { return language; },
    translateLines: source => source.split('\n').map(translate).join('\n')
  };
  document.addEventListener('DOMContentLoaded', () => {
    for (const button of document.querySelectorAll('[data-language]')) {
      button.addEventListener('click', () => applyLanguage(button.dataset.language));
    }
    applyLanguage(language, false);
  });
})();

