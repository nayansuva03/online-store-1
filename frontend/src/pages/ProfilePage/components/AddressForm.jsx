import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addAddress, updateAddress } from "../api/profileApi";

const TYPES = ["home", "work", "other"];

function Field({ id, label, className = "", ...props }) {
    return (
        <div className={`space-y-2 ${className}`}>
            <Label htmlFor={id}>{label}</Label>
            <Input id={id} {...props} />
        </div>
    );
}

// address given -> edit mode. canSetDefault: show the "make default" checkbox.
export default function AddressForm({ user, address, canSetDefault, onSaved, onCancel }) {
    const [form, setForm] = useState({
        fullName: address?.fullName ?? `${user.firstName} ${user.lastName || ""}`.trim(),
        phoneNo: address?.phoneNo ?? user.phoneNo ?? "",
        line1: address?.line1 ?? "",
        line2: address?.line2 ?? "",
        landmark: address?.landmark ?? "",
        city: address?.city ?? "",
        state: address?.state ?? "",
        pincode: address?.pincode ?? "",
        type: address?.type ?? "home",
        isDefault: false,
    });
    const [saving, setSaving] = useState(false);

    const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

    const submit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const data = address ? await updateAddress(address._id, form) : await addAddress(form);
            toast.success(address ? "Address updated" : "Address saved");
            onSaved(data.address);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <form onSubmit={submit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
                <Field id="a-name" label="Full name" value={form.fullName} onChange={set("fullName")} required />
                <Field
                    id="a-phone"
                    label="Mobile number"
                    value={form.phoneNo}
                    onChange={set("phoneNo")}
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="10-digit number"
                    required
                />
                <Field id="a-line1" label="Address line 1" className="sm:col-span-2" value={form.line1} onChange={set("line1")} required />
                <Field id="a-line2" label="Address line 2 (optional)" className="sm:col-span-2" value={form.line2} onChange={set("line2")} />
                <Field id="a-landmark" label="Landmark (optional)" className="sm:col-span-2" value={form.landmark} onChange={set("landmark")} />
                <Field id="a-city" label="City" value={form.city} onChange={set("city")} required />
                <Field id="a-state" label="State" value={form.state} onChange={set("state")} required />
                <Field
                    id="a-pin"
                    label="Pincode"
                    value={form.pincode}
                    onChange={set("pincode")}
                    inputMode="numeric"
                    maxLength={6}
                    required
                />
            </div>

            <div className="space-y-2">
                <Label>Address type</Label>
                <div className="flex gap-2">
                    {TYPES.map((t) => (
                        <button
                            key={t}
                            type="button"
                            onClick={() => setForm((f) => ({ ...f, type: t }))}
                            className={`cursor-pointer rounded-lg border px-4 py-1.5 text-sm capitalize ${
                                form.type === t ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted"
                            }`}
                        >
                            {t}
                        </button>
                    ))}
                </div>
            </div>

            {canSetDefault && (
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                    <input
                        type="checkbox"
                        checked={form.isDefault}
                        onChange={(e) => setForm((f) => ({ ...f, isDefault: e.target.checked }))}
                        className="size-4 accent-primary"
                    />
                    Make this my default address
                </label>
            )}

            <div className="flex gap-2">
                <Button type="submit" disabled={saving} className="cursor-pointer">
                    {saving && <Loader2 className="animate-spin" />} {address ? "Update address" : "Save address"}
                </Button>
                <Button type="button" variant="outline" onClick={onCancel} className="cursor-pointer">
                    Cancel
                </Button>
            </div>
        </form>
    );
}
