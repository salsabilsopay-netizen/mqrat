/**
 * Client-Side Image Compressor & Form File Utilities
 *
 * Provides canvas-based image resizing and JPEG compression directly in the browser
 * before transmitting multipart form payloads to Next.js / Vercel Serverless Functions.
 *
 * This prevents HTTP 413 (Payload Too Large / "Request Entity Too Large") on Vercel's
 * 4.5 MB serverless gateway when users upload high-resolution smartphone camera photos (3MB-10MB each).
 */

export interface CompressionOptions {
  maxWidthOrHeight?: number;
  quality?: number; // 0.1 to 1.0
}

/**
 * Formats byte size into human-readable Arabic text (e.g. 450 ك.ب أو 1.8 م.ب)
 */
export function formatArabicFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} بايت`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} ك.ب`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} م.ب`;
}

/**
 * Compresses an image File using an offscreen HTML5 Canvas.
 * Non-image files (like PDFs) or already tiny images (<150KB) are returned unmodified.
 */
export async function compressImageFile(
  file: File,
  options: CompressionOptions = {}
): Promise<File> {
  const { maxWidthOrHeight = 1800, quality = 0.82 } = options;

  // Don't compress non-image files (e.g. PDF documents)
  const isImage = file.type.startsWith('image/') || /\.(jpg|jpeg|png|webp|heic|heif)$/i.test(file.name);
  if (!isImage) {
    return file;
  }

  // If the file is already small (under 150 KB), skip compression unless it's a huge resolution
  if (file.size < 150 * 1024 && !file.type.includes('png')) {
    return file;
  }

  return new Promise<File>((resolve) => {
    // Timeout safeguard: if image processing hangs for > 8s, fall back to original
    const timer = setTimeout(() => {
      resolve(file);
    }, 8000);

    let objectUrl: string | null = null;
    try {
      objectUrl = URL.createObjectURL(file);
    } catch {
      clearTimeout(timer);
      resolve(file);
      return;
    }

    const img = new Image();

    img.onload = () => {
      clearTimeout(timer);
      if (objectUrl) URL.revokeObjectURL(objectUrl);

      try {
        let { width, height } = img;

        if (width <= 0 || height <= 0) {
          resolve(file);
          return;
        }

        // Scale down proportionally if larger than maximum dimension
        if (width > maxWidthOrHeight || height > maxWidthOrHeight) {
          if (width > height) {
            height = Math.round((height * maxWidthOrHeight) / width);
            width = maxWidthOrHeight;
          } else {
            width = Math.round((width * maxWidthOrHeight) / height);
            height = maxWidthOrHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(file);
          return;
        }

        // Fill solid white background in case of transparent PNG/WEBP conversion to JPEG
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (!blob || (blob.size >= file.size && file.type === 'image/jpeg')) {
              // If compression didn't help and original is already JPEG, keep original
              resolve(file);
              return;
            }

            const cleanBaseName = file.name.replace(/\.[^/.]+$/, '');
            const compressedFile = new File([blob], `${cleanBaseName}.jpg`, {
              type: 'image/jpeg',
              lastModified: Date.now(),
            });
            resolve(compressedFile);
          },
          'image/jpeg',
          quality
        );
      } catch {
        resolve(file);
      }
    };

    img.onerror = () => {
      clearTimeout(timer);
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

/**
 * Safely parses any fetch Response, catching non-JSON error pages (HTML/plain-text 413/500/504)
 * and translating them into user-friendly Arabic error messages.
 */
export async function safeParseJsonResponse(
  res: Response,
  defaultErrorMsg = 'حدث خطأ أثناء معالجة الطلب'
): Promise<{ ok: boolean; data: any; errorMessage?: string }> {
  let data: any = null;
  const contentType = (res.headers.get('content-type') || '').toLowerCase();

  if (contentType.includes('application/json')) {
    try {
      data = await res.json();
    } catch {
      data = null;
    }
  }

  if (res.ok && data && (data.success === undefined || data.success === true)) {
    return { ok: true, data };
  }

  // Handle common HTTP error statuses safely without throwing cryptic JSON parse errors
  if (res.status === 413) {
    return {
      ok: false,
      data,
      errorMessage:
        'حجم الملفات المرفقة كبير جداً ويتجاوز سعة خادم الموقع. يرجى اختيار صور بحجم أصغر أو تقليل عدد الشهادات والمحاولة مجدداً.',
    };
  }

  if (res.status === 429) {
    return {
      ok: false,
      data,
      errorMessage:
        'تم إرسال عدة طلبات خلال وقت قصير. يرجى الانتظار بضع دقائق ثم المحاولة مجدداً.',
    };
  }

  if (res.status === 403) {
    return {
      ok: false,
      data,
      errorMessage: data?.error || 'انتهت صلاحية الجلسة أو تم رفض الطلب لأسباب أمنية. يرجى تحديث الصفحة والمحاولة.',
    };
  }

  if (data?.error && typeof data.error === 'string') {
    return { ok: false, data, errorMessage: data.error };
  }

  if (res.status >= 500) {
    return {
      ok: false,
      data,
      errorMessage:
        'حدث خطأ في خادم الموقع أثناء معالجة الطلب. يرجى المحاولة بعد قليل أو التواصل مع إدارة المقرأة.',
    };
  }

  return {
    ok: false,
    data,
    errorMessage: defaultErrorMsg,
  };
}
