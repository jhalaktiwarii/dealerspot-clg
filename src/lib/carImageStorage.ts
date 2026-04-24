const PREFIX = "dealerspot:carimg:v1:";

export function saveCarImage(carId: string, dataUrl: string) {
  try {
    localStorage.setItem(PREFIX + carId, dataUrl);
  } catch {
    /* quota or private mode */
  }
}

export function getCarImage(carId: string): string | null {
  try {
    return localStorage.getItem(PREFIX + carId);
  } catch {
    return null;
  }
}

export function removeCarImage(carId: string) {
  try {
    localStorage.removeItem(PREFIX + carId);
  } catch {
    /* ignore */
  }
}
