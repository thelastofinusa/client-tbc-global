import { mkdir, readFile } from "node:fs/promises";
import sharp from "sharp";
import { siteConfig } from "../config/site.config";

const BG = "#fafafa";
const TITLE_COLOR = "#a42024";
const ACCENT_COLOR = "#d4a656";
const ICON = "public/icons/icon-512x512.png";
const SERIF_FONT = "public/fonts/Sansation/Sansation-Bold.ttf";
const TITLE = siteConfig.slogan;

const SIZES: ReadonlyArray<readonly [number, number]> = [
  [1320, 2868],
  [1206, 2622],
  [1179, 2556],
  [1170, 2532],
];

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

async function generateSplashImages(): Promise<void> {
  await mkdir("public/splash", { recursive: true });

  const fontBase64 = (await readFile(SERIF_FONT)).toString("base64");

  for (const [width, height] of SIZES) {
    const iconSize = Math.round(width * 0.24);
    const iconBuf = await sharp(ICON)
      .resize(iconSize, iconSize, { fit: "contain" })
      .toBuffer();

    const fontSize = Math.round(width * 0.056);
    const ruleWidth = Math.round(width * 0.14);
    const blockHeight = fontSize + 76;

    const textSvg = Buffer.from(`
      <svg width="${width}" height="${blockHeight}" xmlns="http://www.w3.org/2000/svg">
        <style>
          @font-face {
            font-family: "Sansation";
            src: url("data:font/ttf;base64,${fontBase64}") format("truetype");
            font-weight: 700;
            font-style: normal;
          }
        </style>
        <rect
          x="${Math.round((width - ruleWidth) / 2)}"
          y="4"
          width="${ruleWidth}"
          height="4"
          fill="${ACCENT_COLOR}"
        />
        <text
          x="50%"
          y="${Math.round(fontSize * 0.95 + 24)}"
          text-anchor="middle"
          font-family="CormorantUprightSplash, Georgia, serif"
          font-size="${fontSize}"
          font-weight="700"
          fill="${TITLE_COLOR}"
        >${escapeXml(TITLE)}</text>
      </svg>
    `);

    const top = Math.round(height / 2 - (iconSize + blockHeight) / 2);

    await sharp({
      create: { width, height, channels: 4, background: BG },
    })
      .composite([
        { input: iconBuf, left: Math.round((width - iconSize) / 2), top },
        { input: textSvg, left: 0, top: top + iconSize + 24 },
      ])
      .png()
      .toFile(`public/splash/apple-splash-${width}x${height}.png`);
  }

  console.log("Generated iOS splash images in public/splash/");
}

await generateSplashImages();
