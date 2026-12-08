# Retro Cartoon Studio（復古卡通工作室）

寫一個劇本檔，就能輸出 1940 年代美式手繪卡通風格的影片（1920×1080、30fps、含配樂與音效）。
底層使用 [Remotion](https://www.remotion.dev/)。

## 快速開始

```bash
npm install
npm run new -- my-story        # 從範本建立 stories/my-story.yaml
npm run studio                 # 開啟預覽，邊改邊看
npm run render -- my-story     # 輸出 out/my-story.mp4
npm run render                 # 輸出全部劇本
```

## 劇本長什麼樣子

```yaml
title: 毛毛蟲大胃王
title_card: { subtitle: 一顆蘋果的故事, seconds: 3 }
background: forest      # forest | meadow | night | paper
music: ragtime          # ragtime | lullaby | march | none

actors:
  - { id: apple, type: apple, x: 620 }
  - { id: worm, type: caterpillar, x: 1700, facing: left }

timeline:
  - { at: 0,   who: worm, do: walk, to: 1160 }
  - { at: 2.1, who: worm, do: surprised }
  - { at: 4.7, who: worm, do: tornado, target: apple, for: 4 }
  - { at: 9,   who: worm, do: inflate }
  - { at: 11,  who: worm, do: roll-back }
  - { at: 13,  who: worm, do: burp }

captions:
  - [0.5, 2, 森林裡的早晨]
```

完整的角色、動作、音效清單與說明，請看 [`stories/_template.yaml`](stories/_template.yaml)。
範例：`stories/worm-feast.yaml`、`stories/bear-meets-worm.yaml`。

## 自動套用的復古效果

- 1940 年代片頭字卡（旋轉放射光 + 雙框）
- 手繪線條抖動、角色黑色描邊、水彩背景
- 底片顆粒、刮痕、灰塵、閃爍、畫面輕微晃動、暖色、暗角
- 圓形開場與收場（iris in / out）
- 每個動作預設音效 + 背景音樂（全部用程式合成，無版權問題）

劇本寫錯時，`npm run build` 會用中文指出哪一行、哪裡錯、可以用哪些值。

## 專案結構

```
stories/            劇本（*.yaml，_ 開頭的不會輸出）
scripts/build.mjs   檢查劇本 → src/generated/stories.json + public/audio/*.wav
scripts/render.mjs  輸出影片
scripts/lib/        音樂與音效合成器
src/retro/          角色、背景、底片效果、時間軸引擎
src/legacy/         早期手寫的範例影片（小熊上學記等）
```

## 早期範例

`src/legacy/` 的影片仍可輸出：先執行 `npm run legacy:audio`，再
`npx remotion render src/index.ts <ID> out/<ID>.mp4`，ID 為 `Main`、`BearWalk`、`BabySensory`、`ForestSchool`、`WormApple`、`WormFeast`。
