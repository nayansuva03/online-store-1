import { useState } from "react";

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;

// Your DB stores only the Cloudinary public id, so we build the image URL here.
// Returns "" when there is no picture (-> initials avatar is shown instead).
function getAvatarUrl(publicId, px) {
    if (!publicId || !CLOUD_NAME) return "";
    return `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/w_${px},h_${px},c_fill,g_face,f_auto,q_auto/${publicId}`;
}

// Shared by the Navbar and the Profile page. Size it with className (default size-10).
export default function UserAvatar({ user, className = "size-10", px = 96 }) {
    const [broken, setBroken] = useState(false);
    const url = getAvatarUrl(user.profilePicPublicId, px) || user.profilePicUrl;

    if (url && !broken) {
        return (
            <img
                key={url}
                src={url}
                alt={user.firstName}
                referrerPolicy="no-referrer"
                onError={() => setBroken(true)}
                className={`${className} rounded-full object-cover`}
            />
        );
    }

    // No picture (or it failed to load): first letter of the name
    return (
        <span
            className={`${className} rounded-full bg-primary text-primary-foreground grid place-items-center text-sm font-semibold uppercase`}
        >
            {user.firstName?.[0] ?? "U"}
        </span>
    );
}
