import { BadgeCheck, Mail, Phone } from "lucide-react";

function DetailRow({ icon: Icon, label, children }) {
    return (
        <div className="flex items-start gap-3">
            <Icon size={18} className="mt-0.5 shrink-0 text-muted-foreground" />
            <div className="min-w-0">
                <p className="text-xs text-muted-foreground">{label}</p>
                <div className="text-sm font-medium">{children}</div>
            </div>
        </div>
    );
}

// Addresses now live in <AddressBook />
export default function AccountDetails({ user }) {
    return (
        <section className="rounded-xl border border-border p-6">
            <h2 className="text-lg font-semibold">Account details</h2>

            <div className="mt-5 space-y-5">
                <DetailRow icon={Mail} label="Email">
                    <span className="break-all">{user.email}</span>
                    {user.isVerified && (
                        <span className="ml-2 inline-flex items-center gap-1 text-xs font-normal text-green-600">
                            <BadgeCheck size={14} /> Verified
                        </span>
                    )}
                </DetailRow>

                {user.phoneNo && (
                    <DetailRow icon={Phone} label="Mobile">
                        {user.phoneNo}
                    </DetailRow>
                )}
            </div>
        </section>
    );
}
