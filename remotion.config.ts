import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setCodec("h264");
// YouTube 建議：H.264、yuv420p
Config.setPixelFormat("yuv420p");
// 若要用系統已安裝的 Chrome/Chromium，設定環境變數 REMOTION_BROWSER 指向執行檔
if (process.env.REMOTION_BROWSER) {
  Config.setBrowserExecutable(process.env.REMOTION_BROWSER);
}
