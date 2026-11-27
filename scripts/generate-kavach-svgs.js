const fs = require('fs');
const path = require('path');

const userUploadedDir = path.join('C:', 'Users', 'nandi', '.gemini', 'antigravity-ide', 'brain', 'de5cb0f7-8209-4187-8c78-79deca18d475', '.user_uploaded');
const wordmarkPng = path.join(userUploadedDir, 'media_1793706246433.png');
const iconPng = path.join(userUploadedDir, 'media_1793706281582.png');

const publicDir = path.join(__dirname, '..', 'public');

// Copy PNGs to public
if (fs.existsSync(wordmarkPng)) {
  const bufWordmark = fs.readFileSync(wordmarkPng);
  fs.writeFileSync(path.join(publicDir, 'kavach-wordmark.png'), bufWordmark);
  const base64Wordmark = bufWordmark.toString('base64');
  
  // Create SVG wrapper with exact dimensions
  const wordmarkSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 710 160" width="100%" height="100%">
  <image href="data:image/png;base64,${base64Wordmark}" x="0" y="0" width="710" height="160" preserveAspectRatio="xMidYMid meet" />
</svg>`;
  fs.writeFileSync(path.join(publicDir, 'kavach-wordmark.svg'), wordmarkSvg);
  console.log('Created kavach-wordmark.png and kavach-wordmark.svg');
}

if (fs.existsSync(iconPng)) {
  const bufIcon = fs.readFileSync(iconPng);
  fs.writeFileSync(path.join(publicDir, 'kavach-icon.png'), bufIcon);
  const base64Icon = bufIcon.toString('base64');
  
  // Create SVG wrapper with exact dimensions
  const iconSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240" width="100%" height="100%">
  <image href="data:image/png;base64,${base64Icon}" x="0" y="0" width="200" height="240" preserveAspectRatio="xMidYMid meet" />
</svg>`;
  fs.writeFileSync(path.join(publicDir, 'kavach-icon.svg'), iconSvg);
  console.log('Created kavach-icon.png and kavach-icon.svg');
}
