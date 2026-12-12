/**
 * Contentful resizes images for us through URL parameters, so we never ship
 * a 5 MB phone photo to a visitor. See:
 * https://www.contentful.com/developers/docs/references/images-api/
 */
export interface Img {
  url: string;
  width?: number;
  height?: number;
  alt: string;
}

interface Opts {
  w?: number;
  h?: number;
  fit?: 'fill' | 'pad' | 'scale' | 'crop' | 'thumb';
  fm?: 'webp' | 'jpg' | 'png' | 'avif';
  q?: number;
}

export function imgUrl(img: Img | string, opts: Opts = {}): string {
  const base = typeof img === 'string' ? img : img.url;
  const params = new URLSearchParams();
  if (opts.w) params.set('w', String(opts.w));
  if (opts.h) params.set('h', String(opts.h));
  if (opts.fit) params.set('fit', opts.fit);
  params.set('fm', opts.fm ?? 'webp');
  params.set('q', String(opts.q ?? 75));
  return `${base}?${params.toString()}`;
}

/** srcset for responsive images at a fixed aspect ratio (h/w). */
export function srcSet(img: Img, widths: number[], ratio?: number): string {
  return widths
    .map((w) => `${imgUrl(img, { w, h: ratio ? Math.round(w * ratio) : undefined, fit: ratio ? 'fill' : undefined })} ${w}w`)
    .join(', ');
}

/** A large JPG for Pinterest / social sharing (2:3 is Pinterest's favourite shape). */
export function pinImage(img: Img): string {
  return imgUrl(img, { w: 1000, h: 1500, fit: 'fill', fm: 'jpg', q: 80 });
}

export function shareImage(img: Img): string {
  return imgUrl(img, { w: 1200, h: 630, fit: 'fill', fm: 'jpg', q: 80 });
}
