import mongoose from "mongoose";

const carSchema = new mongoose.Schema(
  {
    make: { type: String, required: true, trim: true },
    model: { type: String, required: true, trim: true },
    year: { type: Number, required: true, min: 1900, max: 2100 },
    color: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    vin: { type: String, trim: true, default: "" },
    kmsDriven: { type: Number, default: 0, min: 0 },
    profitMarginPercent: { type: Number, default: 0, min: 0 },
    insuranceValid: { type: Boolean, default: false },
    insuranceDetails: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

export default mongoose.models.Car || mongoose.model("Car", carSchema);
