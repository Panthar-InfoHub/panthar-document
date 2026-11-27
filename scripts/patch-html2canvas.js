const fs = require('fs');
const path = require('path');

const targetFiles = [
  path.join(__dirname, '..', 'node_modules', 'html2canvas', 'dist', 'html2canvas.esm.js'),
  path.join(__dirname, '..', 'node_modules', 'html2canvas', 'dist', 'html2canvas.js'),
  path.join(__dirname, '..', 'node_modules', 'html2canvas', 'dist', 'html2canvas.min.js'),
  path.join(__dirname, '..', 'node_modules', 'html2canvas', 'dist', 'lib', 'css', 'types', 'color.js')
];

let patchedCount = 0;

for (const filePath of targetFiles) {
  if (!fs.existsSync(filePath)) {
    console.warn(`File not found: ${filePath}`);
    continue;
  }

  let content = fs.readFileSync(filePath, 'utf8');
  let changed = false;

  // 1. In color.js (CommonJS):
  // throw new Error("Attempting to parse an unsupported color function \"" + value.name + "\"");
  // -> return exports.COLORS ? exports.COLORS.TRANSPARENT : 0;
  if (content.includes('throw new Error("Attempting to parse an unsupported color function \\"" + value.name + "\\"")')) {
    content = content.replace(
      'throw new Error("Attempting to parse an unsupported color function \\"" + value.name + "\\"")',
      'return (typeof exports !== "undefined" && exports.COLORS) ? exports.COLORS.TRANSPARENT : 0'
    );
    changed = true;
  }

  // 2. In minified html2canvas.min.js:
  // if(void 0===t)throw new Error('Attempting to parse an unsupported color function "'+e.name+'"');
  if (content.includes("throw new Error('Attempting to parse an unsupported color function \"'+e.name+'\"')")) {
    content = content.replace(
      "throw new Error('Attempting to parse an unsupported color function \"'+e.name+'\"')",
      "return 0"
    );
    changed = true;
  }

  // 3. In ESM / UMD bundle where variable name is colorFunction:
  // if (typeof colorFunction === 'undefined') { throw new Error(...); }
  const regexColor = /if\s*\(\s*typeof\s+colorFunction\s*===\s*['"]undefined['"]\s*\)\s*\{\s*throw new Error\([^)]+\);\s*\}/g;
  if (regexColor.test(content)) {
    content = content.replace(
      regexColor,
      'if (typeof colorFunction === "undefined") { return 0; }'
    );
    changed = true;
  }

  // 4. In ESM / UMD bundle where variable name is imageFunction:
  const regexImage = /if\s*\(\s*typeof\s+imageFunction\s*===\s*['"]undefined['"]\s*\)\s*\{\s*throw new Error\([^)]+\);\s*\}/g;
  if (regexImage.test(content)) {
    content = content.replace(
      regexImage,
      'if (typeof imageFunction === "undefined") { return []; }'
    );
    changed = true;
  }

  if (changed) {
    fs.writeFileSync(filePath, content, 'utf8');
    patchedCount++;
    console.log(`Successfully patched: ${path.basename(filePath)}`);
  } else {
    console.log(`Already patched or no matches in: ${path.basename(filePath)}`);
  }
}

console.log(`Finished patching html2canvas. Patched ${patchedCount} files.`);

