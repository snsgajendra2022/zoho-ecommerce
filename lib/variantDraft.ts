// The seller form's editable copy of a product's variants, and its POST/PUT /items body.
import type { Attributes, ProductOption, ProductVariant } from "./variants";

export interface VariantRow {
  /** Empty until first saved; the id is made from the product id at save time. */
  productId: string;
  sku: string;
  attributes: Attributes;
  price: string;
  originalPrice: string;
  stock: string;
  images: string[];
}

export interface VariantDraft {
  options: { name: string; values: string }[];
  rows: VariantRow[];
}

export const EMPTY_VARIANT_DRAFT: VariantDraft = {
  options: [{ name: "Size", values: "" }, { name: "Color", values: "" }],
  rows: [],
};

export const rowKey = (attributes: Attributes) =>
  Object.keys(attributes).sort().map((n) => `${n}=${attributes[n]}`).join("|");

const splitValues = (text: string) =>
  text.split(",").map((v) => v.trim()).filter((v, i, all) => v && all.indexOf(v) === i);

const cleanOptions = (draft: VariantDraft): ProductOption[] =>
  draft.options
    .map((o) => ({ name: o.name.trim(), values: splitValues(o.values) }))
    .filter((o) => o.name && o.values.length);

export function draftFromItem(options: unknown, variants: ProductVariant[]): VariantDraft {
  const rows = variants.map((v) => ({
    productId: v.productId,
    sku: v.sku || "",
    attributes: v.attributes || {},
    price: String(v.price ?? ""),
    originalPrice: v.originalPrice != null ? String(v.originalPrice) : "",
    stock: String(v.stock ?? 0),
    images: v.images?.length ? v.images : (v as any).imageUrl ? [(v as any).imageUrl] : [],
  }));
  const declared = Array.isArray(options) ? (options as ProductOption[]) : [];
  if (!rows.length) return { ...EMPTY_VARIANT_DRAFT, rows };
  return { options: declared.map((o) => ({ name: o.name, values: o.values.join(", ") })), rows };
}

/** One row per combination; rows that already exist keep what was typed in them. */
export function generateRows(draft: VariantDraft, price: string, originalPrice: string): VariantRow[] {
  const options = cleanOptions(draft);
  if (!options.length) return [];
  const combos = options.reduce<Attributes[]>(
    (acc, o) => acc.flatMap((a) => o.values.map((value) => ({ ...a, [o.name]: value }))),
    [{}]
  );
  const existing = new Map(draft.rows.map((r) => [rowKey(r.attributes), r]));
  return combos.map(
    (attributes) =>
      existing.get(rowKey(attributes)) || {
        productId: "", sku: "", attributes, price, originalPrice, stock: "0", images: [],
      }
  );
}

/** Product ids are limited to 20 letters, numbers, dots, underscores or hyphens. */
function makeId(parentId: string, attributes: Attributes, taken: Set<string>): string {
  const suffix = Object.values(attributes)
    .map((v) => v.replace(/[^a-z0-9]/gi, "").slice(0, 3).toUpperCase() || "X")
    .join("-");
  for (let n = 0; ; n++) {
    const tail = `-${suffix}${n || ""}`.slice(-14);
    const id = `${parentId.slice(0, 20 - tail.length)}${tail}`;
    if (!taken.has(id.toLowerCase())) return id;
  }
}

export function draftToPayload(
  draft: VariantDraft,
  parentId: string
): { options: ProductOption[]; variants: ProductVariant[] } | { error: string } {
  if (!draft.rows.length) return { options: [], variants: [] };
  if (!/^[A-Za-z0-9._-]{1,20}$/.test(parentId)) {
    return { error: "To use sizes or colours, the Product ID must be 20 characters or fewer (letters, numbers, . _ -)" };
  }

  const taken = new Set([parentId, ...draft.rows.map((r) => r.productId)].map((id) => id.toLowerCase()));
  const variants: ProductVariant[] = [];
  for (const row of draft.rows) {
    const label = Object.values(row.attributes).join(" / ");
    const price = Number(row.price);
    const stock = Number(row.stock || 0);
    if (!(price > 0)) return { error: `Enter a price for ${label}` };
    if (!Number.isInteger(stock) || stock < 0) return { error: `Stock for ${label} must be a whole number` };

    const productId = row.productId || makeId(parentId, row.attributes, taken);
    taken.add(productId.toLowerCase());
    variants.push({
      productId,
      sku: row.sku.trim() || productId,
      attributes: row.attributes,
      price,
      ...(Number(row.originalPrice) > 0 ? { originalPrice: Number(row.originalPrice) } : {}),
      stock,
      images: row.images.map((i) => i.trim()).filter(Boolean),
      // The API note sends one imageUrl per variant, the earlier one a list: send both
      ...(row.images[0]?.trim() ? { imageUrl: row.images[0].trim() } : {}),
    } as ProductVariant);
  }

  const options = Object.keys(draft.rows[0].attributes).map((name) => ({
    name,
    values: draft.rows.map((r) => r.attributes[name]).filter((v, i, all) => v && all.indexOf(v) === i),
  }));
  return { options, variants };
}
