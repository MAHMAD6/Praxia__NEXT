"use client";

import { CircleCheck, CircleX, Info, TriangleAlert, X } from "lucide-react";
import type { CSSProperties } from "react";
import { Toaster as Sonner, type ToasterProps } from "sonner";

import { Spinner } from "./spinner";

const ICON_BADGE = "flex shrink-0 items-center justify-center rounded-full block-8 inline-8";

/**
 * Kashi-styled Sonner toaster: consistent 24rem (384px) width on desktop and
 * full-inset width on phones, borderless Paper surface with `--shadow-float`,
 * semantic tinted icon badges (never colour alone), in-card end-aligned close
 * button, and automatic light/dark + RTL adaptation.
 */
export function Toaster({
  closeLabel = "Close",
  style,
  ...props
}: ToasterProps & { closeLabel?: string }) {
  return (
    <Sonner
      position="top-right"
      dir="auto"
      gap={10}
      visibleToasts={4}
      duration={4200}
      closeButton
      swipeDirections={["top", "right"]}
      offset={{ top: 16, right: 16, left: 16 }}
      mobileOffset={{ top: 12, right: 12, left: 12 }}
      style={{ "--width": "24rem", ...style } as CSSProperties}
      icons={{
        success: (
          <span className={`${ICON_BADGE} bg-verified-tint text-verified`}>
            <CircleCheck aria-hidden className="block-4 inline-4" />
          </span>
        ),
        error: (
          <span className={`${ICON_BADGE} bg-danger-tint text-danger`}>
            <CircleX aria-hidden className="block-4 inline-4" />
          </span>
        ),
        warning: (
          <span className={`${ICON_BADGE} bg-warning-tint text-warning`}>
            <TriangleAlert aria-hidden className="block-4 inline-4" />
          </span>
        ),
        info: (
          <span className={`${ICON_BADGE} bg-brand-tint text-brand`}>
            <Info aria-hidden className="block-4 inline-4" />
          </span>
        ),
        loading: (
          <span className={`${ICON_BADGE} bg-neutral-tint text-ink-muted`}>
            <Spinner className="block-4 inline-4" />
          </span>
        ),
        close: <X aria-hidden className="block-4 inline-4" />,
      }}
      toastOptions={{
        unstyled: true,
        closeButtonAriaLabel: closeLabel,
        classNames: {
          toast:
            "flex items-center gap-3 rounded-control bg-surface px-3.5 py-3 font-sans text-sm text-ink shadow-float focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
          icon: "flex shrink-0 items-center justify-center block-8 inline-8",
          content: "flex flex-1 flex-col gap-0.5 min-inline-0",
          title: "font-semibold leading-snug text-ink",
          description: "text-xs leading-relaxed text-ink-muted",
          actionButton:
            "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-field bg-brand px-2.5 text-xs font-medium whitespace-nowrap text-surface shadow-xs transition-all duration-150 ease-standard block-7 select-none hover:bg-brand-strong active:scale-98 focus-ring-inverse",
          cancelButton:
            "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-field bg-neutral-tint px-2.5 text-xs font-medium whitespace-nowrap text-ink transition-all duration-150 ease-standard block-7 select-none hover:bg-hairline active:scale-98",
          closeButton:
            "order-last flex shrink-0 cursor-pointer items-center justify-center rounded-field text-ink-muted transition-colors duration-150 ease-standard block-7 inline-7 hover:bg-neutral-tint hover:text-ink active:scale-95",
        },
      }}
      {...props}
    />
  );
}
