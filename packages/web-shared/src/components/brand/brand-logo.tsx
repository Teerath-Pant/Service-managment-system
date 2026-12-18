// The OdyNow wordmark. Every web app keeps the two PNGs in its own public/brand folder,
// so the same /brand/... path works in each of them.

export const BRAND_NAME = "OdyNow";

// Both PNGs share one shape (360 x 114), so width follows from height.
const RATIO = 360 / 114;

type BrandLogoProps = {
  /** Height in pixels. Width follows the image's own shape. */
  height?: number;
  /** The white wordmark, for dark backgrounds. The default is the blue one for light backgrounds. */
  white?: boolean;
  className?: string;
};

export function BrandLogo({ height = 32, white, className }: BrandLogoProps) {
  return (
    <img
      src={white ? "/brand/wordmark-white.png" : "/brand/wordmark.png"}
      alt={BRAND_NAME}
      height={height}
      width={Math.round(height * RATIO)}
      className={className}
      style={{ height, width: "auto" }}
      draggable={false}
    />
  );
}
