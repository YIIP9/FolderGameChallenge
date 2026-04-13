import type { ReactNode } from "react";

type PixelHeadingProps = {
  as?: "h1" | "h2" | "h3" | "p" | "span";
  className?: string;
  children: ReactNode;
};

/**
 * Teko rendered with a downscale + pixelated composite so headings read chunky / CRT-era.
 */
export function PixelHeading({
  as: Tag = "span",
  className = "",
  children,
}: PixelHeadingProps) {
  return (
    <Tag className={`crt-pixel-heading ${className}`}>
      <span className="crt-pixel-heading__inner">
        <span className="crt-pixel-heading__text">{children}</span>
      </span>
    </Tag>
  );
}
