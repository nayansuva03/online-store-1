import { useState } from "react";
import { ImageOff } from "lucide-react";

// Shows a placeholder if the image is missing or fails to load.
export default function ProductImage({ src, alt, className = "" }) {
  const [broken, setBroken] = useState(false);

  if (!src || broken) {
    return (
      <div className={`grid place-items-center bg-muted text-muted-foreground ${className}`}>
        <ImageOff size={28} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setBroken(true)}
      className={`object-cover ${className}`}
    />
  );
}
