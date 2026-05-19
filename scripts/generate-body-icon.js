require('dotenv').config({ path: '.env.local' });
const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');
const path = require('path');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const ICONS = [
  {
    filename: 'body-icon.png',
    prompt: `A clean, minimal human body silhouette icon for a medical app button.
Full body, front view, standing upright with arms slightly away from body.
Style: flat design, single solid blue color (#3B82F6), white background.
The figure should be simple and iconic — suitable for a small UI button.
No text, no accessories, no clothing details. Just a clean anatomical silhouette shape.`,
  },
  {
    filename: 'body-icon-dark.png',
    prompt: `A clean, minimal human body silhouette icon for a medical app button.
Full body, front view, standing upright with arms slightly away from body.
Style: flat design, single solid white color (#FFFFFF) figure on a pure black (#000000) background.
The black background must fill the ENTIRE image edge-to-edge with NO white border, NO padding, NO margin around the edges.
The figure should be simple and iconic — suitable for a small UI button.
No text, no accessories, no clothing details, no rounded corners on the background.`,
  },
];

async function generateIcon({ filename, prompt }) {
  console.log(`Generating ${filename}...`);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash-image' });
  const result = await model.generateContent({
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { responseModalities: ['IMAGE', 'TEXT'] },
  });
  for (const part of result.response.candidates[0].content.parts) {
    if (part.inlineData) {
      const buffer = Buffer.from(part.inlineData.data, 'base64');
      const outDir = path.join(process.cwd(), 'public', 'icons');
      if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
      fs.writeFileSync(path.join(outDir, filename), buffer);
      console.log(`✅ Saved: public/icons/${filename}`);
      return;
    }
  }
  console.error(`❌ No image for ${filename}`);
}

async function main() {
  for (const icon of ICONS) {
    await generateIcon(icon);
    await new Promise(r => setTimeout(r, 1500));
  }
}

main().catch(console.error);
