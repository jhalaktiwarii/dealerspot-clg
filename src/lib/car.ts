export type Car = {
  id: string;
  make: string;
  model: string;
  year: number;
  color: string;
  /** Asking / list price */
  price: number;
  vin: string;
  kmsDriven: number;
  /** e.g. 12.5 means 12.5% target margin */
  profitMarginPercent: number;
  insuranceValid: boolean;
  insuranceDetails: string;
};

export type CarInput = Omit<Car, "id">;
