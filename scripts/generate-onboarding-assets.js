require('dotenv').config({ path: '.env.local' });
const { GoogleGenerativeAI } = require('@google/generative-ai');
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const ASSETS = [
  {
    filename: 'onboarding-bg.png',
    prompt: `A beautiful background illustration for a medical app welcome screen.
No people, no characters — environment only.

Style: soft anime/illustration style, warm pastel color palette,
dreamy and welcoming atmosphere, high quality digital art.

Scene: a bright, warm hospital corridor or clinic interior.
Large windows with soft natural light streaming in.
Blurred bokeh effect in the background.
Soft blue and white tones with warm light accents.
Clean, modern, not cold or clinical.

No text, no UI elements, no characters.
Portrait aspect ratio (9:16). High resolution, suitable for mobile wallpaper.`,
  },
  {
    filename: 'onboarding-doctor.png',
    removeWhiteBg: true,
    prompt: `An anime-style doctor character for a medical app.
This image will be layered over a background in CSS.

Style: semi-realistic manga illustration, clean line art,
soft pastel color palette, high quality digital art.

Character: female anime doctor in her late 20s to early 30s,
long straight black hair falling past her shoulders,
white medical coat, stethoscope around neck,
both arms extended forward toward the viewer with palms facing upward,
as if offering or presenting something floating above their hands,
the space directly above both hands must be completely empty (reserved for UI overlay),
upper body and arms visible, warm confident smile, slight forward lean.
IMPORTANT: realistic head-to-body proportions — the head must NOT be oversized.
The head should be approximately 1/7 of the total body height shown.
Draw the character with proper manga anatomy where the body is proportionally larger.

Background: pure white (#FFFFFF), completely flat, no shadows, no gradients.
The character must have a clean white background for CSS layering.

No text, no UI elements, no hologram, no objects above the hands — hands only, empty space above.
Portrait aspect ratio (2:3). High resolution.`,
  },
];

async function removeWhiteBackground(inputBuffer) {
  const image = sharp(inputBuffer).ensureAlpha();
  const { data, info } = await image.raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;

  for (let i = 0; i < data.length; i += channels) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    if (r > 230 && g > 230 && b > 230) {
      data[i + 3] = 0; // 흰색/근접 흰색 → 투명
    }
  }

  return sharp(data, { raw: { width, height, channels } }).png().toBuffer();
}

async function generateAsset({ filename, prompt, removeWhiteBg }) {
  console.log(`Generating ${filename}...`);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash-image' });
  const result = await model.generateContent({
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { responseModalities: ['IMAGE', 'TEXT'] },
  });
  for (const part of result.response.candidates[0].content.parts) {
    if (part.inlineData) {
      let buffer = Buffer.from(part.inlineData.data, 'base64');
      if (removeWhiteBg) {
        console.log(`Removing white background from ${filename}...`);
        buffer = await removeWhiteBackground(buffer);
      }
      const outDir = path.join(process.cwd(), 'public', 'illustrations');
      if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
      fs.writeFileSync(path.join(outDir, filename), buffer);
      console.log(`✅ Saved: public/illustrations/${filename}`);
      return;
    }
  }
  console.error(`❌ No image for ${filename}`);
}

async function main() {
  for (const asset of ASSETS) {
    await generateAsset(asset);
    await new Promise(r => setTimeout(r, 1500));
  }
}

main().catch(console.error);
