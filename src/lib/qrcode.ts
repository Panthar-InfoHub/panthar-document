/**
 * Zero-Dependency SVG QR Code Generator for KavachX / Panthar InfoHub
 * Generates lightweight, crisp vector SVG QR codes without external network or npm packages.
 */

// Byte mode QR code generator with Error Correction Level L/M
// Based on ISO/IEC 18004 standard for standard alphanumeric and URL payloads

class QRBitBuffer {
  private buffer: number[] = [];
  private length: number = 0;

  get(index: number): boolean {
    const bufIndex = Math.floor(index / 8);
    return ((this.buffer[bufIndex] >>> (7 - (index % 8))) & 1) === 1;
  }

  put(num: number, length: number): void {
    for (let i = 0; i < length; i++) {
      this.putBit(((num >>> (length - i - 1)) & 1) === 1);
    }
  }

  getLengthInBits(): number {
    return this.length;
  }

  putBit(bit: boolean): void {
    const bufIndex = Math.floor(this.length / 8);
    if (this.buffer.length <= bufIndex) {
      this.buffer.push(0);
    }
    if (bit) {
      this.buffer[bufIndex] |= 0x80 >>> (this.length % 8);
    }
    this.length++;
  }
}

// Polynomial math for Reed-Solomon error correction
const EXP_TABLE = new Uint8Array(256);
const LOG_TABLE = new Uint8Array(256);

for (let i = 0, x = 1; i < 256; i++) {
  EXP_TABLE[i] = x;
  LOG_TABLE[x] = i;
  x = (x << 1) ^ (x >= 128 ? 0x11d : 0);
}

function glog(n: number): number {
  if (n < 1) throw new Error("glog(" + n + ")");
  return LOG_TABLE[n];
}

function gexp(n: number): number {
  while (n < 0) n += 255;
  while (n >= 256) n -= 255;
  return EXP_TABLE[n];
}

function getErrorCorrectionPolynomial(errorCorrectionLength: number): number[] {
  let poly = [1];
  for (let i = 0; i < errorCorrectionLength; i++) {
    const nextPoly: number[] = new Array(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j++) {
      nextPoly[j] ^= poly[j];
      nextPoly[j + 1] ^= gexp(glog(poly[j]) + i);
    }
    poly = nextPoly;
  }
  return poly;
}

function calculateErrorCorrection(data: number[], ecLength: number): number[] {
  const poly = getErrorCorrectionPolynomial(ecLength);
  const result: number[] = new Array(poly.length - 1).fill(0);

  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ result[0];
    result.shift();
    result.push(0);

    if (factor !== 0) {
      for (let j = 0; j < result.length; j++) {
        result[j] ^= gexp(glog(poly[j + 1]) + glog(factor));
      }
    }
  }
  return result;
}

// QR Code Matrix Builder
export class QRCodeGenerator {
  private typeNumber: number;
  private moduleCount: number;
  private modules: (boolean | null)[][];

  constructor(typeNumber: number = 4) {
    this.typeNumber = typeNumber;
    this.moduleCount = typeNumber * 4 + 17;
    this.modules = Array.from({ length: this.moduleCount }, () =>
      new Array(this.moduleCount).fill(null)
    );
  }

  private setupPositionProbePattern(row: number, col: number) {
    for (let r = -1; r <= 7; r++) {
      if (row + r <= -1 || this.moduleCount <= row + r) continue;
      for (let c = -1; c <= 7; c++) {
        if (col + c <= -1 || this.moduleCount <= col + c) continue;
        if (
          (0 <= r && r <= 6 && (c === 0 || c === 6)) ||
          (0 <= c && c <= 6 && (r === 0 || r === 6)) ||
          (2 <= r && r <= 4 && 2 <= c && c <= 4)
        ) {
          this.modules[row + r][col + c] = true;
        } else {
          this.modules[row + r][col + c] = false;
        }
      }
    }
  }

  private setupTimingPattern() {
    for (let r = 8; r < this.moduleCount - 8; r++) {
      if (this.modules[r][6] !== null) continue;
      this.modules[r][6] = r % 2 === 0;
    }
    for (let c = 8; c < this.moduleCount - 8; c++) {
      if (this.modules[6][c] !== null) continue;
      this.modules[6][c] = c % 2 === 0;
    }
  }

