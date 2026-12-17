export type AeQrErrorCorrection = "L" | "M" | "Q" | "H";

export interface AeQrEncodeOptions {
  ecLevel?: AeQrErrorCorrection;
}

export interface AeQrMatrix {
  readonly version: number;
  readonly size: number;
  readonly ecLevel: AeQrErrorCorrection;
  readonly modules: readonly (readonly boolean[])[];
}

export interface AeQrSvgOptions extends AeQrEncodeOptions {
  quietZone?: number;
  title?: string;
  fg?: string;
  bg?: string;
}

interface VersionBlockSpec {
  ecPerBlock: number;
  blocksG1: number;
  dataG1: number;
  blocksG2: number;
  dataG2: number;
}

// ISO/IEC 18004 Table 9 for versions 1 through 10.
const VERSION_SPECS: Record<AeQrErrorCorrection, readonly VersionBlockSpec[]> = {
  L: [
    { ecPerBlock: 7, blocksG1: 1, dataG1: 19, blocksG2: 0, dataG2: 0 },
    { ecPerBlock: 10, blocksG1: 1, dataG1: 34, blocksG2: 0, dataG2: 0 },
    { ecPerBlock: 15, blocksG1: 1, dataG1: 55, blocksG2: 0, dataG2: 0 },
    { ecPerBlock: 20, blocksG1: 1, dataG1: 80, blocksG2: 0, dataG2: 0 },
    { ecPerBlock: 26, blocksG1: 1, dataG1: 108, blocksG2: 0, dataG2: 0 },
    { ecPerBlock: 18, blocksG1: 2, dataG1: 68, blocksG2: 0, dataG2: 0 },
    { ecPerBlock: 20, blocksG1: 2, dataG1: 78, blocksG2: 0, dataG2: 0 },
    { ecPerBlock: 24, blocksG1: 2, dataG1: 97, blocksG2: 0, dataG2: 0 },
    { ecPerBlock: 30, blocksG1: 2, dataG1: 116, blocksG2: 0, dataG2: 0 },
    { ecPerBlock: 18, blocksG1: 2, dataG1: 68, blocksG2: 2, dataG2: 69 },
  ],
  M: [
    { ecPerBlock: 10, blocksG1: 1, dataG1: 16, blocksG2: 0, dataG2: 0 },
    { ecPerBlock: 16, blocksG1: 1, dataG1: 28, blocksG2: 0, dataG2: 0 },
    { ecPerBlock: 26, blocksG1: 1, dataG1: 44, blocksG2: 0, dataG2: 0 },
    { ecPerBlock: 18, blocksG1: 2, dataG1: 32, blocksG2: 0, dataG2: 0 },
    { ecPerBlock: 24, blocksG1: 2, dataG1: 43, blocksG2: 0, dataG2: 0 },
    { ecPerBlock: 16, blocksG1: 4, dataG1: 27, blocksG2: 0, dataG2: 0 },
    { ecPerBlock: 18, blocksG1: 4, dataG1: 31, blocksG2: 0, dataG2: 0 },
    { ecPerBlock: 22, blocksG1: 2, dataG1: 38, blocksG2: 2, dataG2: 39 },
    { ecPerBlock: 22, blocksG1: 3, dataG1: 36, blocksG2: 2, dataG2: 37 },
    { ecPerBlock: 26, blocksG1: 4, dataG1: 43, blocksG2: 1, dataG2: 44 },
  ],
  Q: [
    { ecPerBlock: 13, blocksG1: 1, dataG1: 13, blocksG2: 0, dataG2: 0 },
    { ecPerBlock: 22, blocksG1: 1, dataG1: 22, blocksG2: 0, dataG2: 0 },
    { ecPerBlock: 18, blocksG1: 2, dataG1: 17, blocksG2: 0, dataG2: 0 },
    { ecPerBlock: 26, blocksG1: 2, dataG1: 24, blocksG2: 0, dataG2: 0 },
    { ecPerBlock: 18, blocksG1: 2, dataG1: 15, blocksG2: 2, dataG2: 16 },
    { ecPerBlock: 24, blocksG1: 4, dataG1: 19, blocksG2: 0, dataG2: 0 },
    { ecPerBlock: 18, blocksG1: 2, dataG1: 14, blocksG2: 4, dataG2: 15 },
    { ecPerBlock: 22, blocksG1: 4, dataG1: 18, blocksG2: 2, dataG2: 19 },
    { ecPerBlock: 20, blocksG1: 4, dataG1: 16, blocksG2: 4, dataG2: 17 },
    { ecPerBlock: 24, blocksG1: 6, dataG1: 19, blocksG2: 2, dataG2: 20 },
  ],
  H: [
    { ecPerBlock: 17, blocksG1: 1, dataG1: 9, blocksG2: 0, dataG2: 0 },
    { ecPerBlock: 28, blocksG1: 1, dataG1: 16, blocksG2: 0, dataG2: 0 },
    { ecPerBlock: 22, blocksG1: 2, dataG1: 13, blocksG2: 0, dataG2: 0 },
    { ecPerBlock: 16, blocksG1: 4, dataG1: 9, blocksG2: 0, dataG2: 0 },
    { ecPerBlock: 22, blocksG1: 2, dataG1: 11, blocksG2: 2, dataG2: 12 },
    { ecPerBlock: 28, blocksG1: 4, dataG1: 15, blocksG2: 0, dataG2: 0 },
    { ecPerBlock: 26, blocksG1: 4, dataG1: 13, blocksG2: 1, dataG2: 14 },
    { ecPerBlock: 26, blocksG1: 4, dataG1: 14, blocksG2: 2, dataG2: 15 },
    { ecPerBlock: 24, blocksG1: 4, dataG1: 12, blocksG2: 4, dataG2: 13 },
    { ecPerBlock: 28, blocksG1: 6, dataG1: 15, blocksG2: 2, dataG2: 16 },
  ],
};

