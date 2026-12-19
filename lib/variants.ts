// Size / colour variants. A product with variants is a parent that cannot be bought
// itself: the cart takes the variant's own productId, price and stock.

export type Attributes = Record<string, string>;

export interface ProductOption {
  name: string;
  values: string[];
}

export interface ProductVariant {
  productId: string;
  sku?: string;
  attributes: Attributes;
  price: number;
  originalPrice?: number;
  stock?: number;
  images?: string[];
}

/** The backend's message when a parent product is added to the cart. */
export const NEEDS_VARIANT = /select a variant/i;

/** { Size: "8", Color: "Grey" } → "Size: 8, Color: Grey". Empty for plain products. */
export function formatAttributes(attributes: unknown): string {
  if (!attributes || typeof attributes !== "object") return "";
  return Object.entries(attributes as Record<string, unknown>)
    .filter(([, value]) => value !== undefined && value !== null && value !== "")
    .map(([name, value]) => `${name}: ${value}`)
    .join(", ");
}

/** The options to offer. Falls back to what the variants themselves carry. */
export function getOptions(options: unknown, variants: ProductVariant[]): ProductOption[] {
  const names: string[] = [];
  const declared = Array.isArray(options) ? (options as ProductOption[]) : [];
  declared.forEach((o) => names.push(o.name));
  variants.forEach((v) =>
    Object.keys(v.attributes || {}).forEach((n) => {
      if (!names.includes(n)) names.push(n);
    })
  );
  return names
    .map((name) => {
      const used = variants.map((v) => v.attributes?.[name]).filter(Boolean) as string[];
      const listed = declared.find((o) => o.name === name)?.values || [];
      // Keep the seller's order, and drop values no variant has
      const values = [...listed, ...used].filter((v, i, all) => used.includes(v) && all.indexOf(v) === i);
      return { name, values };
    })
    .filter((o) => o.values.length > 0);
}

/** Best variant once the shopper picks `value` for `name`, keeping as many other picks as possible. */
export function pickVariant(
  variants: ProductVariant[],
  current: Attributes,
  name: string,
  value: string
): ProductVariant | undefined {
  const score = (v: ProductVariant) =>
    Object.entries(current).filter(([n, val]) => n !== name && v.attributes?.[n] === val).length * 2 +
    (Number(v.stock) > 0 ? 1 : 0);
  return variants.filter((v) => v.attributes?.[name] === value).sort((a, b) => score(b) - score(a))[0];
}
