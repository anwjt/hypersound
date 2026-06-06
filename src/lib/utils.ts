import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateAvatar(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  const bgHue = Math.abs(hash) % 360;
  const bgColor = `hsl(${bgHue}, 60%, 85%)`;

  const textHue = (bgHue + 180) % 360;
  const textColor = `hsl(${textHue}, 70%, 25%)`;

  // For Chinese characters or others, take the first char
  const initial = name.trim().charAt(0).toUpperCase() || '?';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="${bgColor}"/><text x="50%" y="50%" font-family="sans-serif" font-size="180" font-weight="bold" fill="${textColor}" text-anchor="middle" dy=".35em">${initial}</text></svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
