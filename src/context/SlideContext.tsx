"use client";

import { createContext, useContext } from "react";

export type SlideContextValue = {
  currentSlide: number;
};

export const SlideContext = createContext<SlideContextValue>({ currentSlide: 0 });

export function useSlide() {
  return useContext(SlideContext);
}
