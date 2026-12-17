// Pure, dependency-free validation for marketplace listings. Used by routes and tests.

export const LISTING_KINDS = ["sale", "rent", "service"] as const;
export const AVAILABILITY_VALUES = ["available", "limited", "unavailable"] as const;
export const ITEM_CONDITIONS = ["new", "used", "refurbished"] as const;
export const PRICE_UNITS = ["item", "day", "hour", "job", "month"] as const;
export const WRITABLE_STATUSES = ["draft", "published"] as const;
export const MAX_IMAGES = 8;
export const MAX_PRICE_NPR = 100000000;
export const CURRENCY = "NPR" as const;

export type ListingKind = (typeof LISTING_KINDS)[number];
export type Availability = (typeof AVAILABILITY_VALUES)[number];
export type ItemCondition = (typeof ITEM_CONDITIONS)[number];
export type PriceUnit = (typeof PRICE_UNITS)[number];
export type WritableStatus = (typeof WRITABLE_STATUSES)[number];

export type ListingInput = {
  categorySlug: string;
  kind: ListingKind;
  title: string;
  description: string;
  itemCondition: ItemCondition | null;
  priceAmount: number | null;
  priceUnit: PriceUnit | null;
  quoteOnRequest: boolean;
  locationCity: string;
  locationRegion: string | null;
  availability: Availability;
  status: WritableStatus;
  imageUrls: string[];
};

export type ListingPatch = Partial<ListingInput>;

export type ValidationResult<T> = { value: T; errors: string[] };

const SLUG_PATTERN = /^[a-z0-9-]{2,60}$/;

function isOneOf<T extends string>(list: readonly T[], value: unknown): value is T {
  return typeof value === "string" && (list as readonly string[]).includes(value);
}

function checkImageUrl(raw: unknown, index: number, errors: string[]) {
  if (typeof raw !== "string" || raw.length === 0 || raw.length > 500) {
    errors.push(`imageUrls[${index}] must be a URL of at most 500 characters.`);
    return;
  }
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    errors.push(`imageUrls[${index}] is not a valid URL.`);
    return;
  }
  if (parsed.protocol !== "https:" || parsed.username || parsed.password) {
    errors.push(`imageUrls[${index}] must be an https URL without credentials.`);
  }
}

/**
 * Type-checks only the fields present in the body. Returns the typed subset.
 * Cross-field rules (price vs quote, required fields) are enforced by validateCompleteListing.
 */
