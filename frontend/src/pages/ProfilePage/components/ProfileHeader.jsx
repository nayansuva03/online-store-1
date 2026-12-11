import { useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { Camera, Check, Loader2, Pencil, X } from "lucide-react";
import { toast } from "sonner";

import UserAvatar from "@/components/reusable/UserAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { setUser } from "@/redux/slices/userSlice";
import { updateDetails, uploadProfilePicture } from "../api/profileApi";

const MAX_SIZE = 10 * 1024 * 1024; // same limit as the backend
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

export default function ProfileHeader({ user }) {
    const dispatch = useDispatch();
    const fileRef = useRef(null);

    const [uploading, setUploading] = useState(false);
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [firstName, setFirstName] = useState(user.firstName);
    const [lastName, setLastName] = useState(user.lastName || "");

    const handleFile = async (e) => {
        const file = e.target.files?.[0];
        e.target.value = ""; // lets the user pick the same file again later
        if (!file) return;

        if (!ALLOWED.includes(file.type)) return toast.error("Only JPG, PNG or WEBP images are allowed.");
        if (file.size > MAX_SIZE) return toast.error("Image must be 10 MB or smaller.");

        setUploading(true);
        try {
            const data = await uploadProfilePicture(file);
            dispatch(setUser(data.user));
            toast.success("Profile picture updated");
        } catch (err) {
            toast.error(err.message);
        } finally {
            setUploading(false);
        }
    };

    const startEdit = () => {
        setFirstName(user.firstName);
        setLastName(user.lastName || "");
        setEditing(true);
    };

    const saveName = async (e) => {
        e.preventDefault();
        if (!firstName.trim()) return toast.error("First name is required.");

        setSaving(true);
        try {
            const data = await updateDetails({ firstName: firstName.trim(), lastName: lastName.trim() });
            dispatch(setUser(data.user));
            setEditing(false);
            toast.success("Name updated");
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <section className="flex flex-col items-center gap-6 rounded-xl border border-border p-6 sm:flex-row sm:items-center sm:p-8">
            {/* Avatar + change button */}
            <div className="relative shrink-0">
                <UserAvatar user={user} px={256} className="size-28 text-3xl" />
                {uploading && (
                    <span className="absolute inset-0 grid place-items-center rounded-full bg-background/70">
                        <Loader2 className="animate-spin" size={22} />
                    </span>
                )}
                <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                    aria-label="Change profile picture"
                    className="absolute bottom-0 right-0 grid size-9 cursor-pointer place-items-center rounded-full border border-border bg-background shadow hover:bg-muted disabled:opacity-50"
                >
                    <Camera size={16} />
                </button>
                <input ref={fileRef} type="file" accept={ALLOWED.join(",")} onChange={handleFile} className="hidden" />
            </div>

            {/* Name */}
            <div className="w-full flex-1">
                {editing ? (
                    <form onSubmit={saveName} className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="firstName">First name</Label>
                                <Input
                                    id="firstName"
                                    value={firstName}
                                    maxLength={50}
                                    onChange={(e) => setFirstName(e.target.value)}
                                    autoFocus
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="lastName">Last name</Label>
                                <Input
                                    id="lastName"
                                    value={lastName}
                                    maxLength={50}
                                    onChange={(e) => setLastName(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <Button type="submit" disabled={saving} className="cursor-pointer">
                                {saving ? <Loader2 className="animate-spin" /> : <Check />} Save
                            </Button>
                            <Button type="button" variant="outline" onClick={() => setEditing(false)} className="cursor-pointer">
                                <X /> Cancel
                            </Button>
                        </div>
                    </form>
                ) : (
                    <div className="flex items-center justify-center gap-3 sm:justify-start">
                        <div className="min-w-0 text-center sm:text-left">
                            <h1 className="truncate text-2xl font-bold">
                                {user.firstName} {user.lastName}
                            </h1>
                            <p className="truncate text-sm text-muted-foreground">{user.email}</p>
                        </div>
                        <Button variant="outline" size="icon" onClick={startEdit} aria-label="Change name" className="cursor-pointer">
                            <Pencil />
                        </Button>
                    </div>
                )}
            </div>
        </section>
    );
}
