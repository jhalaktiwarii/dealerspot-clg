"use client";

import { memo, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useSlide } from "@/context/SlideContext";
import { DEALERSPOT_LOGO_PATH } from "@/constants/branding";

const slides = [
  {
    title: "Explore cars with confidence",
    description:
      "Plan inventory, track every vehicle, and keep your dealership organized with a clear, modern workspace.",
    className: "auth-slide-1",
  },
  {
    title: "Smart dealership operations",
    description:
      "Streamline listings and updates with tools built for dealers who need speed and accuracy.",
    className: "auth-slide-2",
  },
  {
    title: "Grow your floor",
    description:
      "One login, one inventory flow — pick your data layer and focus on selling.",
    className: "auth-slide-3",
  },
];

const RightSection = memo(function RightSection({ currentSlide }: { currentSlide: number }) {
  return (
    <div className="auth-right-section">
      {slides.map((slide, index) => (
        <div
          key={slide.title}
          className={`auth-slide ${slide.className} ${index === currentSlide ? "opacity-100" : "opacity-0"}`}
        >
          <div className="auth-right-content">
            <div className="slide-content">
              <h2 className="mb-6 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-4xl font-bold text-transparent md:text-5xl">
                {slide.title}
              </h2>
              <p className="max-w-lg text-lg text-gray-300">{slide.description}</p>
            </div>
            <div className="progress-dots">
              {slides.map((_, i) => (
                <div
                  key={i}
                  className={`progress-dot ${i === currentSlide ? "progress-dot-active" : "progress-dot-inactive"}`}
                />
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
});

export function AuthLayout({
  children,
  title,
  subtitle,
}: {
  children: ReactNode;
  title: string;
  subtitle?: string;
}) {
  const pathname = usePathname();
  const { currentSlide } = useSlide();

  return (
    <div className="flex min-h-screen">
      <div key={pathname} className="auth-container p-4 md:p-6">
        <div className="mx-auto max-w-md pt-4 md:pt-0">
          <div className="rounded-3xl border border-slate-200/80 bg-white/90 p-8 shadow-2xl shadow-slate-300/40 ring-1 ring-white backdrop-blur-md">
            <div className="mb-6 text-center">
              <div className="mb-4 inline-flex items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 p-3 ring-1 ring-emerald-100/80">
                <img src={DEALERSPOT_LOGO_PATH} alt="DealerSpot" className="h-12 w-auto object-contain" />
              </div>
              <h1 className="mb-1 text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
              {subtitle ? <p className="text-sm text-slate-500">{subtitle}</p> : null}
            </div>
            <div className="auth-form">{children}</div>
          </div>
        </div>
      </div>
      <RightSection currentSlide={currentSlide} />
    </div>
  );
}
