import { cn } from "@/lib/utils"
import { BlurUpImg } from "@/components/motion/blur-up-image"

/**
 * Shows a whole picture of any shape inside a fixed frame, filling the empty
 * sides with a blurred copy of the same picture.
 */
export function BlurFrame({
  src,
  alt,
  className,
  imageClassName,
  priority = false,
}: {
  src: string
  alt: string
  className?: string
  imageClassName?: string
  priority?: boolean
}) {
  const source = src || "/logo.png"
  const loading = priority ? "eager" : "lazy"

  return (
    <div className={cn("relative overflow-hidden bg-secondary/50", className)}>
      <img
        src={source}
        alt=""
        aria-hidden="true"
        loading={loading}
        className="absolute inset-0 h-full w-full scale-125 object-cover opacity-60 blur-2xl"
      />
      {/* Starts soft and focuses once loaded and on screen */}
      <BlurUpImg
        src={source}
        alt={alt}
        loading={loading}
        className={cn("absolute inset-0 h-full w-full object-contain", !src && "p-10", imageClassName)}
      />
    </div>
  )
}
