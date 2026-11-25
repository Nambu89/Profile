import { chromium } from "playwright";
import { fileURLToPath } from "url";
import path from "path";
import { readFileSync } from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Todo local (fuentes de node_modules e insignia de public/): sin Google Fonts
// ni red, la imagen sale igual en cualquier máquina.
const b64 = (rel) => readFileSync(path.join(__dirname, rel)).toString("base64");
const spaceGrotesk = b64("node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2");
const jetbrains = b64("node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff2");
const mvpBadge = b64("public/badges/microsoft-mvp-2026-2027.webp");

const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    @font-face { font-family: 'Space Grotesk'; font-weight: 300 700; src: url(data:font/woff2;base64,${spaceGrotesk}) format('woff2'); }
    @font-face { font-family: 'JetBrains Mono'; font-weight: 500; src: url(data:font/woff2;base64,${jetbrains}) format('woff2'); }

    * { margin: 0; padding: 0; box-sizing: border-box; }

    body {
      width: 1200px;
      height: 630px;
      background: #0a0a0b;
      font-family: 'Space Grotesk', sans-serif;
      overflow: hidden;
      position: relative;
    }

    /* Gradient orb on the right */
    .orb {
      position: absolute;
      top: 50%;
      right: -60px;
      transform: translateY(-50%);
      width: 480px;
      height: 480px;
      border-radius: 50%;
      background: radial-gradient(circle at center,
        rgba(210, 255, 0, 0.18) 0%,
        rgba(210, 255, 0, 0.06) 40%,
        transparent 70%
      );
      filter: blur(40px);
      pointer-events: none;
    }

    /* Subtle grid lines */
    .grid {
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px);
      background-size: 60px 60px;
      pointer-events: none;
    }

    /* Top accent line */
    .accent-line {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 3px;
      background: linear-gradient(90deg, #D2FF00 0%, transparent 60%);
    }

    .content {
      position: relative;
      z-index: 1;
      padding: 80px 90px;
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }

    .name {
      font-size: 72px;
      font-weight: 700;
      color: #ffffff;
      letter-spacing: -2px;
      line-height: 1.05;
    }

    .role {
      font-family: 'JetBrains Mono', monospace;
      font-size: 28px;
      font-weight: 500;
      color: #D2FF00;
      margin-top: 18px;
      letter-spacing: -0.5px;
    }

    .company {
      font-size: 20px;
      color: #94a3b8;
      margin-top: 12px;
      font-weight: 400;
      letter-spacing: 0.5px;
    }

    .mvp {
      display: inline-flex;
      align-items: center;
      gap: 16px;
      align-self: flex-start;
      margin-bottom: 28px;
      padding: 10px 24px 10px 10px;
      border: 2px solid #D2FF00;
      border-radius: 999px;
      box-shadow: 0 0 40px rgba(210, 255, 0, 0.18);
    }
    .mvp img { width: 56px; height: 56px; border-radius: 50%; }
    .mvp strong { display: block; font-size: 26px; color: #ffffff; font-weight: 700; }
    .mvp span { display: block; font-size: 17px; color: #94a3b8; font-family: 'JetBrains Mono', monospace; }

    .url {
      position: absolute;
      bottom: 40px;
      left: 90px;
      font-size: 16px;
      color: #64748b;
      font-family: 'JetBrains Mono', monospace;
      letter-spacing: 0.5px;
    }
  </style>
</head>
<body>
  <div class="accent-line"></div>
  <div class="grid"></div>
  <div class="orb"></div>
  <div class="content">
    <div class="mvp">
      <img src="data:image/webp;base64,${mvpBadge}" alt="" />
      <div><strong>Microsoft MVP</strong><span>Python · 2026-2027</span></div>
    </div>
    <div class="name">Fernando Prada</div>
    <div class="role">AI Architect & Tech Lead</div>
    <div class="company">Devoteam &middot; Spain</div>
  </div>
  <div class="url">fernandopradagorge.dev</div>
</body>
</html>`;

async function generate() {
  const browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
  });

  await page.setContent(html, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);


  const outputPath = path.join(__dirname, "public", "og-image.jpg");

  await page.screenshot({
    path: outputPath,
    type: "jpeg",
    quality: 92,
  });

  await browser.close();
  console.log(`OG image saved to: ${outputPath}`);
}

generate().catch((err) => {
  console.error("Failed to generate OG image:", err);
  process.exit(1);
});
