"use client";

import { useEffect, useState, type ReactNode } from "react";
import { SlideContext } from "./SlideContext";

export function SlideProvider({ children }: { children: ReactNode }) {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % 3);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return <SlideContext.Provider value={{ currentSlide }}>{children}</SlideContext.Provider>;
}
