# markwell.page 部署與營運手冊

這個資料夾（`site/`）就是線上網站的全部內容。它由 `web/` 裡的原始碼產生，
**請不要手動修改**，除了下面這幾個手動維護的檔案：`img/`、`favicon.svg`、
`wrangler.jsonc`、`DEPLOY.md`、`.assetsignore`。

原始碼、指令與規則都寫在 [`web/README.md`](../web/README.md)。這份文件只講
「怎麼上線」和「上線後要顧什麼」。

## 一、網站怎麼上線

- 主機是 Cloudflare Workers 的靜態資產。設定在 `site/wrangler.jsonc`：
  整個資料夾原樣上傳，找不到的網址回 `404.html`。
- Cloudflare 的 Workers Builds 會在 **`main` 有新 commit 時自動部署**。
  Cloudflare 端沒有建置步驟，所以 PR 分支不會有預覽網址，合併就等於上線。
- 回應標頭來自 `site/_headers`（由產生器寫出）。每一頁自己的
  Content-Security-Policy 寫在該頁的 `<meta>` 裡。

因為合併就是上線，CI 會跑 `node build.mjs --check`：`web/` 改了卻沒有一起
提交新的 `site/`，PR 就不會過。

## 二、改內容的流程

```bash
cd web
# 1. 改 src/ 裡的內容或 site.config.mjs
node build.mjs                    # 2. 重新產生 ../site
node --test "test/*.test.mjs"     # 3. 測試
node dev.mjs                      # 4. 在 http://localhost:4173 看一遍
git add -A . ../site              # 5. 原始碼和產出一起提交
```

本機預覽伺服器會套用 `_headers`，所以看到的安全標頭和線上一致。

## 三、上線後檢查

把 `https://markwell.page` 換成實際網域也適用。

```bash
# 四個語言的首頁都要是 200
for p in "" zh-tw/ ja/ ko/; do
  curl -s -o /dev/null -w "%{http_code}  /$p\n" "https://markwell.page/$p"
done

# 工具本身、網站地圖、robots、404
curl -s -o /dev/null -w "%{http_code}  /app/\n"        https://markwell.page/app/
curl -s -o /dev/null -w "%{http_code}  /sitemap.xml\n" https://markwell.page/sitemap.xml
curl -s https://markwell.page/robots.txt
curl -s -o /dev/null -w "%{http_code}  (應為 404)\n"   https://markwell.page/no-such-page/

# 安全標頭
curl -sI https://markwell.page/ | grep -i 'x-content-type\|x-frame\|referrer-policy\|strict-transport'

# Kobo 的資料庫解析器（WebAssembly）要以 application/wasm 送出
curl -sI https://markwell.page/app/vendor/sql-wasm.wasm | grep -i content-type
```

再用瀏覽器實際走一次：

- [ ] 首頁按「看看範例書櫃」，能看到範例畫線、每日回顧、金句圖卡。
- [ ] 把一個真的 `My Clippings.txt` 或 `KoboReader.sqlite` 拖進首頁，幾秒內看到書。
- [ ] 做一張金句圖卡並下載；匯出 Markdown 與 CSV。
- [ ] 手機開一次首頁與任一篇教學，確認沒有左右捲動。
- [ ] 把首頁網址貼到 LINE、X、Slack，確認預覽圖（`/img/og/<語言>.png`）有出現。
- [ ] 舊版連結仍可用：`/zh-tw/`、`/ja/`、`/ko/`。

## 四、讓搜尋引擎找到它

