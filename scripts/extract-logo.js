const fs = require('fs');
const path = require('path');

const svgPath = path.join(__dirname, '..', 'public', 'panther-logo-transparent.svg');
const pngPath = path.join(__dirname, '..', 'public', 'panther-logo-transparent.png');

const svgContent = fs.readFileSync(svgPath, 'utf8');
const match = svgContent.match(/base64,([^"]+)/);

if (match && match[1]) {
  const buf = Buffer.from(match[1], 'base64');
  fs.writeFileSync(pngPath, buf);
  console.log(`Successfully created ${pngPath} (${buf.length} bytes)`);
} else {
  console.error('Base64 image not found in SVG');
}
