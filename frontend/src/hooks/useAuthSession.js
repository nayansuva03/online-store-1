import { useEffect } from "react";
import { useDispatch } from "react-redux";

import { setUser, clearUser } from "@/redux/slices/userSlice";
import { getMe, refreshToken } from "@/pages/AuthPage/api/authApi";

// Runs once when the app opens. Redux is wiped on every page refresh, but the
// login cookies are not, so we ask the backend who is logged in and put the
// answer back into Redux. Without this the Navbar would show "Log in" after
// every refresh even for a logged-in user.
export default function useAuthSession() {
    const dispatch = useDispatch();

    useEffect(() => {
        let cancelled = false;

        (async () => {
            try {
                let res = await getMe();

                // access token (15 min) expired -> try the refresh token (30 days)
                if (res.status === 401) res = await refreshToken();

                if (cancelled) return;
                if (res.ok && res.data.user) dispatch(setUser(res.data.user));
                else dispatch(clearUser());
            } catch {
                // backend unreachable -> treat as logged out
                if (!cancelled) dispatch(clearUser());
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [dispatch]);
}
