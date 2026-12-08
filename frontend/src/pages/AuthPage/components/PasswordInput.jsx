import React, { useState } from "react";
import { Lock, Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";

/* Password input with show / hide eye */
const PasswordInput = React.forwardRef((props, ref) => {
    const [visible, setVisible] = useState(false);
    return (
        <div className="relative">
            <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            <Input
                ref={ref}
                type={visible ? "text" : "password"}
                className="pl-9 pr-10"
                {...props}
            />
            <button
                type="button"
                onClick={() => setVisible((v) => !v)}
                aria-label={visible ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
                {visible ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
        </div>
    );
});
PasswordInput.displayName = "PasswordInput";

export default PasswordInput;