1. [Google Search Console](https://search.google.com/search-console) 新增
   資源。網域在 Cloudflare，選「網域」資源並用 DNS TXT 驗證最省事。若改用
   HTML 標記驗證，把 `content="…"` 的值填進 `web/site.config.mjs` 的
   `verification.google`，重新建置、合併。
2. 在 Search Console 的「Sitemap」提交 `https://markwell.page/sitemap.xml`。
   網站地圖已經列出每一頁在四個語言之間的對應（hreflang）。
3. [Bing Webmaster Tools](https://www.bing.com/webmasters) 可以直接從
   Search Console 匯入。
4. 幾天後在「網頁」報表確認各語言頁面有被收錄，沒有「重複網頁」警告。

## 五、廣告（Google AdSense）

發布商 ID 已經填在 `web/site.config.mjs` 的 `ads.client`。網站這一側該有的
都由產生器寫出：

- 教學頁的 `<head>` 有 AdSense 的廣告腳本。
- `https://markwell.page/ads.txt` 列出這個帳號。
- 每個內容頁（含首頁）都有 `google-adsense-account` 中繼標記。首頁不載入
  任何廣告程式，但 AdSense 仍然能用這個標記確認網站是你的。
- 隱私權頁的廣告段落是「有廣告」的版本（四個語言都有）。

剩下的步驟都在 [AdSense](https://adsense.google.com/) 後台：

1. 「網站」→ 新增 `markwell.page`。驗證方式選「中繼標記」或「ads.txt
   程式碼片段」都可以，兩者網站都已備妥。驗證後按「要求審查」。審查通常
   幾天，偶爾會到二至四週；通過之前不會出現任何廣告。
2. 同一個流程會請你選同意管理平台（CMP），選 Google 的 CMP，它會自動建立
   「歐洲法規」訊息。Google 規定對歐洲經濟區、英國、瑞士的訪客放個人化
   廣告前，必須先用它認證的 CMP 徵得同意。隱私權頁也是這樣寫的，所以
   **這一步要在審核通過前完成**。建議一併在「隱私權和訊息」發布「美國州
   法規」訊息。同意視窗由廣告腳本自己帶出，網站不需要再改程式。
3. 審核通過後，版位二選一：
   - 在 AdSense 建立三個「多媒體廣告」單元，把 ID 填進 `slots.top`、
     `slots.middle`、`slots.end`，重新建置、合併。廣告就只出現在預留的
     三個位置；或
   - 讓 `ads.slots` 留空，在 AdSense 對這個網站開「自動廣告」，由 Google
     決定位置。金句圖卡頁是工具頁，若自動廣告出現在按鈕旁邊，可以在
     自動廣告設定裡把該頁排除。
4. 確認 `https://markwell.page/ads.txt` 開得起來，AdSense 後台的 ads.txt
   狀態在幾天內變成「已授權」。

要暫時關掉廣告，把 `ads.client` 清空、重新建置並合併：腳本、版位、
`ads.txt` 與中繼標記都會消失，隱私權頁也會換回「沒有廣告」的版本。

幾條不會變的原則，測試會把關：

- 廣告只出現在 `ads.pages` 列出的教學頁。首頁、工具（`/app/`）、關於、
  隱私權頁永遠沒有廣告。
- 有廣告的頁面不會開啟讀者的劃線檔，只會連到工具。（金句圖卡頁可以選一張
  照片當底圖，那張照片只在瀏覽器裡畫到圖卡上，不會上傳。）
- 第一則廣告排在文章第一段之後，不會擋在答案前面；每個版位都有「廣告」
  標示並預留高度，沒有廣告可顯示時會自動收起。

## 六、營運者資訊

`web/site.config.mjs` 的 `operator` 是網站的製作者與營運者：每一頁的頁尾
會署名，「關於」與「隱私權」頁會列出姓名、聯絡信箱與網址。

```js
operator: {
  name: "…",    // 顯示的姓名
  url: "…",     // 姓名連到哪裡
  email: "…",   // 可以公開的聯絡信箱
}
```

網站提供英文、繁體中文、日文與韓文版。之後若要新增歐洲語言（例如德文、
法文、荷蘭文），當地法規要求有廣告收入的網站公開營運者的完整郵寄地址
（德國的 Impressum、法國的 mentions légales 等），請先備妥可以公開的地址，
並請熟悉當地法規的人看過該語言的法律頁面。

隱私權頁的文字是依一般做法撰寫，不是法律意見。

## 七、流量統計

用的是 Cloudflare Web Analytics（不放 Cookie）。Token 在
`web/site.config.mjs` 的 `analytics.cloudflareToken`，載入在所有內容頁（首頁、
教學、關於與隱私權頁）；404 頁不載入，
工具（`/app/`）不載入任何第三方程式。把 token 清空並重新建置就會關閉。

## 八、換網域

網域寫在 `web/src/app/site-map.js` 的 `ORIGIN`。改掉之後重新建置，
canonical、hreflang、網站地圖、預覽圖網址都會一起更新。

## 九、Cloudflare 的防機器人程式（JavaScript Detections）

Cloudflare 會在這個網域的每個 HTML 頁面結尾自動加一段程式（載入
`/cdn-cgi/challenge-platform/…`），用來分辨真人與自動化程式。這個功能叫
JavaScript Detections。它不在 repo 裡，是 Cloudflare 那邊的設定，但會改變訪客
實際拿到的頁面，所以記在這裡：

- 教學頁沒有內容安全政策（因為要放廣告），這段程式會執行，並在訪客的瀏覽器
  留下一個名為 `cf_clearance` 的 Cookie：只屬於本站、網頁上的程式讀不到、
  期限一年。四個語言的隱私權頁都有說明這個 Cookie。
- 首頁、關於、隱私權頁與工具（`/app/`）有嚴格的內容安全政策，瀏覽器會擋下這段
  程式。功能完全不受影響，只是開發者工具的主控台會多一行「Refused to execute
  inline script」的訊息，這是預期中的。

後台 Security → Settings 的 Bot fight mode 開關管的是要不要刁難已知的機器人，
不是這段程式。2026-12-25 實測：把 Bot fight mode 關掉之後，程式和 Cookie 都還在。
所以不論那個開關是開是關，隱私權頁的說明都成立。

免費方案的後台沒有 JavaScript Detections 的開關，要關只能用 Cloudflare 的 API。
Token 需要這個網域的 Bot Management 編輯權限：

```
curl -X PUT "https://api.cloudflare.com/client/v4/zones/ZONE_ID/bot_management" \
  -H "Authorization: Bearer TOKEN" -H "Content-Type: application/json" \
  --data '{"enable_js":false}'
```

這個做法來自 Cloudflare 的 API 文件與社群的回報，本站沒有實際執行過。關掉之後，
請把四個語言隱私權頁裡說明 `cf_clearance` 的那一句拿掉
（`web/src/site/content/` 底下四個檔案），並拿掉 `web/test/site.test.mjs` 裡
檢查這一句的那一行。

檢查這段程式在不在：下面這行印出 1 表示在，0 表示不在。

```
curl -s https://markwell.page/ | grep -c challenge-platform
```
