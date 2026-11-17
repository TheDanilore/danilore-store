/* eslint-disable @typescript-eslint/no-require-imports */
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const baseDir = path.join(__dirname, '..', 'public', 'images');
const backupDir = path.join(baseDir, 'backup-raw-cutouts');

if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir, { recursive: true });
}

async function processModels() {
  const targetCanvasW = 480;
  const targetCanvasH = 1200;
  const targetModelH = 1100; // 1100px of 1200px = 92% of height!
  const targetFootY = 1160;   // feet rest at y=1160 (40px above bottom for contact shadow)

  for (let i = 1; i <= 6; i++) {
    const filename = `runway-look-0${i}.png`;
    const srcPath = path.join(baseDir, filename);
    const backupPath = path.join(backupDir, filename);

    if (!fs.existsSync(backupPath)) {
      fs.copyFileSync(srcPath, backupPath);
    }

    const img = sharp(backupPath);
    const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
    const w = info.width, h = info.height;

    let minX = w, maxX = 0, minY = h, maxY = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const alpha = data[(y * w + x) * 4 + 3];
        if (alpha > 30) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    const cropW = maxX - minX + 1;
    const cropH = maxY - minY + 1;

    console.log(`Model 0${i}: crop bounds [${minX}, ${minY}, ${cropW}, ${cropH}]`);

    // Crop the model tightly
    const croppedBuffer = await sharp(backupPath)
      .extract({ left: minX, top: minY, width: cropW, height: cropH })
      .toBuffer();

    // Scale model to targetModelH
    const scaledBuffer = await sharp(croppedBuffer)
      .resize({ height: targetModelH, fit: 'inside' })
      .toBuffer();

    const scaledMeta = await sharp(scaledBuffer).metadata();
    const scaledW = scaledMeta.width;
    const scaledH = scaledMeta.height;

    // Center horizontally and align feet to targetFootY
    const leftPos = Math.round((targetCanvasW - scaledW) / 2);
    const topPos = targetFootY - scaledH;

    console.log(`Model 0${i}: scaled to ${scaledW}x${scaledH}, placing at left=${leftPos}, top=${topPos}`);

    // Create transparent canvas and composite scaled model
    await sharp({
      create: {
        width: targetCanvasW,
        height: targetCanvasH,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 }
      }
    })
    .composite([
      {
        input: scaledBuffer,
        left: Math.max(0, leftPos),
        top: Math.max(0, topPos)
      }
    ])
    .png({ compressionLevel: 9 })
    .toFile(srcPath);

    console.log(`Saved standardized model: ${srcPath}`);
  }
}

processModels().then(() => console.log('All models normalized and enlarged successfully!'));
