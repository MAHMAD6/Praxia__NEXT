import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/**
 * The radius and height of each kind of thing a skeleton stands in for, so a placeholder
 * always has the corners of what replaces it: text and chips on the plate radius, fields on
 * the field radius, buttons on the control radius, cards and panels on theirs, avatars round.
 */
const SHAPES = {
  /** One line of body text. */
  line: "rounded-plate block-4",
  /** A small caption or label. */
  caption: "rounded-plate block-3",
  /** A heading or a large number. */
  heading: "rounded-plate block-7",
  /** A badge, chip or tag. */
  chip: "rounded-plate block-6",
  /** A plot plate (the location tag). */
  plate: "rounded-field block-8",
  /** A text field or combobox. */
  field: "rounded-field field-height",
  /** A button. */
  control: "rounded-control control-height",
  /** An avatar, icon button or other circle. */
  circle: "rounded-full",
  /** An icon tile (a small rounded square). */
  tile: "rounded-control",
  /** A photo inside a card, flush with its edges. */
  photo: "rounded-none",
  /** A card-sized block (a photo or chart on its own). */
  card: "rounded-card",
  /** A panel-sized block (the map, a cover photo). */
  panel: "rounded-panel",
} as const;

export type SkeletonShape = keyof typeof SHAPES;

/** A Mist block that stands in for content while it loads (wrap in LoadingRegion). */
export function Skeleton({
  shape = "line",
  className,
  ...props
}: ComponentProps<"div"> & { shape?: SkeletonShape }) {
  return (
    <div
      aria-hidden
      className={cn("animate-pulse bg-neutral-tint", SHAPES[shape], className)}
      {...props}
    />
  );
}