const ALIGNMENT_CENTRES: readonly (readonly number[])[] = [
  [],
  [6, 18],
  [6, 22],
  [6, 26],
  [6, 30],
  [6, 34],
  [6, 22, 38],
  [6, 24, 42],
  [6, 26, 46],
  [6, 28, 50],
];

const EC_FORMAT_BITS: Record<AeQrErrorCorrection, number> = {
  L: 0b01,
  M: 0b00,
  Q: 0b11,
  H: 0b10,
};

// GF(256) lookup tables with primitive polynomial 0x11D for Reed-Solomon.
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i += 1) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) {
      x ^= 0x11d;
    }
  }
  for (let i = 255; i < 512; i += 1) {
    GF_EXP[i] = GF_EXP[i - 255]!;
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) {
    return 0;
  }
  return GF_EXP[GF_LOG[a]! + GF_LOG[b]!]!;
}

function rsGeneratorPoly(degree: number): Uint8Array {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i += 1) {
    const next = new Uint8Array(poly.length + 1);
    const factor = GF_EXP[i]!;
    for (let j = 0; j < poly.length; j += 1) {
      next[j] = (next[j] ?? 0) ^ poly[j]!;
      next[j + 1] = (next[j + 1] ?? 0) ^ gfMul(poly[j]!, factor);
    }
    poly = next;
  }
  return poly;
}

function rsComputeRemainder(data: Uint8Array, ecCount: number): Uint8Array {
  const gen = rsGeneratorPoly(ecCount);
  const rem = new Uint8Array(ecCount);
  for (const byte of data) {
    const factor = byte ^ rem[0]!;
    rem.copyWithin(0, 1);
    rem[ecCount - 1] = 0;
    if (factor !== 0) {
      for (let j = 0; j < ecCount; j += 1) {
        rem[j] = (rem[j] ?? 0) ^ gfMul(gen[j + 1]!, factor);
      }
    }
  }
  return rem;
}

function selectVersion(byteLength: number, ecLevel: AeQrErrorCorrection): number {
  const specs = VERSION_SPECS[ecLevel];
  for (let idx = 0; idx < specs.length; idx += 1) {
    const version = idx + 1;
    const spec = specs[idx]!;
    const totalDataCodewords = spec.blocksG1 * spec.dataG1 + spec.blocksG2 * spec.dataG2;
    const countBits = version <= 9 ? 8 : 16;
    const requiredBits = 4 + countBits + byteLength * 8;
    if (requiredBits <= totalDataCodewords * 8) {
      return version;
    }
  }
  throw new RangeError(
    `QR payload (${byteLength} bytes) exceeds maximum supported capacity for error correction level ${ecLevel}.`,
  );
}

