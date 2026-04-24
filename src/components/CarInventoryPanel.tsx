"use client";

import type { Car, CarInput } from "@/lib/car";
import { getCarImage, removeCarImage, saveCarImage } from "@/lib/carImageStorage";
import { useCallback, useEffect, useState } from "react";
import { FiCamera, FiEdit2, FiRefreshCw, FiTrash2, FiZap } from "react-icons/fi";

/** Demo row — all API fields filled; add a photo yourself if you want one in localStorage. */
const DUMMY_KIA_SONNET: CarInput = {
  make: "Kia",
  model: "Sonnet",
  year: 2026,
  color: "Gravity Blue",
  price: 18_950,
  vin: "KNADN81BDMA123456",
  kmsDriven: 14_200,
  profitMarginPercent: 11.5,
  insuranceValid: true,
  insuranceDetails:
    "ICICI Lombard — Policy CLM-2025-448812 — Comprehensive + TP, valid until 15 Mar 2027",
};

const emptyForm: CarInput = {
  make: "",
  model: "",
  year: new Date().getFullYear(),
  color: "",
  price: 0,
  vin: "",
  kmsDriven: 0,
  profitMarginPercent: 0,
  insuranceValid: false,
  insuranceDetails: "",
};

function normalizeApiCar(raw: Record<string, unknown>): Car {
  return {
    id: String(raw.id),
    make: String(raw.make ?? ""),
    model: String(raw.model ?? ""),
    year: Number(raw.year) || new Date().getFullYear(),
    color: String(raw.color ?? ""),
    price: Number(raw.price) || 0,
    vin: String(raw.vin ?? ""),
    kmsDriven: Math.max(0, Math.floor(Number(raw.kmsDriven) || 0)),
    profitMarginPercent: Math.max(0, Number(raw.profitMarginPercent) || 0),
    insuranceValid: Boolean(raw.insuranceValid),
    insuranceDetails: String(raw.insuranceDetails ?? ""),
  };
}

async function parseResponseError(res: Response): Promise<string> {
  const text = await res.text();
  try {
    const j = JSON.parse(text) as { hint?: string; message?: string; error?: string };
    if (j.hint) return j.hint;
    if (j.message) return j.message;
    if (j.error) return String(j.error);
  } catch {
    /* plain text */
  }
  return text.trim() || `${res.status} ${res.statusText}`;
}

type Props = {
  apiBase: string;
  title: string;
  subtitle: string;
  accentClass: string;
  persistenceNote?: string;
};

const field =
  "mt-1.5 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-900/10";

