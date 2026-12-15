/** The wording customers read for a size. The stored size stays "10mg×10" (photos and SKUs are keyed by it); only what is shown changes. */
export const packLabel = (text: string): string =>
  text
    .replace(/((?:\d+(?:\.\d+)?(?:mg|mcg|ml|iu|g)\+?)+)×10(?!\d)/gi, '$1 × 10 vials per kit')
    .replace(/10pk×1(?!\d)/gi, '1 pack of 10 needles');

/** The short form for a size button: "10mg × 10". */
export const sizeChip = (spec: string): string => (/×10$/.test(spec) ? spec.replace('×', ' × ') : packLabel(spec));
