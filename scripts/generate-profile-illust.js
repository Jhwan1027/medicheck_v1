require('dotenv').config({ path: '.env.local' });
const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');
const path = require('path');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const ASSETS = [
  {
    filename: 'profile-male.png',
    prompt: `A cute chibi-style illustration of a young Korean man, for a mobile app profile.

Style: kawaii chibi cartoon, very big expressive eyes, round head, small body, simple clean flat illustration.
Character: cheerful young man, casual modern clothing in blue or navy colors, warm friendly smile.
Colors: primarily soft blue and white palette, light pastel tones.
Background: pure white (#FFFFFF), completely flat, absolutely no shadows or gradients.
Square format (1:1). No text, no UI elements. High quality digital art.
The character should be centered, facing forward, upper body visible, filling most of the frame.`,
  },
  {
    filename: 'profile-female.png',
    prompt: `A cute chibi-style illustration of a young Korean woman, for a mobile app profile.

Style: kawaii chibi cartoon, very big expressive eyes, round head, small body, simple clean flat illustration.
Character: cheerful young woman, casual modern clothing in sky blue or light blue colors, warm friendly smile.
Colors: primarily soft blue and white palette, light pastel tones.
Background: pure white (#FFFFFF), completely flat, absolutely no shadows or gradients.
Square format (1:1). No text, no UI elements. High quality digital art.
The character should be centered, facing forward, upper body visible, filling most of the frame.`,
  },
];

async function generateAsset({ filename, prompt }) {
  console.log(`Generating ${filename}...`);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash-image' });
  const result = await model.generateContent({
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { responseModalities: ['IMAGE', 'TEXT'] },
  });
  for (const part of result.response.candidates[0].content.parts) {
    if (part.inlineData) {
      const buffer = Buffer.from(part.inlineData.data, 'base64');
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