const BYTE_MODE_INDICATOR = 0b0100;

function buildDataCodewords(
  bytes: Uint8Array,
  version: number,
  totalDataBytes: number,
): Uint8Array {
  const bits: number[] = [];
  const pushBits = (value: number, length: number): void => {
    for (let i = length - 1; i >= 0; i -= 1) {
      bits.push((value >>> i) & 1);
    }
  };

  const charCountBitLength = version <= 9 ? 8 : 16;
  pushBits(BYTE_MODE_INDICATOR, 4);
  pushBits(bytes.length, charCountBitLength);
  for (const b of bytes) {
    pushBits(b, 8);
  }

  const maxBits = totalDataBytes * 8;
  const terminator = Math.min(4, maxBits - bits.length);
  pushBits(0, terminator);

  while (bits.length % 8 !== 0) {
    bits.push(0);
  }

  const codewords = new Uint8Array(totalDataBytes);
  const byteCount = bits.length / 8;
  for (let i = 0; i < byteCount; i += 1) {
    let val = 0;
    for (let b = 0; b < 8; b += 1) {
      val = (val << 1) | bits[i * 8 + b]!;
    }
    codewords[i] = val;
  }

  const padBytes = [0xec, 0x11];
  for (let i = byteCount; i < totalDataBytes; i += 1) {
    codewords[i] = padBytes[(i - byteCount) % 2]!;
  }
  return codewords;
}

function interleaveCodewords(data: Uint8Array, spec: VersionBlockSpec): Uint8Array {
  const dataBlocks: Uint8Array[] = [];
  const ecBlocks: Uint8Array[] = [];
  let offset = 0;

  for (let i = 0; i < spec.blocksG1; i += 1) {
    const slice = data.subarray(offset, offset + spec.dataG1);
    offset += spec.dataG1;
    dataBlocks.push(slice);
    ecBlocks.push(rsComputeRemainder(slice, spec.ecPerBlock));
  }
  for (let i = 0; i < spec.blocksG2; i += 1) {
    const slice = data.subarray(offset, offset + spec.dataG2);
    offset += spec.dataG2;
    dataBlocks.push(slice);
    ecBlocks.push(rsComputeRemainder(slice, spec.ecPerBlock));
  }

  const totalBytes = data.length + (spec.blocksG1 + spec.blocksG2) * spec.ecPerBlock;
  const result = new Uint8Array(totalBytes);
  let out = 0;

  const maxDataLen = Math.max(spec.dataG1, spec.dataG2);
  for (let col = 0; col < maxDataLen; col += 1) {
    for (const block of dataBlocks) {
      if (col < block.length) {
        result[out++] = block[col]!;
      }
    }
  }
  for (let col = 0; col < spec.ecPerBlock; col += 1) {
    for (const block of ecBlocks) {
      result[out++] = block[col]!;
    }
  }
  return result;
}

