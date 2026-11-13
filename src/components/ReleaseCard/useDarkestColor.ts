import { useEffect, useState } from 'react';

export function useDarkestColor(imageUrl: string | null | undefined) {
  const [color, setColor] = useState<string>('#0a0a0a');

  useEffect(() => {
    if (!imageUrl || imageUrl.startsWith('data:')) return;

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = imageUrl;

    img.onload = () => {
      if (cancelled) return;
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.width = 40;
        canvas.height = 40;
        ctx.drawImage(img, 0, 0, 40, 40);

        const imageData = ctx.getImageData(0, 0, 40, 40);
        const data = imageData.data;

        let minBrightness = 255 * 3;
        let darkestR = 10;
        let darkestG = 10;
        let darkestB = 10;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];

          if (a < 128) continue;

          const brightness = r + g + b;
          if (brightness < minBrightness && brightness > 30) {
            minBrightness = brightness;
            darkestR = r;
            darkestG = g;
            darkestB = b;
          }
        }

        if (!cancelled) {
          setColor(`rgb(${darkestR}, ${darkestG}, ${darkestB})`);
        }
      } catch {
        // Remote host lacks CORS headers; keep clean default dark tone
      }
    };

    return () => {
      cancelled = true;
    };
  }, [imageUrl]);

  return color;
}
