import { useCallback, useEffect, useState } from "react";
import { Loader2, MapPin, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { deleteAddress, getAddresses, setDefaultAddress } from "../api/profileApi";
import AddressForm from "./AddressForm";

function AddressCard({ address: a, busy, confirming, onEdit, onMakeDefault, onAskRemove, onCancelRemove, onRemove }) {
    return (
        <li className={`rounded-lg border p-4 ${a.isDefault ? "border-primary" : "border-border"}`}>
            <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium">{a.fullName}</span>
                <span className="rounded bg-muted px-1.5 py-0.5 text-xs capitalize text-muted-foreground">{a.type}</span>
                {a.isDefault && (
                    <span className="inline-flex items-center gap-1 rounded bg-primary px-1.5 py-0.5 text-xs text-primary-foreground">
                        <Star size={11} /> Default
                    </span>
                )}
            </div>

            <address className="mt-2 text-sm not-italic leading-relaxed text-muted-foreground">
                {a.line1}
                {a.line2 && `, ${a.line2}`}
                {a.landmark && ` (${a.landmark})`}
                <br />
                {a.city}, {a.state} {a.pincode}
                <br />
                Phone: {a.phoneNo}
            </address>

            <div className="mt-3 flex flex-wrap items-center gap-2">
                {confirming ? (
                    <>
                        <span className="text-sm">Remove this address?</span>
                        <Button variant="destructive" size="sm" disabled={busy} onClick={onRemove} className="cursor-pointer">
                            {busy && <Loader2 className="animate-spin" />} Yes, remove
                        </Button>
                        <Button variant="outline" size="sm" onClick={onCancelRemove} className="cursor-pointer">
                            Keep
                        </Button>
                    </>
                ) : (
                    <>
                        <Button variant="outline" size="sm" onClick={onEdit} className="cursor-pointer">
                            <Pencil /> Edit
                        </Button>
                        {!a.isDefault && (
                            <Button variant="outline" size="sm" disabled={busy} onClick={onMakeDefault} className="cursor-pointer">
                                {busy ? <Loader2 className="animate-spin" /> : <Star />} Set as default
                            </Button>
                        )}
                        <Button variant="ghost" size="sm" onClick={onAskRemove} className="cursor-pointer text-destructive">
                            <Trash2 /> Remove
                        </Button>
                    </>
                )}
            </div>
        </li>
    );
}

export default function AddressBook({ user }) {
    const [addresses, setAddresses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [failed, setFailed] = useState(false);
    const [form, setForm] = useState(null); // null | "new" | an address being edited
    const [confirmId, setConfirmId] = useState(null);
    const [busyId, setBusyId] = useState(null);

    const load = useCallback(async () => {
        try {
            const data = await getAddresses();
            setAddresses(data.addresses);
            setFailed(false);
        } catch {
            setFailed(true);
        } finally {
            setLoading(false);
        }
    }, []);

    // first load: same as load(), but only sets state from the promise callback
    useEffect(() => {
        let cancelled = false;
        getAddresses()
            .then((data) => !cancelled && setAddresses(data.addresses))
            .catch(() => !cancelled && setFailed(true))
            .finally(() => !cancelled && setLoading(false));
        return () => {
            cancelled = true;
        };
    }, []);

    const run = async (id, action, successMessage) => {
        setBusyId(id);
        try {
            await action();
            toast.success(successMessage);
            setConfirmId(null);
            await load();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setBusyId(null);
        }
    };

    const saved = () => {
        setForm(null);
        load();
    };

    const editing = form && form !== "new" ? form : null;

    return (
        <section className="rounded-xl border border-border p-6">
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <MapPin size={18} className="text-muted-foreground" />
                    <h2 className="text-lg font-semibold">Addresses</h2>
                </div>
                {!form && !loading && !failed && (
                    <Button variant="outline" onClick={() => setForm("new")} className="cursor-pointer">
                        <Plus /> Add address
                    </Button>
                )}
            </div>

            {form && (
                <div className="mt-5 rounded-lg border border-border p-4">
                    <h3 className="mb-4 font-medium">{editing ? "Edit address" : "New address"}</h3>
                    <AddressForm
                        // new key per address so the form resets when switching between them
                        key={editing?._id ?? "new"}
                        user={user}
                        address={editing}
                        canSetDefault={editing ? !editing.isDefault : addresses.length > 0}
                        onSaved={saved}
                        onCancel={() => setForm(null)}
                    />
                </div>
            )}

            <div className="mt-5">
                {loading ? (
                    <div className="space-y-3">
                        <div className="h-24 animate-pulse rounded-lg bg-muted" />
                        <div className="h-24 animate-pulse rounded-lg bg-muted" />
                    </div>
                ) : failed ? (
                    <p className="text-sm text-muted-foreground">
                        Could not load your addresses.{" "}
                        <button type="button" onClick={load} className="cursor-pointer underline">
                            Try again
                        </button>
                    </p>
                ) : addresses.length === 0 ? (
                    !form && <p className="text-sm text-muted-foreground">No address saved yet. Add one to check out faster.</p>
                ) : (
                    <ul className="space-y-3">
                        {addresses.map((a) => (
                            <AddressCard
                                key={a._id}
                                address={a}
                                busy={busyId === a._id}
                                confirming={confirmId === a._id}
                                onEdit={() => {
                                    setConfirmId(null);
                                    setForm(a);
                                }}
                                onMakeDefault={() => run(a._id, () => setDefaultAddress(a._id), "Default address updated")}
                                onAskRemove={() => setConfirmId(a._id)}
                                onCancelRemove={() => setConfirmId(null)}
                                onRemove={() => run(a._id, () => deleteAddress(a._id), "Address removed")}
                            />
                        ))}
                    </ul>
                )}
            </div>
        </section>
    );
}
