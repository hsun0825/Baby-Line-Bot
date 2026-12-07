# 影片（Remotion）

用 [Remotion](https://www.remotion.dev/) 以 React 程式碼製作 YouTube 影片。
規格：1920×1080、30fps、H.264 mp4（YouTube 建議格式）。

## 使用方式

```bash
cd video
npm install
npm run studio   # 開啟瀏覽器預覽、即時調整
npm run render   # 輸出 out/video.mp4
npm run render:bear  # 小熊森林散步動畫 out/bear.mp4
npm run render:baby  # 3 個月嬰兒感官影片（1 分鐘，含音樂）out/baby.mp4
npm run still    # 輸出縮圖 out/thumbnail.png（可當 YouTube 縮圖）
```

## 修改內容

打開 `src/Main.tsx`，修改 `defaultProps`（標題、功能介紹、數據、結尾文字、配色）即可。
各段長度在 `SCENES`（秒）調整。影片總長會自動計算。

## 備註

- Remotion 第一次渲染時會自動下載 Chrome Headless Shell；若要用已安裝的瀏覽器，
  設定 `REMOTION_BROWSER=/path/to/chrome` 再執行。
- Remotion 對個人及小型團隊免費，公司規模較大需購買授權，詳見官網 License 說明。
