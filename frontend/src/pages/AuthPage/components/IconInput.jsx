import React from "react";
import { Input } from "@/components/ui/input";

/* Reusable input with a left icon */
const IconInput = React.forwardRef(({ icon: Icon, className = "", ...props }, ref) => (
    <div className="relative">
        <Icon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
        <Input ref={ref} className={`pl-9 ${className}`} {...props} />
    </div>
));
IconInput.displayName = "IconInput";

export default IconInput;
