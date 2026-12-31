import React, { useState } from 'react';
import { PokemonSprite } from './TypeBadge';

/** How far a picture is moved and enlarged so that the Pokémon fills it. */
const fitted = new Map<string, string>();
const MOST = 2.4;

function fit(img: HTMLImageElement): string {
  const { naturalWidth: w, naturalHeight: h } = img;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context || !w) return 'none';
  context.drawImage(img, 0, 0);
  const { data } = context.getImageData(0, 0, w, h);
  let [left, top, right, bottom] = [w, h, 0, 0];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (data[(y * w + x) * 4 + 3] > 20) {
        left = Math.min(left, x);
        right = Math.max(right, x + 1);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y + 1);
      }
  if (right <= left) return 'none';
  const scale = Math.min(MOST, Math.min(w / (right - left), h / (bottom - top)));
  const move = (from: number, to: number, size: number) => `${((0.5 - (from + to) / 2 / size) * 100).toFixed(1)}%`;
  return `scale(${scale.toFixed(2)}) translate(${move(left, right, w)}, ${move(top, bottom, h)})`;
}

/** A sprite without the empty space around it. `className` gives the size. */
export const BigSprite: React.FC<{ src: string; className: string }> = ({ src, className }) => {
  const [ready, setReady] = useState(fitted.has(src) ? src : '');
  const [failed, setFailed] = useState('');
  if (!src || failed === src) return <PokemonSprite src={src} alt="" className={className} />;
  return (
    <img
      src={src}
      alt=""
      crossOrigin="anonymous"
      loading="lazy"
      onLoad={(e) => {
        if (!fitted.has(src)) {
          try {
            fitted.set(src, fit(e.currentTarget));
          } catch {
            fitted.set(src, 'none');
          }
        }
        setReady(src);
      }}
      onError={() => setFailed(src)}
      style={{ transform: fitted.get(src) }}
      className={`pixelated select-none object-contain drop-shadow ${ready === src || fitted.has(src) ? '' : 'opacity-0'} ${className}`}
    />
  );
};
