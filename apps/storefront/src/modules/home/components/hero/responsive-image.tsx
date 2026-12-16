import { preload } from "react-dom"

/**
 * Smaller copies of an image, made by scripts/build-hero-images.py (the site
 * does not resize images: `images.unoptimized`). Keep the widths in step.
 */
export const RESPONSIVE_WIDTHS: Record<
  string,
  { widths: number[]; full: number }
> = {
  "/images/hero/vignes-rangs-automne.webp": {
    widths: [640, 960, 1280, 1600, 1920],
    full: 2400,
  },
  "/images/hero/hirondelle-en-vol.webp": { widths: [96, 192, 384], full: 900 },
}

export function responsiveSrcSet(src: string) {
  const entry = RESPONSIVE_WIDTHS[src]
  if (!entry) {
    return undefined
  }
  const stem = src.replace(/\.webp$/, "")
  return [
    ...entry.widths.map((width) => `${stem}-${width}.webp ${width}w`),
    `${src} ${entry.full}w`,
  ].join(", ")
}

type ResponsiveImageProps = Omit<
  React.ImgHTMLAttributes<HTMLImageElement>,
  "src" | "srcSet"
> & {
  src: string
  /** Main image of the page: loaded first, announced in the <head>. */
  priority?: boolean
}

/** An <img> with its smaller copies, the browser picks the one it needs. */
export default function ResponsiveImage({
  src,
  sizes,
  priority = false,
  alt,
  ...props
}: ResponsiveImageProps) {
  const srcSet = responsiveSrcSet(src)
  if (priority) {
    preload(src, {
      as: "image",
      fetchPriority: "high",
      imageSrcSet: srcSet,
      imageSizes: sizes,
    })
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- copies made ahead
    <img
      src={src}
      srcSet={srcSet}
      sizes={sizes}
      alt={alt}
      fetchPriority={priority ? "high" : undefined}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      {...props}
    />
  )
}
