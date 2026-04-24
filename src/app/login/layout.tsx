import type { ReactNode } from "react";
import { SlideProvider } from "@/context/SlideProvider";

export default function LoginLayout({ children }: { children: ReactNode }) {
  return <SlideProvider>{children}</SlideProvider>;
}