function computeFormatBits(ecLevel: AeQrErrorCorrection, mask: number): number {
  const data = (EC_FORMAT_BITS[ecLevel] << 3) | mask;
  let rem = data << 10;
  for (let bit = 14; bit >= 10; bit -= 1) {
    if (rem & (1 << bit)) {
      rem ^= 0x537 << (bit - 10);
    }
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function computeVersionBits(version: number): number {
  let rem = version << 12;
  for (let bit = 17; bit >= 12; bit -= 1) {
    if (rem & (1 << bit)) {
      rem ^= 0x1f25 << (bit - 12);
    }
  }
  return (version << 12) | rem;
}

function createGrid(size: number): boolean[][] {
  return Array.from({ length: size }, () => Array<boolean>(size).fill(false));
}

type SetFunctionModule = (row: number, col: number, dark: boolean) => void;

function placeFinderPatternsWithSeparators(size: number, setFn: SetFunctionModule): void {
  const drawFinder = (top: number, left: number): void => {
    for (let r = -1; r <= 7; r += 1) {
      for (let c = -1; c <= 7; c += 1) {
        const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        const onBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const inCore = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        setFn(top + r, left + c, inOuter && (onBorder || inCore));
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);
}

function placeTimingPatterns(size: number, setFn: SetFunctionModule): void {
  for (let i = 8; i < size - 8; i += 1) {
    const dark = i % 2 === 0;
    setFn(6, i, dark);
    setFn(i, 6, dark);
  }
}

function placeAlignmentPatterns(version: number, size: number, setFn: SetFunctionModule): void {
  const centres = ALIGNMENT_CENTRES[version - 1] ?? [];
  for (const cr of centres) {
    for (const cc of centres) {
      const overlapsFinder =
        (cr <= 8 && cc <= 8) || (cr <= 8 && cc >= size - 9) || (cr >= size - 9 && cc <= 8);
      if (overlapsFinder) {
        continue;
      }
      for (let dr = -2; dr <= 2; dr += 1) {
        for (let dc = -2; dc <= 2; dc += 1) {
          const dist = Math.max(Math.abs(dr), Math.abs(dc));
          setFn(cr + dr, cc + dc, dist !== 1);
        }
      }
    }
  }
}

function reserveFormatInfoAndDarkModule(
  version: number,
  size: number,
  setFn: SetFunctionModule,
): void {
  for (let i = 0; i <= 8; i += 1) {
    if (i !== 6) {
      setFn(8, i, false);
      setFn(i, 8, false);
    }
  }
  for (let i = 0; i < 8; i += 1) {
    setFn(8, size - 1 - i, false);
  }
  for (let i = 0; i < 7; i += 1) {
    setFn(size - 1 - i, 8, false);
  }
  setFn(4 * version + 9, 8, true);
}

function placeVersionInfoBlocks(version: number, size: number, setFn: SetFunctionModule): void {
  if (version < 7) {
    return;
  }
  const bits = computeVersionBits(version);
  for (let i = 0; i < 18; i += 1) {
    const dark = ((bits >>> i) & 1) === 1;
    const a = Math.floor(i / 3);
    const b = size - 11 + (i % 3);
    setFn(a, b, dark);
    setFn(b, a, dark);
  }
}

function placeFunctionPatterns(
  version: number,
  modules: boolean[][],
  isFunction: boolean[][],
): void {
  const size = modules.length;
  const setFn: SetFunctionModule = (row, col, dark) => {
    if (row < 0 || col < 0 || row >= size || col >= size) {
      return;
    }
    modules[row]![col] = dark;
    isFunction[row]![col] = true;
  };

  placeFinderPatternsWithSeparators(size, setFn);
  placeTimingPatterns(size, setFn);
  placeAlignmentPatterns(version, size, setFn);
  reserveFormatInfoAndDarkModule(version, size, setFn);
  placeVersionInfoBlocks(version, size, setFn);
}

const TOP_LEFT_FORMAT_BIT_COORDS: readonly [number, number][] = [
  [8, 0],
  [8, 1],
  [8, 2],
  [8, 3],
  [8, 4],
  [8, 5],
  [8, 7],
  [8, 8],
  [7, 8],
  [5, 8],
  [4, 8],
  [3, 8],
  [2, 8],
  [1, 8],
  [0, 8],
];

function drawTopLeftFormatCopy(modules: boolean[][], bits: number): void {
  for (let i = 0; i < 15; i += 1) {
    const dark = ((bits >>> (14 - i)) & 1) === 1;
    const [r, c] = TOP_LEFT_FORMAT_BIT_COORDS[i]!;
    modules[r]![c] = dark;
  }
}

function drawSplitFormatCopy(modules: boolean[][], bits: number): void {
  const size = modules.length;
  for (let i = 0; i < 7; i += 1) {
    modules[size - 1 - i]![8] = ((bits >>> (14 - i)) & 1) === 1;
  }
  for (let i = 0; i < 8; i += 1) {
    modules[8]![size - 8 + i] = ((bits >>> (7 - i)) & 1) === 1;
  }
}

function drawFormatBits(modules: boolean[][], ecLevel: AeQrErrorCorrection, mask: number): void {
  const bits = computeFormatBits(ecLevel, mask);
  drawTopLeftFormatCopy(modules, bits);
  drawSplitFormatCopy(modules, bits);
}

function placeDataCodewords(
  modules: boolean[][],
  isFunction: boolean[][],
  codewords: Uint8Array,
): void {
  const size = modules.length;
  let bitIdx = 0;
  const totalBits = codewords.length * 8;
  let upward = true;

  for (let rightCol = size - 1; rightCol >= 1; rightCol -= 2) {
    if (rightCol === 6) {
      rightCol = 5;
    }
    for (let step = 0; step < size; step += 1) {
      const row = upward ? size - 1 - step : step;
      for (let offset = 0; offset < 2; offset += 1) {
        const col = rightCol - offset;
        if (isFunction[row]![col]) {
          continue;
        }
        let dark = false;
        if (bitIdx < totalBits) {
          const byte = codewords[bitIdx >>> 3]!;
          dark = ((byte >>> (7 - (bitIdx & 7))) & 1) === 1;
          bitIdx += 1;
        }
        modules[row]![col] = dark;
      }
    }
    upward = !upward;
  }
}

function maskMatches(mask: number, r: number, c: number): boolean {
  switch (mask) {
    case 0:
      return (r + c) % 2 === 0;
    case 1:
      return r % 2 === 0;
    case 2:
      return c % 3 === 0;
    case 3:
      return (r + c) % 3 === 0;
    case 4:
      return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5:
      return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6:
      return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    case 7:
      return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
    default:
      return false;
  }
}

function applyMask(
  base: boolean[][],
  isFunction: boolean[][],
  mask: number,
  ecLevel: AeQrErrorCorrection,
): boolean[][] {
  const masked = base.map((row, r) =>
    row.map((val, c) => (isFunction[r]![c] ? val : maskMatches(mask, r, c) ? !val : val)),
  );
  drawFormatBits(masked, ecLevel, mask);
  return masked;
}

const FINDER_LIKE_TRAILING_QUIET = [
  true,
  false,
  true,
  true,
  true,
  false,
  true,
  false,
  false,
  false,
  false,
] as const;

const FINDER_LIKE_LEADING_QUIET = [
  false,
  false,
  false,
  false,
  true,
  false,
  true,
  true,
  true,
  false,
  true,
] as const;

function scoreAdjacentRunPenalty(modules: boolean[][]): number {
  const size = modules.length;
  const scoreLine = (get: (i: number) => boolean): number => {
    let linePenalty = 0;
    let runColour = get(0);
    let runLen = 1;
    for (let i = 1; i < size; i += 1) {
      const colour = get(i);
      if (colour === runColour) {
        runLen += 1;
      } else {
        if (runLen >= 5) {
          linePenalty += 3 + (runLen - 5);
        }
        runColour = colour;
        runLen = 1;
      }
    }
    if (runLen >= 5) {
      linePenalty += 3 + (runLen - 5);
    }
    return linePenalty;
  };

  let penalty = 0;
  for (let i = 0; i < size; i += 1) {
    penalty += scoreLine((c) => modules[i]![c]!);
    penalty += scoreLine((r) => modules[r]![i]!);
  }
  return penalty;
}

function scoreSameColourBlockPenalty(modules: boolean[][]): number {
  const size = modules.length;
  let penalty = 0;
  for (let r = 0; r < size - 1; r += 1) {
    for (let c = 0; c < size - 1; c += 1) {
      const colour = modules[r]![c]!;
      if (
        colour === modules[r]![c + 1] &&
        colour === modules[r + 1]![c] &&
        colour === modules[r + 1]![c + 1]
      ) {
        penalty += 3;
      }
    }
  }
  return penalty;
}

function scoreFinderLikePatternPenalty(modules: boolean[][]): number {
  const size = modules.length;
  const countFinderLike = (get: (i: number) => boolean): number => {
    let matches = 0;
    for (let start = 0; start <= size - 11; start += 1) {
      let matchTrailing = true;
      let matchLeading = true;
      for (let k = 0; k < 11; k += 1) {
        const v = get(start + k);
        if (v !== FINDER_LIKE_TRAILING_QUIET[k]) {
          matchTrailing = false;
        }
        if (v !== FINDER_LIKE_LEADING_QUIET[k]) {
          matchLeading = false;
        }
      }
      if (matchTrailing || matchLeading) {
        matches += 1;
      }
    }
    return matches * 40;
  };

  let penalty = 0;
  for (let i = 0; i < size; i += 1) {
    penalty += countFinderLike((c) => modules[i]![c]!);
    penalty += countFinderLike((r) => modules[r]![i]!);
  }
  return penalty;
}

function scoreDarkLightBalancePenalty(modules: boolean[][]): number {
  const size = modules.length;
  let darkCount = 0;
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (modules[r]![c]) {
        darkCount += 1;
      }
    }
  }
  const percent = (darkCount * 100) / (size * size);
  const k = Math.floor(Math.abs(percent - 50) / 5);
  return k * 10;
}

function evaluatePenalty(modules: boolean[][]): number {
  return (
    scoreAdjacentRunPenalty(modules) +
    scoreSameColourBlockPenalty(modules) +
    scoreFinderLikePatternPenalty(modules) +
    scoreDarkLightBalancePenalty(modules)
  );
}

export function encodeQrCode(text: string, options: AeQrEncodeOptions = {}): AeQrMatrix {
  const ecLevel = options.ecLevel ?? "M";
  const bytes = new TextEncoder().encode(text);
  const version = selectVersion(bytes.length, ecLevel);
  const spec = VERSION_SPECS[ecLevel][version - 1]!;
  const totalDataBytes = spec.blocksG1 * spec.dataG1 + spec.blocksG2 * spec.dataG2;

  const dataCodewords = buildDataCodewords(bytes, version, totalDataBytes);
  const interleaved = interleaveCodewords(dataCodewords, spec);

  const size = version * 4 + 17;
  const baseModules = createGrid(size);
  const isFunction = createGrid(size);

  placeFunctionPatterns(version, baseModules, isFunction);
  placeDataCodewords(baseModules, isFunction, interleaved);

  let bestMask = 0;
  let bestPenalty = Number.POSITIVE_INFINITY;
  let bestModules = baseModules;

  for (let mask = 0; mask < 8; mask += 1) {
    const candidate = applyMask(baseModules, isFunction, mask, ecLevel);
    const penalty = evaluatePenalty(candidate);
    if (penalty < bestPenalty) {
      bestPenalty = penalty;
      bestMask = mask;
      bestModules = candidate;
    }
  }

  drawFormatBits(bestModules, ecLevel, bestMask);

  return {
    version,
    size,
    ecLevel,
    modules: bestModules,
  };
}

export function qrMatrixToPath(matrix: AeQrMatrix, quietZone = 4): string {
  const q = Math.max(0, Math.floor(quietZone));
  const parts: string[] = [];
  for (let r = 0; r < matrix.size; r += 1) {
    const row = matrix.modules[r]!;
    let c = 0;
    while (c < matrix.size) {
      if (!row[c]) {
        c += 1;
        continue;
      }
      const start = c;
      while (c < matrix.size && row[c]) {
        c += 1;
      }
      const runWidth = c - start;
      parts.push(`M${start + q},${r + q}h${runWidth}v1h-${runWidth}z`);
    }
  }
  return parts.join("");
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function renderQrSvg(text: string, options: AeQrSvgOptions = {}): string {
  const quietZone = Math.max(0, Math.floor(options.quietZone ?? 4));
  const fg = options.fg ?? "#0b0d17";
  const bg = options.bg ?? "#ffffff";
  const matrix = encodeQrCode(text, { ecLevel: options.ecLevel });
  const total = matrix.size + quietZone * 2;
  const path = qrMatrixToPath(matrix, quietZone);
  const label = options.title ?? `QR code for ${text}`;
  const escapedLabel = escapeXml(label);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" role="img" aria-label="${escapedLabel}" shape-rendering="crispEdges"><title>${escapedLabel}</title><rect width="${total}" height="${total}" fill="${escapeXml(bg)}"/><path d="${path}" fill="${escapeXml(fg)}"/></svg>`;
}
