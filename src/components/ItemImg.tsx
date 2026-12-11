import Image from "next/image";
import { getImageMeta, FALLBACK_BLUR } from "@/data/image-meta";
import { cn } from "@/lib/utils";

type Props = {
  src: string;
  alt: string;
  sizes?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  fill?: boolean;
  quality?: number;
};

/** next/image wrapper with generated blur placeholders + AVIF/WebP. */
export function ItemImg({
  src,
  alt,
  sizes = "(max-width: 640px) 50vw, 320px",
  className,
  imgClassName,
  priority = false,
  fill = true,
  quality = 80,
}: Props) {
  const meta = getImageMeta(src);
  // A fill image is absolutely positioned, so the wrapper span must have a
  // size or it collapses to 0 and the image never paints. Without an
  // explicit className, fill the parent.
  const spanClass = className ?? (fill ? "h-full w-full" : undefined);
  return (
    <span className={cn("relative block overflow-hidden", spanClass)}>
      <Image
        src={src}
        alt={alt}
        fill={fill}
        width={fill ? undefined : meta?.w ?? 1000}
        height={fill ? undefined : meta?.h ?? 1250}
        sizes={fill ? sizes : undefined}
        placeholder="blur"
        blurDataURL={meta?.blur ?? FALLBACK_BLUR}
        priority={priority}
        quality={quality}
        className={cn("object-cover", imgClassName)}
      />
    </span>
  );
}
