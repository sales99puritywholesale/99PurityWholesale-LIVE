import { Vial } from './vial';

/** A small product picture, or the drawn vial when there is none. */
export function ProductThumb({ name, image, className = 'h-16 w-16' }: { name: string; image: string | undefined; className?: string }) {
  return (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-b from-sky-50 to-white p-1 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {image ? <img src={`/product-images/${encodeURI(image)}`} alt="" loading="lazy" className="h-full w-full object-contain mix-blend-multiply" /> : <Vial name={name} className="h-full w-auto" />}
    </span>
  );
}
