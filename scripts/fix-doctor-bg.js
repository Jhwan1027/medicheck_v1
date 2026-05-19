const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

async function removeWhiteBackground(inputBuffer) {
  const image = sharp(inputBuffer).ensureAlpha();
  const { data, info } = await image.raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;

  const THRESHOLD = 248;
  const pixelCount = width * height;
  const visited = new Uint8Array(pixelCount);
  const queue = new Int32Array(pixelCount);
  let head = 0, tail = 0;

  function isWhite(idx) {
    const base = idx * channels;
    return data[base] > THRESHOLD && data[base + 1] > THRESHOLD && data[base + 2] > THRESHOLD;
  }

  function enqueue(idx) {
    if (idx < 0 || idx >= pixelCount || visited[idx] || !isWhite(idx)) return;
    visited[idx] = 1;
    queue[tail++] = idx;
  }

  // Seed all border pixels
  for (let x = 0; x < width; x++) {
    enqueue(x);
    enqueue((height - 1) * width + x);
  }
  for (let y = 1; y < height - 1; y++) {
    enqueue(y * width);
    enqueue(y * width + width - 1);
  }

  // BFS flood fill from borders
  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx / width) | 0;
    if (x > 0)        enqueue(idx - 1);
    if (x < width-1)  enqueue(idx + 1);
    if (y > 0)        enqueue(idx - width);
    if (y < height-1) enqueue(idx + width);
  }

  // Make background pixels transparent
  let removed = 0;
  for (let i = 0; i < pixelCount; i++) {
    if (visited[i]) { data[i * channels + 3] = 0; removed++; }
  }
  console.log(`Removed ${removed} background pixels (${((removed/pixelCount)*100).toFixed(1)}% of image)`);

  return sharp(data, { raw: { width, height, channels } }).png().toBuffer();
}

async function main() {
  const imgPath = path.join(process.cwd(), 'public', 'illustrations', 'onboarding-doctor.png');
  console.log('Reading image...');
  const inputBuffer = fs.readFileSync(imgPath);
  console.log('Removing white background with flood fill...');
  const result = await removeWhiteBackground(inputBuffer);
  // Save backup first
  fs.copyFileSync(imgPath, imgPath.replace('.png', '-backup.png'));
  fs.writeFileSync(imgPath, result);
  console.log('✅ Done — backup saved as onboarding-doctor-backup.png');
}

main().catch(console.error);
