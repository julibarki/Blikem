/**
 * Client-side image compression utility.
 * Resizes and compresses image files using HTML5 Canvas to ensure they are crisp,
 * load instantly, and safely remain well under Firestore's 1MB document limit (<180 KB).
 */

export interface CompressionResult {
  base64: string;
  sizeKb: number;
  width: number;
  height: number;
}

/**
 * Removes white/light or uniform background from an image on canvas and returns transparent PNG.
 */
export function removeBackgroundFromCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  tolerance = 38
) {
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;

  // Sample corner pixels to determine the dominant background color
  const samplePoints = [
    [0, 0],
    [width - 1, 0],
    [0, height - 1],
    [width - 1, height - 1],
    [Math.floor(width / 2), 0],
    [Math.floor(width / 2), height - 1],
  ];

  let bgR = 0, bgG = 0, bgB = 0;
  for (const [x, y] of samplePoints) {
    const idx = (y * width + x) * 4;
    bgR += data[idx];
    bgG += data[idx + 1];
    bgB += data[idx + 2];
  }
  bgR = Math.round(bgR / samplePoints.length);
  bgG = Math.round(bgG / samplePoints.length);
  bgB = Math.round(bgB / samplePoints.length);

  // Default to near-white if background is light
  const isLightBg = (bgR + bgG + bgB) / 3 > 200;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    let diff = 0;
    if (isLightBg) {
      // For white/light backgrounds: penalize dark pixels less, cut pure white/light grays
      const minVal = Math.min(r, g, b);
      if (minVal > 220) {
        diff = 0; // Pure white/light grey
      } else {
        diff = Math.sqrt(
          Math.pow(r - bgR, 2) + Math.pow(g - bgG, 2) + Math.pow(b - bgB, 2)
        );
      }
    } else {
      diff = Math.sqrt(
        Math.pow(r - bgR, 2) + Math.pow(g - bgG, 2) + Math.pow(b - bgB, 2)
      );
    }

    if (diff < tolerance) {
      data[i + 3] = 0; // Transparent
    } else if (diff < tolerance + 18) {
      // Soft edge feathering
      const alphaFactor = (diff - tolerance) / 18;
      data[i + 3] = Math.round(data[i + 3] * alphaFactor);
    }
  }

  ctx.putImageData(imgData, 0, 0);
}

/**
 * Finds the bounding box of non-transparent pixels so the isolated product
 * can be uniformly scaled and centered on a standardized square canvas.
 */
function getContentBoundingBox(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): { sx: number; sy: number; sw: number; sh: number } {
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;

  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;
  let foundAny = false;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const alpha = data[(y * width + x) * 4 + 3];
      if (alpha > 24) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        foundAny = true;
      }
    }
  }

  if (!foundAny || maxX <= minX || maxY <= minY) {
    return { sx: 0, sy: 0, sw: width, sh: height };
  }

  return {
    sx: minX,
    sy: minY,
    sw: maxX - minX + 1,
    sh: maxY - minY + 1,
  };
}

/**
 * Processes an HTMLImageElement:
 * 1. Strips light/uniform background (if enabled)
 * 2. Auto-detects the product's bounding box (removes excess empty margins)
 * 3. Centers and scales the product proportionally onto a standardized 600x600 square PNG canvas
 *    with a uniform 8% safety margin so all catalog photos look identical in size and framing.
 */
function processAndStandardizeImage(
  img: HTMLImageElement,
  targetSize = 600,
  removeBackground = true
): CompressionResult {
  // Step 1: Draw onto a working canvas (capped at 900px for fast pixel scanning)
  const maxWorkDim = 900;
  let workW = img.width || targetSize;
  let workH = img.height || targetSize;
  if (workW > maxWorkDim || workH > maxWorkDim) {
    const workRatio = Math.min(maxWorkDim / workW, maxWorkDim / workH);
    workW = Math.max(1, Math.round(workW * workRatio));
    workH = Math.max(1, Math.round(workH * workRatio));
  }

  const workCanvas = document.createElement('canvas');
  workCanvas.width = workW;
  workCanvas.height = workH;
  const workCtx = workCanvas.getContext('2d');
  if (!workCtx) {
    throw new Error('No se pudo inicializar el procesador de imágenes.');
  }

  workCtx.clearRect(0, 0, workW, workH);
  workCtx.drawImage(img, 0, 0, workW, workH);

  if (removeBackground) {
    removeBackgroundFromCanvas(workCtx, workW, workH, 42);
  }

  // Step 2: Detect tight bounding box of the product
  const bbox = removeBackground
    ? getContentBoundingBox(workCtx, workW, workH)
    : { sx: 0, sy: 0, sw: workW, sh: workH };

  // Step 3: Render centered & proportionally scaled onto standardized square canvas (targetSize x targetSize)
  const finalCanvas = document.createElement('canvas');
  finalCanvas.width = targetSize;
  finalCanvas.height = targetSize;
  const finalCtx = finalCanvas.getContext('2d');
  if (!finalCtx) {
    throw new Error('No se pudo inicializar el lienzo estandarizado.');
  }

  finalCtx.clearRect(0, 0, targetSize, targetSize);

  const paddingRatio = 0.08; // 8% uniform margin on each side (84% usable area)
  const usableSize = Math.round(targetSize * (1 - paddingRatio * 2));
  const scale = Math.min(usableSize / bbox.sw, usableSize / bbox.sh);

  const drawW = Math.max(1, Math.round(bbox.sw * scale));
  const drawH = Math.max(1, Math.round(bbox.sh * scale));
  const drawX = Math.round((targetSize - drawW) / 2);
  const drawY = Math.round((targetSize - drawH) / 2);

  finalCtx.imageSmoothingEnabled = true;
  finalCtx.imageSmoothingQuality = 'high';
  finalCtx.drawImage(
    workCanvas,
    bbox.sx,
    bbox.sy,
    bbox.sw,
    bbox.sh,
    drawX,
    drawY,
    drawW,
    drawH
  );

  const compressedBase64 = finalCanvas.toDataURL('image/png');
  const stringLength = compressedBase64.length - 'data:image/png;base64,'.length;
  const sizeInBytes = 4 * Math.ceil(stringLength / 3) * 0.5624896334383687;
  const sizeKb = Math.round(sizeInBytes / 1024);

  return {
    base64: compressedBase64,
    sizeKb,
    width: targetSize,
    height: targetSize,
  };
}

export async function compressImageFile(
  file: File,
  targetSize = 600,
  _maxHeight = 600,
  _quality = 0.88,
  removeBackground = true
): Promise<CompressionResult> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('El archivo seleccionado no es una imagen válida.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Error al leer el archivo de imagen.'));
    reader.onload = (event) => {
      const img = new Image();
      img.onerror = () => reject(new Error('No se pudo decodificar el formato de la imagen.'));
      img.onload = () => {
        try {
          const result = processAndStandardizeImage(img, targetSize, removeBackground);
          resolve(result);
        } catch (err) {
          reject(err);
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Strips the light/uniform background from an existing image URL or base64 data URI,
 * auto-centers the product, and returns a standardized square PNG CompressionResult.
 */
export async function isolateImageUrlBackground(
  imageSrc: string,
  targetSize = 600
): Promise<CompressionResult> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onerror = () => reject(new Error('No se pudo cargar la imagen para quitar el fondo.'));
    img.onload = () => {
      try {
        const result = processAndStandardizeImage(img, targetSize, true);
        resolve(result);
      } catch (err) {
        reject(err);
      }
    };
    img.src = imageSrc;
  });
}


