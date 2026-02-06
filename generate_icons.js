const JimpModule = require('jimp');
const Jimp = JimpModule.Jimp || JimpModule; // Handle different export styles
const path = require('path');
const fs = require('fs');

const sourceImage = path.join(__dirname, 'public/image/main-logo.png');
const outputDir = path.join(__dirname, 'public/icons');

// ensure output dir exists
if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
}

const sizes = [72, 96, 128, 144, 152, 192, 384, 512];

async function generateIcons() {
    try {
        console.log(`Reading source image from ${sourceImage}...`);
        const image = await Jimp.read(sourceImage);

        for (const size of sizes) {
            const fileName = `icon-${size}x${size}.png`;
            const outputPath = path.join(outputDir, fileName);

            console.log(`Generating ${fileName}...`);
            await image
                .resize({ w: size, h: size }) // resize
                .write(outputPath); // save
        }

        console.log('Icon generation complete!');
    } catch (error) {
        console.error('Error generating icons:', error);
    }
}

generateIcons();
