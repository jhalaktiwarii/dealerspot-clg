/** Ephemeral in-process store — data is lost when the Node process exits. */

let seq = 1;
const cars = new Map();

export function mapRow(row) {
  return {
    id: row.id,
    make: row.make,
    model: row.model,
    year: row.year,
    color: row.color,
    price: row.price,
    vin: row.vin || "",
    kmsDriven: row.kmsDriven ?? 0,
    profitMarginPercent: row.profitMarginPercent ?? 0,
    insuranceValid: row.insuranceValid ?? false,
    insuranceDetails: row.insuranceDetails || "",
  };
}

export function memoryList() {
  return [...cars.values()]
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
    .map(mapRow);
}

export function memoryGet(id) {
  const row = cars.get(id);
  return row ? mapRow(row) : null;
}

function num(v, d = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : d;
}

export function memoryCreate(body) {
  const now = Date.now();
  const id = `mem-${seq++}`;
  const row = {
    id,
    make: String(body.make).trim(),
    model: String(body.model).trim(),
    year: num(body.year, new Date().getFullYear()),
    color: String(body.color).trim(),
    price: num(body.price, 0),
    vin: body.vin != null ? String(body.vin).trim() : "",
    kmsDriven: Math.max(0, Math.floor(num(body.kmsDriven, 0))),
    profitMarginPercent: Math.max(0, num(body.profitMarginPercent, 0)),
    insuranceValid: Boolean(body.insuranceValid),
    insuranceDetails: body.insuranceDetails != null ? String(body.insuranceDetails).trim() : "",
    updatedAt: now,
  };
  cars.set(id, row);
  return mapRow(row);
}

export function memoryUpdate(id, body) {
  const prev = cars.get(id);
  if (!prev) return null;
  const next = {
    ...prev,
    ...(body.make !== undefined && { make: String(body.make).trim() }),
    ...(body.model !== undefined && { model: String(body.model).trim() }),
    ...(body.year !== undefined && { year: num(body.year, prev.year) }),
    ...(body.color !== undefined && { color: String(body.color).trim() }),
    ...(body.price !== undefined && { price: num(body.price, prev.price) }),
    ...(body.vin !== undefined && { vin: String(body.vin).trim() }),
    ...(body.kmsDriven !== undefined && { kmsDriven: Math.max(0, Math.floor(num(body.kmsDriven, 0))) }),
    ...(body.profitMarginPercent !== undefined && {
      profitMarginPercent: Math.max(0, num(body.profitMarginPercent, 0)),
    }),
    ...(body.insuranceValid !== undefined && { insuranceValid: Boolean(body.insuranceValid) }),
    ...(body.insuranceDetails !== undefined && {
      insuranceDetails: String(body.insuranceDetails ?? "").trim(),
    }),
    updatedAt: Date.now(),
  };
  cars.set(id, next);
  return mapRow(next);
}

export function memoryDelete(id) {
  return cars.delete(id);
}
