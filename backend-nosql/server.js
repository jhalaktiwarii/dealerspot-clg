import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import Car from "./models/Car.js";
import * as memory from "./memoryStore.js";

const PORT = Number(process.env.PORT) || 3001;
const CORS_ORIGIN = process.env.CORS_ORIGIN || "http://localhost:3000";

/**
 * STORAGE:
 * - memory (default) — no MongoDB required; data lives only in this Node process
 * - mongo — persists to MongoDB (set MONGODB_URI)
 */
const STORAGE = (process.env.STORAGE || "memory").toLowerCase();
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/dealerspot";

const app = express();
app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json());

function leanMongoToJson(c) {
  return {
    id: String(c._id),
    make: c.make,
    model: c.model,
    year: c.year,
    color: c.color,
    price: c.price,
    vin: c.vin || "",
    kmsDriven: c.kmsDriven ?? 0,
    profitMarginPercent: c.profitMarginPercent ?? 0,
    insuranceValid: c.insuranceValid ?? false,
    insuranceDetails: c.insuranceDetails || "",
  };
}

function attachMongoRoutes() {
  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, store: "mongodb", storage: "mongodb", uri: MONGODB_URI.replace(/\/\/.*@/, "//***@") });
  });

  app.get("/api/cars", async (_req, res) => {
    try {
      const cars = await Car.find().sort({ updatedAt: -1 }).lean();
      res.json(cars.map(leanMongoToJson));
    } catch (e) {
      res.status(500).json({ error: String(e.message || e) });
    }
  });

  app.get("/api/cars/:id", async (req, res) => {
    try {
      const car = await Car.findById(req.params.id).lean();
      if (!car) return res.status(404).json({ error: "Not found" });
      res.json(leanMongoToJson(car));
    } catch (e) {
      res.status(400).json({ error: String(e.message || e) });
    }
  });

  app.post("/api/cars", async (req, res) => {
    try {
      const b = req.body;
      const car = await Car.create({
        make: b.make,
        model: b.model,
        year: Number(b.year),
        color: b.color,
        price: Number(b.price),
        vin: b.vin ?? "",
        kmsDriven: b.kmsDriven != null ? Math.max(0, Math.floor(Number(b.kmsDriven))) : 0,
        profitMarginPercent: b.profitMarginPercent != null ? Math.max(0, Number(b.profitMarginPercent)) : 0,
        insuranceValid: Boolean(b.insuranceValid),
        insuranceDetails: b.insuranceDetails != null ? String(b.insuranceDetails) : "",
      });
      const lean = car.toObject();
      lean._id = car._id;
      res.status(201).json(leanMongoToJson(lean));
    } catch (e) {
      res.status(400).json({ error: String(e.message || e) });
    }
  });

  app.put("/api/cars/:id", async (req, res) => {
    try {
      const b = req.body;
      const patch = {
        ...(b.make !== undefined && { make: b.make }),
        ...(b.model !== undefined && { model: b.model }),
        ...(b.year !== undefined && { year: Number(b.year) }),
        ...(b.color !== undefined && { color: b.color }),
        ...(b.price !== undefined && { price: Number(b.price) }),
        ...(b.vin !== undefined && { vin: b.vin }),
        ...(b.kmsDriven !== undefined && { kmsDriven: Math.max(0, Math.floor(Number(b.kmsDriven))) }),
        ...(b.profitMarginPercent !== undefined && {
          profitMarginPercent: Math.max(0, Number(b.profitMarginPercent)),
        }),
        ...(b.insuranceValid !== undefined && { insuranceValid: Boolean(b.insuranceValid) }),
        ...(b.insuranceDetails !== undefined && { insuranceDetails: String(b.insuranceDetails ?? "") }),
      };
      const car = await Car.findByIdAndUpdate(req.params.id, patch, { new: true, runValidators: true }).lean();
      if (!car) return res.status(404).json({ error: "Not found" });
      res.json(leanMongoToJson(car));
    } catch (e) {
      res.status(400).json({ error: String(e.message || e) });
    }
  });

  app.delete("/api/cars/:id", async (req, res) => {
    try {
      const deleted = await Car.findByIdAndDelete(req.params.id);
      if (!deleted) return res.status(404).json({ error: "Not found" });
      res.status(204).send();
    } catch (e) {
      res.status(400).json({ error: String(e.message || e) });
    }
  });
}

function attachMemoryRoutes() {
  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      store: "memory",
      storage: "memory",
      note: "Data is held in RAM only; restarting the server clears inventory.",
    });
  });

  app.get("/api/cars", (_req, res) => {
    res.json(memory.memoryList());
  });

  app.get("/api/cars/:id", (req, res) => {
    const car = memory.memoryGet(req.params.id);
    if (!car) return res.status(404).json({ error: "Not found" });
    res.json(car);
  });

  app.post("/api/cars", (req, res) => {
    try {
      const dto = memory.memoryCreate(req.body);
      res.status(201).json(dto);
    } catch (e) {
      res.status(400).json({ error: String(e.message || e) });
    }
  });

  app.put("/api/cars/:id", (req, res) => {
    const dto = memory.memoryUpdate(req.params.id, req.body);
    if (!dto) return res.status(404).json({ error: "Not found" });
    res.json(dto);
  });

  app.delete("/api/cars/:id", (req, res) => {
    const ok = memory.memoryDelete(req.params.id);
    if (!ok) return res.status(404).json({ error: "Not found" });
    res.status(204).send();
  });
}

async function main() {
  if (STORAGE === "mongo" || STORAGE === "mongodb") {
    await mongoose.connect(MONGODB_URI);
    attachMongoRoutes();
    console.log(`NoSQL API (MongoDB) on http://localhost:${PORT}`);
  } else {
    attachMemoryRoutes();
    console.log(`NoSQL API (in-memory) on http://localhost:${PORT} — no MongoDB required`);
  }

  app.listen(PORT, () => {
    console.log(`Health: http://localhost:${PORT}/api/health`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