  private setupAlignmentPattern() {
    if (this.typeNumber < 2) return;
    const pos = this.typeNumber * 4 + 10;
    for (let r = -2; r <= 2; r++) {
      for (let c = -2; c <= 2; c++) {
        this.modules[pos + r][pos + c] =
          Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0);
      }
    }
  }

  private mapData(data: number[], maskPattern: number) {
    let inc = -1;
    let row = this.moduleCount - 1;
    let bitIndex = 7;
    let byteIndex = 0;

    for (let col = this.moduleCount - 1; col > 0; col -= 2) {
      if (col === 6) col--;

      while (true) {
        for (let c = 0; c < 2; c++) {
          if (this.modules[row][col - c] === null) {
            let dark = false;
            if (byteIndex < data.length) {
              dark = ((data[byteIndex] >>> bitIndex) & 1) === 1;
            }

            // Apply Mask pattern 0: (row + col) % 2 === 0
            const mask = (row + (col - c)) % 2 === 0;
            this.modules[row][col - c] = mask ? !dark : dark;

            bitIndex--;
            if (bitIndex === -1) {
              byteIndex++;
              bitIndex = 7;
            }
          }
        }

        row += inc;
        if (row < 0 || this.moduleCount <= row) {
          row -= inc;
          inc = -inc;
          break;
        }
      }
    }
  }

  public generate(text: string): boolean[][] {
    // Determine appropriate type number (Version 1 to 6) based on text length
    const textBytes = new TextEncoder().encode(text);
    const totalDataBytes = textBytes.length;

    // Capacity table for EC level L:
    // V1: 17, V2: 32, V3: 53, V4: 78, V5: 106, V6: 134
    if (totalDataBytes <= 14) this.typeNumber = 1;
    else if (totalDataBytes <= 26) this.typeNumber = 2;
    else if (totalDataBytes <= 42) this.typeNumber = 3;
    else if (totalDataBytes <= 62) this.typeNumber = 4;
    else if (totalDataBytes <= 84) this.typeNumber = 5;
    else this.typeNumber = 6;

    this.moduleCount = this.typeNumber * 4 + 17;
    this.modules = Array.from({ length: this.moduleCount }, () =>
      new Array(this.moduleCount).fill(null)
    );

    // 1. Setup Patterns
    this.setupPositionProbePattern(0, 0);
    this.setupPositionProbePattern(this.moduleCount - 7, 0);
    this.setupPositionProbePattern(0, this.moduleCount - 7);
    this.setupAlignmentPattern();
    this.setupTimingPattern();

    // 2. Format Info area reservations
    for (let i = 0; i < 9; i++) {
      if (this.modules[8][i] === null) this.modules[8][i] = false;
      if (this.modules[i][8] === null) this.modules[i][8] = false;
    }
    for (let i = 0; i < 8; i++) {
      if (this.modules[8][this.moduleCount - 8 + i] === null)
        this.modules[8][this.moduleCount - 8 + i] = false;
      if (this.modules[this.moduleCount - 8 + i][8] === null)
        this.modules[this.moduleCount - 8 + i][8] = false;
    }
    this.modules[this.moduleCount - 8][8] = true;

    // 3. Encode Payload: 8-bit Byte Mode
    const buffer = new QRBitBuffer();
    buffer.put(0x04, 4); // 8-bit byte mode indicator
    buffer.put(textBytes.length, 8); // character count
    for (let i = 0; i < textBytes.length; i++) {
      buffer.put(textBytes[i], 8);
    }

    // Determine target capacities for error correction
    const ecCapacities: Record<number, { total: number; data: number; ec: number }> = {
      1: { total: 26, data: 19, ec: 7 },
      2: { total: 44, data: 34, ec: 10 },
      3: { total: 70, data: 55, ec: 15 },
      4: { total: 100, data: 80, ec: 20 },
      5: { total: 134, data: 108, ec: 26 },
      6: { total: 172, data: 136, ec: 36 },
    };

    const cap = ecCapacities[this.typeNumber] || ecCapacities[6];

    // Terminator
    const remainingBits = cap.data * 8 - buffer.getLengthInBits();
    if (remainingBits > 0) {
      buffer.put(0, Math.min(4, remainingBits));
    }
    while (buffer.getLengthInBits() % 8 !== 0) {
      buffer.putBit(false);
    }

    // Padding bytes (0xEC, 0x11)
    const padBytes = [0xec, 0x11];
    let padIndex = 0;
    while (buffer.getLengthInBits() < cap.data * 8) {
      buffer.put(padBytes[padIndex % 2], 8);
      padIndex++;
    }

    // Convert bit buffer to data bytes array
    const dataBytes: number[] = [];
    for (let i = 0; i < cap.data; i++) {
      let b = 0;
      for (let bit = 0; bit < 8; bit++) {
        if (buffer.get(i * 8 + bit)) {
          b |= 0x80 >>> bit;
        }
      }
      dataBytes.push(b);
    }

    // 4. Calculate Reed-Solomon Error Correction Bytes
    const ecBytes = calculateErrorCorrection(dataBytes, cap.ec);
    const finalStream = [...dataBytes, ...ecBytes];

    // 5. Map data to matrix with mask pattern
    this.mapData(finalStream, 0);

    return this.modules.map((row) => row.map((cell) => Boolean(cell)));
  }
}

/**
 * Generates an optimized, crisp SVG QR Code representation.
 */
export function generateQrSvg(
  text: string,
  options?: {
    size?: number;
    color?: string;
    bgColor?: string;
    margin?: number;
  }
): string {
  const size = options?.size || 160;
  const color = options?.color || "#0f172a";
  const bgColor = options?.bgColor || "#ffffff";
  const margin = options?.margin !== undefined ? options.margin : 2;

  const qr = new QRCodeGenerator();
  const matrix = qr.generate(text);
  const count = matrix.length;
  const totalCells = count + margin * 2;
  const cellSize = size / totalCells;

  let rects = "";
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (matrix[r][c]) {
        const x = (c + margin) * cellSize;
        const y = (r + margin) * cellSize;
        rects += `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${cellSize.toFixed(
          2
        )}" height="${cellSize.toFixed(2)}" fill="${color}"/>`;
      }
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
    <rect width="${size}" height="${size}" fill="${bgColor}" rx="6"/>
    ${rects}
  </svg>`;
}

/**
 * Returns a data URI suitable for <img src="..."> or embedding in PDFs.
 */
export function generateQrDataUrl(
  text: string,
  options?: {
    size?: number;
    color?: string;
    bgColor?: string;
    margin?: number;
  }
): string {
  const svg = generateQrSvg(text, options);
  const base64 = Buffer.from(svg).toString("base64");
  return `data:image/svg+xml;base64,${base64}`;
}

