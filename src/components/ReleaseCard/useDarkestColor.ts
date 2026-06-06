import React, { useEffect, useRef, useState } from 'react';

export function useDarkestColor(imageUrl: string | null | undefined) {
  const [color, setColor] = useState<string>('#0a0a0a'); // default dark

  useEffect(() => {
    if (!imageUrl) return;
    
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    // Proxy through Next.js to bypass CORS
    img.src = imageUrl.startsWith('http') ? `/_next/image?url=${encodeURIComponent(imageUrl)}&w=64&q=75` : imageUrl;
    
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        
        // Scale down to make it fast
        canvas.width = 50;
        canvas.height = 50;
        ctx.drawImage(img, 0, 0, 50, 50);
        
        const imageData = ctx.getImageData(0, 0, 50, 50);
        const data = imageData.data;
        
        // Find the darkest pixel (min R+G+B)
        let minBrightness = 255 * 3;
        let darkestR = 10, darkestG = 10, darkestB = 10;
        
        // We want a dark color, but not pure black if possible (to keep it interesting)
        // Let's find the darkest color that has some saturation, or just the darkest overall
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i+1];
          const b = data[i+2];
          const a = data[i+3];
          
          if (a < 128) continue; // skip transparent
          
          const brightness = r + g + b;
          if (brightness < minBrightness && brightness > 30) { // avoid absolute pitch black if possible
            minBrightness = brightness;
            darkestR = r;
            darkestG = g;
            darkestB = b;
          }
        }
        
        setColor(`rgb(${darkestR}, ${darkestG}, ${darkestB})`);
      } catch (e) {
        // CORS error or other
        console.error("Could not extract color", e);
      }
    };
  }, [imageUrl]);

  return color;
}