export function parseListingPatch(body: unknown): ValidationResult<ListingPatch> {
  const errors: string[] = [];
  const value: ListingPatch = {};
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { value, errors: ["Request body must be a JSON object."] };
  }
  const b = body as Record<string, unknown>;
  const has = (key: string) => Object.prototype.hasOwnProperty.call(b, key);

  if (has("categorySlug")) {
    if (typeof b.categorySlug !== "string" || !SLUG_PATTERN.test(b.categorySlug)) errors.push("categorySlug is invalid.");
    else value.categorySlug = b.categorySlug;
  }
  if (has("kind")) {
    if (!isOneOf(LISTING_KINDS, b.kind)) errors.push("kind must be sale, rent or service.");
    else value.kind = b.kind;
  }
  if (has("title")) {
    const t = typeof b.title === "string" ? b.title.trim() : "";
    if (t.length < 3 || t.length > 120) errors.push("title must be between 3 and 120 characters.");
    else value.title = t;
  }
  if (has("description")) {
    const d = typeof b.description === "string" ? b.description.trim() : "";
    if (d.length < 10 || d.length > 4000) errors.push("description must be between 10 and 4000 characters.");
    else value.description = d;
  }
  if (has("itemCondition")) {
    if (b.itemCondition === null) value.itemCondition = null;
    else if (isOneOf(ITEM_CONDITIONS, b.itemCondition)) value.itemCondition = b.itemCondition;
    else errors.push("itemCondition must be new, used, refurbished or null.");
  }
  if (has("priceAmount")) {
    if (b.priceAmount === null) value.priceAmount = null;
    else if (Number.isInteger(b.priceAmount) && (b.priceAmount as number) >= 0 && (b.priceAmount as number) <= MAX_PRICE_NPR) {
      value.priceAmount = b.priceAmount as number;
    } else errors.push(`priceAmount must be a whole number of rupees between 0 and ${MAX_PRICE_NPR}, or null.`);
  }
  if (has("priceUnit")) {
    if (b.priceUnit === null) value.priceUnit = null;
    else if (isOneOf(PRICE_UNITS, b.priceUnit)) value.priceUnit = b.priceUnit;
    else errors.push("priceUnit must be item, day, hour, job, month or null.");
  }
  if (has("quoteOnRequest")) {
    if (typeof b.quoteOnRequest === "boolean") value.quoteOnRequest = b.quoteOnRequest;
    else errors.push("quoteOnRequest must be true or false.");
  }
  if (has("locationCity")) {
    const c = typeof b.locationCity === "string" ? b.locationCity.trim() : "";
    if (c.length < 2 || c.length > 80) errors.push("locationCity must be between 2 and 80 characters.");
    else value.locationCity = c;
  }
  if (has("locationRegion")) {
    if (b.locationRegion === null) value.locationRegion = null;
    else if (typeof b.locationRegion === "string" && b.locationRegion.trim().length <= 80) {
      value.locationRegion = b.locationRegion.trim() || null;
    } else errors.push("locationRegion must be at most 80 characters or null.");
  }
  if (has("availability")) {
    if (!isOneOf(AVAILABILITY_VALUES, b.availability)) errors.push("availability must be available, limited or unavailable.");
    else value.availability = b.availability;
  }
  if (has("status")) {
    if (!isOneOf(WRITABLE_STATUSES, b.status)) errors.push("status must be draft or published.");
    else value.status = b.status;
  }
  if (has("imageUrls")) {
    if (!Array.isArray(b.imageUrls)) errors.push("imageUrls must be an array.");
    else if (b.imageUrls.length > MAX_IMAGES) errors.push(`imageUrls may contain at most ${MAX_IMAGES} images.`);
    else {
      b.imageUrls.forEach((url, i) => checkImageUrl(url, i, errors));
      if (errors.length === 0) value.imageUrls = b.imageUrls as string[];
    }
  }
  return { value, errors };
}

/** Enforces required fields and cross-field rules on a fully merged listing. */
export function validateCompleteListing(input: ListingPatch): ValidationResult<ListingInput> {
  const errors: string[] = [];
  const required: (keyof ListingInput)[] = [
    "categorySlug", "kind", "title", "description", "quoteOnRequest",
    "locationCity", "availability", "status", "imageUrls",
  ];
  for (const key of required) {
    if (input[key] === undefined) errors.push(`${key} is required.`);
  }
  if (errors.length) return { value: input as ListingInput, errors };

  if (input.quoteOnRequest) {
    if (input.priceAmount !== null && input.priceAmount !== undefined) {
      errors.push("priceAmount must be null when quoteOnRequest is true.");
    }
    if (input.priceUnit) errors.push("priceUnit must be null when quoteOnRequest is true.");
  } else {
    if (input.priceAmount === null || input.priceAmount === undefined) {
      errors.push("priceAmount is required unless quoteOnRequest is true.");
    }
    if (input.priceAmount !== null && input.priceAmount !== undefined && !input.priceUnit) {
      errors.push("priceUnit is required when a price is set.");
    }
  }
  if (input.kind === "service" && input.itemCondition) {
    errors.push("itemCondition does not apply to services.");
  }
  if (input.imageUrls && input.imageUrls.length > MAX_IMAGES) {
    errors.push(`imageUrls may contain at most ${MAX_IMAGES} images.`);
  }
  const value: ListingInput = {
    categorySlug: input.categorySlug!,
    kind: input.kind!,
    title: input.title!,
    description: input.description!,
    itemCondition: input.itemCondition ?? null,
    priceAmount: input.quoteOnRequest ? null : (input.priceAmount ?? null),
    priceUnit: input.quoteOnRequest ? null : (input.priceUnit ?? null),
    quoteOnRequest: input.quoteOnRequest!,
    locationCity: input.locationCity!,
    locationRegion: input.locationRegion ?? null,
    availability: input.availability!,
    status: input.status!,
    imageUrls: input.imageUrls!,
  };
  return { value, errors };
}
