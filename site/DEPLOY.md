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
# 七個語言的首頁都要是 200
for p in "" zh-tw/ ja/ ko/ de/ fr/ nl/; do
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
   網站地圖已經列出每一頁在七個語言之間的對應（hreflang）。
3. [Bing Webmaster Tools](https://www.bing.com/webmasters) 可以直接從
   Search Console 匯入。
4. 幾天後在「網頁」報表確認各語言頁面有被收錄，沒有「重複網頁」警告。

## 五、開啟廣告（Google AdSense）

`web/site.config.mjs` 的 `ads.client` 是空的時候，網站上**完全沒有**任何
廣告相關的東西：沒有腳本、沒有版位、沒有 `ads.txt`。開啟的步驟：

1. 用 `markwell.page` 申請 [AdSense](https://adsense.google.com/)，等審核
   通過。「關於」與「隱私權」頁面在七個語言都已備妥。
2. 審核通過後，把發布商 ID（`ca-pub-` 加 16 位數字）填進 `ads.client`。
3. AdSense →「隱私權和訊息」：發布「歐洲法規」訊息。Google 規定對歐洲
   經濟區、英國、瑞士的訪客放廣告前，必須先用它認證的同意管理平台徵得
   同意。建議一併發布「美國州法規」訊息。同意視窗由廣告腳本自己帶出，
   網站不需要再改程式。
4. 版位二選一：
   - 讓 `ads.slots` 留空，在 AdSense 開「自動廣告」，由 Google 決定位置；或
   - 在 AdSense 建立三個「多媒體廣告」單元，把 ID 填進 `slots.top`、
     `slots.middle`、`slots.end`，廣告就只出現在預留的三個位置。
5. `node build.mjs`、提交、合併。產生器會自動寫出 `ads.txt`，並把隱私權頁
   的廣告段落換成「有廣告」的版本（七個語言都有）。
6. 上線後確認 `https://markwell.page/ads.txt` 開得起來，AdSense 後台的
   ads.txt 狀態在幾天內變成「已授權」。

幾條不會變的原則，測試會把關：

- 廣告只出現在 `ads.pages` 列出的教學頁。首頁、工具（`/app/`）、關於、
  隱私權頁永遠沒有廣告。
- 有廣告的頁面不會開啟讀者的檔案，只會連到工具。
- 第一則廣告排在文章第一段之後，不會擋在答案前面；每個版位都有「廣告」
  標示並預留高度，沒有廣告可顯示時會自動收起。

## 六、營運者資訊

`web/site.config.mjs` 的 `operator` 會顯示在每個語言的「關於」與「隱私權」
頁。目前只有名稱、網址與聯絡信箱。**網站開始有廣告收入之後**，德國
（Impressum，§ 5 DDG）、法國（mentions légales）與荷蘭的法規都要求公開
實際的營運者名稱、郵寄地址與負責人，請在開啟廣告的同一個 PR 補上：

```js
operator: {
  name: "…",             // 公司或個人的正式名稱
  address: "…\n…",       // 完整郵寄地址，用 \n 換行
  representative: "…",   // 內容負責人
  email: "…",            // 可以公開的聯絡信箱
}
```

各語言的法律頁面文字是依一般做法撰寫，不是法律意見；正式營利前建議請
熟悉當地法規的人看過德文、法文、荷蘭文三個版本。

## 七、流量統計

用的是 Cloudflare Web Analytics（不放 Cookie）。Token 在
`web/site.config.mjs` 的 `analytics.cloudflareToken`，只會載入在內容頁；
工具（`/app/`）不載入任何第三方程式。把 token 清空並重新建置就會關閉。

導向 WiseMeld 的連結都帶有 `utm_source=markwell`，`utm_campaign` 標示
點擊位置（`footer`、`article_end`、`home_end`、`content`、`operator`、
`app_sidebar`、`app_settings`），`utm_content` 是語言，可以在 WiseMeld 那邊的統計直接看出
哪個語言、哪個位置帶來訪客。

## 八、換網域

網域寫在 `web/src/app/site-map.js` 的 `ORIGIN`。改掉之後重新建置，
canonical、hreflang、網站地圖、預覽圖網址都會一起更新。