export function CarInventoryPanel({ apiBase, title, subtitle, accentClass, persistenceNote }: Props) {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<CarInput>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [healthLine, setHealthLine] = useState<string | null>(null);
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [imageRevoke, setImageRevoke] = useState<string | null>(null);

  const base = apiBase.replace(/\/$/, "");

  const load = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch(`${base}/api/cars`, { credentials: "same-origin" });
      if (!res.ok) {
        setError(await parseResponseError(res));
        setCars([]);
        return;
      }
      const data = (await res.json()) as Record<string, unknown>[];
      setCars(Array.isArray(data) ? data.map((r) => normalizeApiCar(r)) : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Network error while loading listings.");
      setCars([]);
    } finally {
      setLoading(false);
    }
  }, [base]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    let cancelled = false;
    fetch(`${base}/api/health`, { credentials: "same-origin" })
      .then(async (r) => {
        if (!r.ok) return null;
        return r.json() as Promise<{ store?: string; storage?: string; note?: string }>;
      })
      .then((h) => {
        if (cancelled || !h) return;
        const bit = [h.storage || h.store, h.note].filter(Boolean).join(" · ");
        if (bit) setHealthLine(bit);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [base]);

  useEffect(() => {
    return () => {
      if (imageRevoke) URL.revokeObjectURL(imageRevoke);
    };
  }, [imageRevoke]);

  function clearImagePreview() {
    if (imageRevoke) URL.revokeObjectURL(imageRevoke);
    setImageRevoke(null);
    setImageDataUrl(null);
  }

  function startEdit(car: Car) {
    setEditingId(car.id);
    setForm({
      make: car.make,
      model: car.model,
      year: car.year,
      color: car.color,
      price: car.price,
      vin: car.vin,
      kmsDriven: car.kmsDriven,
      profitMarginPercent: car.profitMarginPercent,
      insuranceValid: car.insuranceValid,
      insuranceDetails: car.insuranceDetails,
    });
    clearImagePreview();
    setImageDataUrl(getCarImage(car.id));
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    clearImagePreview();
  }

  function onPickImage(file: File | null) {
    clearImagePreview();
    if (!file || !file.type.startsWith("image/")) return;
    if (file.size > 2_500_000) {
      setError("Image too large (max ~2.5 MB).");
      return;
    }
    const url = URL.createObjectURL(file);
    setImageRevoke(url);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const max = 960;
      let w = img.width;
      let h = img.height;
      if (w > max || h > max) {
        if (w > h) {
          h = (h * max) / w;
          w = max;
        } else {
          w = (w * max) / h;
          h = max;
        }
      }
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, w, h);
      try {
        setImageDataUrl(canvas.toDataURL("image/jpeg", 0.85));
      } catch {
        setError("Could not process this image.");
      }
      URL.revokeObjectURL(url);
      setImageRevoke(null);
    };
    img.onerror = () => {
      setError("Invalid image file.");
      URL.revokeObjectURL(url);
      setImageRevoke(null);
    };
    img.src = url;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    e.stopPropagation();
    setError(null);
    setSaving(true);
    const payload = { ...form };
    try {
      if (editingId) {
        const res = await fetch(`${base}/api/cars/${encodeURIComponent(editingId)}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          if (res.status === 404) await load();
          throw new Error(await parseResponseError(res));
        }
        if (imageDataUrl) saveCarImage(editingId, imageDataUrl);
        else removeCarImage(editingId);
      } else {
        const res = await fetch(`${base}/api/cars`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error(await parseResponseError(res));
        const created = normalizeApiCar((await res.json()) as Record<string, unknown>);
        if (imageDataUrl) saveCarImage(created.id, imageDataUrl);
      }
      cancelEdit();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  function applyDummyListing() {
    setError(null);
    setEditingId(null);
    clearImagePreview();
    setForm({ ...DUMMY_KIA_SONNET });
  }

  async function onDelete(id: string) {
    if (!confirm("Delete this listing and remove its saved photo from the browser?")) return;
    setError(null);
    try {
      const res = await fetch(`${base}/api/cars/${encodeURIComponent(id)}`, {
        method: "DELETE",
        credentials: "same-origin",
      });
      if (!res.ok && res.status !== 204) {
        if (res.status === 404) await load();
        throw new Error(await parseResponseError(res));
      }
      removeCarImage(id);
      if (editingId === id) cancelEdit();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  }

  return (
    <div className="space-y-8">
      {(persistenceNote || healthLine) && (
        <div className="flex gap-4 rounded-xl border border-zinc-200 bg-white px-5 py-4 shadow-sm">
          <div className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-zinc-900" aria-hidden />
          <div className="min-w-0 text-sm text-zinc-600">
            <p className="font-medium text-zinc-900">Session & connectivity</p>
            {persistenceNote ? <p className="mt-1 leading-relaxed">{persistenceNote}</p> : null}
            {healthLine ? (
              <p className="mt-2 font-mono text-xs text-zinc-500">
                <span className="font-sans font-medium text-zinc-700">Health · </span>
                {healthLine}
              </p>
            ) : null}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-1 border-b border-zinc-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-zinc-500">Stock</p>
          <h2 className={`mt-1 text-2xl font-semibold tracking-tight ${accentClass}`}>{title}</h2>
          <p className="mt-1 text-sm text-zinc-500">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            load();
          }}
          className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 shadow-sm transition hover:bg-zinc-50"
        >
          <FiRefreshCw className="size-4" />
          Reload data
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm md:p-8"
      >
        <div className="mb-6 flex flex-col gap-4 border-b border-zinc-100 pb-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h3 className="text-base font-semibold text-zinc-900">
              {editingId ? "Edit listing" : "New listing"}
            </h3>
            <p className="mt-1 text-sm text-zinc-500">
              Photos stay in your browser only. Vehicle data is saved through the API you selected in the sidebar.
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-stretch gap-2 sm:items-end">
            <button
              type="button"
              onClick={applyDummyListing}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-950 shadow-sm transition hover:bg-amber-100"
            >
              <FiZap className="size-4 shrink-0" aria-hidden />
              Autofill · Kia Sonnet (demo)
            </button>
            {editingId ? (
              <span className="rounded-md bg-zinc-100 px-2.5 py-1 text-center text-xs font-medium text-zinc-700 sm:text-right">
                ID {editingId}
              </span>
            ) : null}
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <label className="text-xs font-medium uppercase tracking-wide text-zinc-500">Photo</label>
            <div className="mt-2 rounded-xl border border-dashed border-zinc-300 bg-zinc-50/80 p-4">
              <label className="flex cursor-pointer flex-col gap-3">
                <span className="inline-flex items-center gap-2 text-sm font-medium text-zinc-800">
                  <FiCamera className="text-zinc-500" />
                  Upload image
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="text-xs text-zinc-600 file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-zinc-900 file:px-3 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-zinc-800"
                  onChange={(e) => onPickImage(e.target.files?.[0] ?? null)}
                />
              </label>
              {imageDataUrl ? (
                <div className="mt-4 flex items-start gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imageDataUrl}
                    alt=""
                    className="h-28 w-40 rounded-lg border border-zinc-200 object-cover"
                  />
                  <button
                    type="button"
                    onClick={clearImagePreview}
                    className="text-xs font-medium text-zinc-600 underline decoration-zinc-400 underline-offset-2 hover:text-zinc-900"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <p className="mt-3 text-xs leading-relaxed text-zinc-500">
                  JPEG preview, resized client-side. Stored under <code className="rounded bg-zinc-200/60 px-1">localStorage</code>.
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
            <div>
              <label className="text-xs font-medium uppercase tracking-wide text-zinc-500">Make</label>
              <input
                className={field}
                value={form.make}
                onChange={(e) => setForm((f) => ({ ...f, make: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="text-xs font-medium uppercase tracking-wide text-zinc-500">Model</label>
              <input
                className={field}
                value={form.model}
                onChange={(e) => setForm((f) => ({ ...f, model: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="text-xs font-medium uppercase tracking-wide text-zinc-500">Year</label>
              <input
                type="number"
                className={field}
                value={form.year}
                onChange={(e) => setForm((f) => ({ ...f, year: Number(e.target.value) }))}
                min={1900}
                max={2100}
                required
              />
            </div>
            <div>
              <label className="text-xs font-medium uppercase tracking-wide text-zinc-500">Color</label>
              <input
                className={field}
                value={form.color}
                onChange={(e) => setForm((f) => ({ ...f, color: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                Odometer (km)
              </label>
              <input
                type="number"
                className={field}
                value={form.kmsDriven}
                onChange={(e) =>
                  setForm((f) => ({ ...f, kmsDriven: Math.max(0, Math.floor(Number(e.target.value) || 0)) }))
                }
                min={0}
                required
              />
            </div>
            <div>
              <label className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                Asking price (USD)
              </label>
              <input
                type="number"
                step="0.01"
                className={field}
                value={form.price || ""}
                onChange={(e) => setForm((f) => ({ ...f, price: Number(e.target.value) }))}
                min={0}
                required
              />
            </div>
            <div>
              <label className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                Target margin (%)
              </label>
              <input
                type="number"
                step="0.1"
                className={field}
                value={form.profitMarginPercent || ""}
                onChange={(e) =>
                  setForm((f) => ({ ...f, profitMarginPercent: Math.max(0, Number(e.target.value) || 0) }))
                }
                min={0}
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                VIN <span className="font-normal normal-case text-zinc-400">(optional)</span>
              </label>
              <input
                className={field}
                value={form.vin}
                onChange={(e) => setForm((f) => ({ ...f, vin: e.target.value }))}
              />
            </div>

            <div className="sm:col-span-2 rounded-xl border border-zinc-200 bg-zinc-50/50 p-4">
              <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-zinc-900">
                <input
                  type="checkbox"
                  checked={form.insuranceValid}
                  onChange={(e) => setForm((f) => ({ ...f, insuranceValid: e.target.checked }))}
                  className="size-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900/20"
                />
                Insurance currently valid
              </label>
              <label className="mt-3 block text-xs font-medium uppercase tracking-wide text-zinc-500">
                Policy notes
              </label>
              <textarea
                className={`${field} mt-1.5 min-h-[88px] resize-y`}
                value={form.insuranceDetails}
                onChange={(e) => setForm((f) => ({ ...f, insuranceDetails: e.target.value }))}
                placeholder="Provider, policy #, expiry…"
                rows={3}
              />
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3 border-t border-zinc-100 pt-6">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-zinc-800 disabled:opacity-50"
          >
            {saving ? "Saving…" : editingId ? "Update listing" : "Save listing"}
          </button>
          {editingId ? (
            <button
              type="button"
              onClick={cancelEdit}
              className="rounded-lg border border-zinc-300 bg-white px-5 py-2.5 text-sm font-medium text-zinc-800 hover:bg-zinc-50"
            >
              Cancel
            </button>
          ) : null}
        </div>
      </form>

      {error ? (
        <div
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
          role="alert"
        >
          <p className="font-medium">Something went wrong</p>
          <p className="mt-1 text-red-800/90">{error}</p>
        </div>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
        <div className="border-b border-zinc-200 bg-zinc-50 px-5 py-3">
          <h3 className="text-sm font-semibold text-zinc-900">Inventory table</h3>
          <p className="text-xs text-zinc-500">Edit or delete any row. Data reflects the active API.</p>
        </div>
        {loading ? (
          <p className="p-8 text-sm text-zinc-500">Loading listings…</p>
        ) : cars.length === 0 ? (
          <p className="p-8 text-sm text-zinc-500">No rows yet. Submit the form above to add your first vehicle.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  <th className="whitespace-nowrap px-4 py-3">Photo</th>
                  <th className="whitespace-nowrap px-4 py-3">Vehicle</th>
                  <th className="whitespace-nowrap px-4 py-3">Year</th>
                  <th className="whitespace-nowrap px-4 py-3">Km</th>
                  <th className="whitespace-nowrap px-4 py-3">Ask</th>
                  <th className="whitespace-nowrap px-4 py-3">Margin</th>
                  <th className="whitespace-nowrap px-4 py-3">Insurance</th>
                  <th className="whitespace-nowrap px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {cars.map((c) => {
                  const thumb = getCarImage(c.id);
                  return (
                    <tr key={c.id} className="bg-white hover:bg-zinc-50/80">
                      <td className="px-4 py-3 align-middle">
                        {thumb ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={thumb}
                            alt=""
                            className="h-11 w-16 rounded-md border border-zinc-200 object-cover"
                          />
                        ) : (
                          <div className="flex h-11 w-16 items-center justify-center rounded-md border border-zinc-200 bg-zinc-100 text-[10px] text-zinc-400">
                            —
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 align-middle">
                        <div className="font-medium text-zinc-900">
                          {c.make} <span className="font-normal text-zinc-600">{c.model}</span>
                        </div>
                        <div className="text-xs text-zinc-500">{c.color}</div>
                      </td>
                      <td className="px-4 py-3 align-middle text-zinc-700">{c.year}</td>
                      <td className="px-4 py-3 align-middle tabular-nums text-zinc-700">
                        {c.kmsDriven.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 align-middle tabular-nums font-medium text-zinc-900">
                        {c.price.toLocaleString(undefined, { style: "currency", currency: "USD" })}
                      </td>
                      <td className="px-4 py-3 align-middle tabular-nums text-zinc-700">
                        {c.profitMarginPercent}%
                      </td>
                      <td className="px-4 py-3 align-middle">
                        <span
                          className={`inline-flex rounded-md px-2 py-0.5 text-xs font-medium ${
                            c.insuranceValid
                              ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200/80"
                              : "bg-zinc-100 text-zinc-700 ring-1 ring-zinc-200/80"
                          }`}
                        >
                          {c.insuranceValid ? "Valid" : "Not valid"}
                        </span>
                        {c.insuranceDetails ? (
                          <div
                            className="mt-1 max-w-[160px] truncate text-xs text-zinc-500"
                            title={c.insuranceDetails}
                          >
                            {c.insuranceDetails}
                          </div>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 align-middle text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => startEdit(c)}
                            className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-800 shadow-sm hover:bg-zinc-50"
                          >
                            <FiEdit2 className="size-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(c.id)}
                            className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-700 shadow-sm hover:bg-red-50"
                          >
                            <FiTrash2 className="size-3.5" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
