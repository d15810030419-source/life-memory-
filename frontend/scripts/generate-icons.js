const fs = require('fs');
const path = require('path');

const iconSizes = [48, 72, 96, 128, 144, 152, 192, 384, 512];

const createIcon = (size) => {
  const svgContent = `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100">
  <rect width="100" height="100" rx="20" fill="#6366F1"/>
  <text x="50" y="65" font-size="50" text-anchor="middle" fill="white">📝</text>
</svg>
`;
  return svgContent;
};

const outputDir = path.join(__dirname, 'public/icons');

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

iconSizes.forEach(size => {
  const svg = createIcon(size);
  const filePath = path.join(outputDir, `icon-${size}x${size}.svg`);
  fs.writeFileSync(filePath, svg);
  console.log(`Created ${filePath}`);
});

console.log('All icons created!');