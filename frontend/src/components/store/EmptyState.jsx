import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function EmptyState({ icon: Icon, title, text, actionLabel = "Browse products", actionTo = "/products" }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="grid size-16 place-items-center rounded-full bg-muted text-muted-foreground">
        <Icon size={28} />
      </div>
      <h2 className="mt-6 text-xl font-semibold">{title}</h2>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">{text}</p>
      <Button render={<Link to={actionTo} />} className="mt-6 h-10 px-5">
        {actionLabel}
      </Button>
    </div>
  );
}
