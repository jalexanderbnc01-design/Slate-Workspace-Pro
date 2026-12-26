/**
 * Lossless 16-bit grayscale PNG + 8-bit land mask loader for Slate Island.
 * Uses pure JavaScript PNG chunk parsing + native DecompressionStream('deflate')
 * so 16-bit elevation values (0..65535 -> 0..1400 m) are never downsampled to 8-bit.
 */

const PNG_SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10];

function concatUint8Arrays(arrays) {
  let total = 0;
  for (let i = 0; i < arrays.length; i++) total += arrays[i].byteLength;
  const out = new Uint8Array(total);
  let offset = 0;
  for (let i = 0; i < arrays.length; i++) {
    out.set(arrays[i], offset);
    offset += arrays[i].byteLength;
  }
  return out;
}

async function inflateZlib(compressedBytes) {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('Browser lacks DecompressionStream support required for lossless 16-bit PNG decoding.');
  }
  const ds = new DecompressionStream('deflate');
  const writer = ds.writable.getWriter();
  writer.write(compressedBytes);
  writer.close();

  const reader = ds.readable.getReader();
  const chunks = [];
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value && value.byteLength) chunks.push(value);
  }
  return concatUint8Arrays(chunks);
}

function paethPredictor(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function unfilterScanlines(raw, width, height, bytesPerPixel) {
  const stride = width * bytesPerPixel;
  const out = new Uint8Array(height * stride);
  let inPos = 0;

  for (let y = 0; y < height; y++) {
    const filterType = raw[inPos++];
    const rowStart = y * stride;
    const prevRowStart = (y - 1) * stride;

    if (filterType === 0) {
      out.set(raw.subarray(inPos, inPos + stride), rowStart);
    } else if (filterType === 1) {
      for (let i = 0; i < stride; i++) {
        const left = i >= bytesPerPixel ? out[rowStart + i - bytesPerPixel] : 0;
        out[rowStart + i] = (raw[inPos + i] + left) & 0xff;
      }
    } else if (filterType === 2) {
      for (let i = 0; i < stride; i++) {
        const up = y > 0 ? out[prevRowStart + i] : 0;
        out[rowStart + i] = (raw[inPos + i] + up) & 0xff;
      }
    } else if (filterType === 3) {
      for (let i = 0; i < stride; i++) {
        const left = i >= bytesPerPixel ? out[rowStart + i - bytesPerPixel] : 0;
        const up = y > 0 ? out[prevRowStart + i] : 0;
        out[rowStart + i] = (raw[inPos + i] + ((left + up) >> 1)) & 0xff;
      }
    } else if (filterType === 4) {
      for (let i = 0; i < stride; i++) {
        const left = i >= bytesPerPixel ? out[rowStart + i - bytesPerPixel] : 0;
        const up = y > 0 ? out[prevRowStart + i] : 0;
        const upLeft = y > 0 && i >= bytesPerPixel ? out[prevRowStart + i - bytesPerPixel] : 0;
        out[rowStart + i] = (raw[inPos + i] + paethPredictor(left, up, upLeft)) & 0xff;
      }
    } else {
      throw new Error(`Unsupported PNG scanline filter type: ${filterType}`);
    }

    inPos += stride;
  }

  return out;
}

/**
 * Decodes an 8-bit or 16-bit grayscale PNG (colorType = 0, interlace = 0) losslessly.
 */
export async function decodeGrayscalePng(arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer);
  if (bytes.length < 8) {
    throw new Error('PNG data is truncated.');
  }
  for (let i = 0; i < 8; i++) {
    if (bytes[i] !== PNG_SIGNATURE[i]) {
      throw new Error('Invalid PNG signature.');
    }
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let pos = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  let interlace = 0;
  const idatChunks = [];

  while (pos + 8 <= bytes.length) {
    const length = view.getUint32(pos, false);
    pos += 4;
    const type =
      String.fromCharCode(bytes[pos], bytes[pos + 1], bytes[pos + 2], bytes[pos + 3]);
    pos += 4;

    if (pos + length + 4 > bytes.length) {
      throw new Error(`Truncated PNG chunk: ${type}`);
    }

    const chunkData = bytes.subarray(pos, pos + length);
    if (type === 'IHDR') {
      const ihdr = new DataView(chunkData.buffer, chunkData.byteOffset, chunkData.byteLength);
      width = ihdr.getUint32(0, false);
      height = ihdr.getUint32(4, false);
      bitDepth = ihdr.getUint8(8);
      colorType = ihdr.getUint8(9);
      const compression = ihdr.getUint8(10);
      const filterMethod = ihdr.getUint8(11);
      interlace = ihdr.getUint8(12);
      if (compression !== 0 || filterMethod !== 0) {
        throw new Error(`Unsupported PNG compression/filter method (${compression}/${filterMethod}).`);
      }
    } else if (type === 'IDAT') {
      idatChunks.push(chunkData);
    } else if (type === 'IEND') {
      break;
    }

    pos += length + 4; // skip payload + CRC32
  }

  if (!width || !height) {
    throw new Error('PNG missing IHDR dimensions.');
  }
  if (colorType !== 0) {
    throw new Error(`Expected grayscale PNG (colorType 0), received colorType ${colorType}.`);
  }
  if (interlace !== 0) {
    throw new Error('Interlaced PNGs are not supported by the terrain loader.');
  }
  if (bitDepth !== 8 && bitDepth !== 16) {
    throw new Error(`Unsupported grayscale PNG bit depth: ${bitDepth}.`);
  }

  const deflated = concatUint8Arrays(idatChunks);
  const inflated = await inflateZlib(deflated);
  const bytesPerPixel = bitDepth === 16 ? 2 : 1;
  const expectedSize = height * (1 + width * bytesPerPixel);
  if (inflated.byteLength < expectedSize) {
    throw new Error(`PNG inflated data too short: got ${inflated.byteLength}, expected ${expectedSize}.`);
  }

  const unfiltered = unfilterScanlines(inflated, width, height, bytesPerPixel);
  const count = width * height;

  if (bitDepth === 16) {
    const data = new Uint16Array(count);
    let minVal = 65535;
    let maxVal = 0;
    for (let i = 0; i < count; i++) {
      const idx = i * 2;
      // Big-endian unsigned 16-bit integer per PNG spec
      const v = (unfiltered[idx] << 8) | unfiltered[idx + 1];
      data[i] = v;
      if (v < minVal) minVal = v;
      if (v > maxVal) maxVal = v;
    }
    return { width, height, bitDepth, colorType, data, minVal, maxVal };
  }

  let minVal = 255;
  let maxVal = 0;
  for (let i = 0; i < count; i++) {
    const v = unfiltered[i];
    if (v < minVal) minVal = v;
    if (v > maxVal) maxVal = v;
  }
  return { width, height, bitDepth, colorType, data: unfiltered, minVal, maxVal };
}

/**
 * Loads the Slate Island metadata, 16-bit heightmap PNG, and binary land mask PNG.
 */
export async function loadSlateIslandData(assetsBaseUrl = '/apps/career-engine/home/slate-island/assets/') {
  const base = assetsBaseUrl.endsWith('/') ? assetsBaseUrl : `${assetsBaseUrl}/`;

  const [specRes, heightRes, maskRes] = await Promise.all([
    fetch(`${base}slate_island_heightmap.json`, { cache: 'default' }),
    fetch(`${base}slate_island_heightmap_16bit.png`, { cache: 'default' }),
    fetch(`${base}slate_island_land_mask.png`, { cache: 'default' }),
  ]);

  if (!specRes.ok) throw new Error(`Failed to load terrain metadata (${specRes.status}).`);
  if (!heightRes.ok) throw new Error(`Failed to load 16-bit heightmap (${heightRes.status}).`);
  if (!maskRes.ok) throw new Error(`Failed to load land mask (${maskRes.status}).`);

  const [spec, heightBuf, maskBuf] = await Promise.all([
    specRes.json(),
    heightRes.arrayBuffer(),
    maskRes.arrayBuffer(),
  ]);

  const [heightPng, maskPng] = await Promise.all([
    decodeGrayscalePng(heightBuf),
    decodeGrayscalePng(maskBuf),
  ]);

  if (heightPng.bitDepth !== 16) {
    throw new Error(`Heightmap must be 16-bit grayscale, got ${heightPng.bitDepth}-bit.`);
  }
  if (heightPng.width !== maskPng.width || heightPng.height !== maskPng.height) {
    throw new Error(
      `Heightmap (${heightPng.width}×${heightPng.height}) and land mask (${maskPng.width}×${maskPng.height}) dimensions do not match.`
    );
  }

  const maxElevationM = Number(spec.maximum_elevation_m) || 1400;
  const minElevationM = Number(spec.minimum_elevation_m) || 0;

  return {
    width: heightPng.width,
    height: heightPng.height,
    bitDepth: heightPng.bitDepth,
    spec,
    rawUint16: heightPng.data,
    landMask: maskPng.data,
    minRaw: heightPng.minVal,
    maxRaw: heightPng.maxVal,
    minElevationM,
    maxElevationM,
    elevationMetersFromRaw(pixelValue) {
      return (pixelValue / 65535) * maxElevationM;
    },
  };
}
