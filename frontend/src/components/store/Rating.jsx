import { Star } from "lucide-react";

export default function Rating({ value, count, className = "" }) {
  return (
    <div className={`flex items-center gap-1 text-sm ${className}`}>
      <Star size={14} className="fill-amber-400 text-amber-400" />
      <span className="font-medium">{value.toFixed(1)}</span>
      {count != null && (
        <span className="text-muted-foreground">({count.toLocaleString("en-IN")})</span>
      )}
    </div>
  );
}
