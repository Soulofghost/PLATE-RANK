export interface CompressedImage {
  base64: string;
  mimeType: 'image/webp' | 'image/jpeg';
  blob: Blob;
  byteSize: number;
  dataUrl: string;
  thumbnailDataUrl: string;
}

const MAX_DIMENSION = 1024;
const THUMB_DIMENSION = 420;
const MAX_BYTES = 4 * 1024 * 1024;

export async function compressMealImage(file: File): Promise<CompressedImage> {
  const bitmap = await loadImageBitmap(file);
  try {
    if (!bitmap.width || !bitmap.height) {
      throw new Error('Image dimensions could not be read. Please try another photo.');
    }
    const { width, height } = fitInside(bitmap.width, bitmap.height, MAX_DIMENSION);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable on this device.');
    ctx.drawImage(bitmap, 0, 0, width, height);

    let mimeType: 'image/webp' | 'image/jpeg' = 'image/webp';
    let blob = await canvasToBlob(canvas, mimeType, 0.78);
    if (!blob || blob.type !== 'image/webp') {
      mimeType = 'image/jpeg';
      blob = await canvasToBlob(canvas, mimeType, 0.78);
    }
    if (!blob) throw new Error('Could not encode compressed image.');

    if (blob.size > MAX_BYTES) {
      blob = await canvasToBlob(canvas, 'image/jpeg', 0.62);
      mimeType = 'image/jpeg';
    }
    if (!blob || blob.size > MAX_BYTES) {
      throw new Error('Image exceeds the 4 MB limit even after compression.');
    }

    const dataUrl = await blobToDataUrl(blob);
    const base64 = dataUrl.split(',')[1] ?? '';

    // Also encode a compact thumbnail for meal history persistence
    const thumb = fitInside(bitmap.width, bitmap.height, THUMB_DIMENSION);
    const thumbCanvas = document.createElement('canvas');
    thumbCanvas.width = thumb.width;
    thumbCanvas.height = thumb.height;
    const tctx = thumbCanvas.getContext('2d');
    let thumbnailDataUrl = '';
    if (tctx) {
      tctx.drawImage(bitmap, 0, 0, thumb.width, thumb.height);
      const thumbBlob = await canvasToBlob(thumbCanvas, 'image/jpeg', 0.62);
      if (thumbBlob) {
        thumbnailDataUrl = await blobToDataUrl(thumbBlob);
      }
    }

    // Release canvas backing buffers promptly on memory-constrained mobile devices
    canvas.width = 0;
    canvas.height = 0;
    thumbCanvas.width = 0;
    thumbCanvas.height = 0;

    return { base64, mimeType, blob, byteSize: blob.size, dataUrl, thumbnailDataUrl };
  } finally {
    if ('close' in bitmap && typeof bitmap.close === 'function') {
      bitmap.close();
    }
  }
}

function fitInside(w: number, h: number, maxDim: number) {
  if (w <= maxDim && h <= maxDim) return { width: w, height: h };
  const scale = maxDim / Math.max(w, h);
  return { width: Math.round(w * scale), height: Math.round(h * scale) };
}

async function loadImageBitmap(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(file);
    } catch {
      // Fallback below
    }
  }
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Unsupported or corrupted image file.'));
    };
    img.src = url;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, mime, quality));
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read image data.'));
    reader.readAsDataURL(blob);
  });
}
