import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function ErrorBanner({ message }) {
    if (!message) return null;

    return (
        <>
            <Alert variant="destructive" className="animate-shake">
                <AlertCircle size={16} />
                <AlertDescription>{message}</AlertDescription>
            </Alert>

            <style>{`
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    25% { transform: translateX(-5px); }
                    75% { transform: translateX(5px); }
                }
                .animate-shake { animation: shake 0.4s ease-in-out; }
            `}</style>
        </>
    );
}
