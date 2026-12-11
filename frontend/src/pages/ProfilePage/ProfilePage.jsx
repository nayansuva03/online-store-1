import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

import Layout from "@/components/reusable/Layout";
import ProfileHeader from "./components/ProfileHeader";
import AccountDetails from "./components/AccountDetails";
import AddressBook from "./components/AddressBook";
import LoginMethods from "./components/LoginMethods";
import Appearance from "./components/Appearance";

export default function ProfilePage() {
    const { user, loading } = useSelector((s) => s.user);

    // still asking the backend who is logged in (see useAuthSession)
    if (loading) {
        return (
            <Layout>
                <div className="mx-auto max-w-3xl space-y-6 py-10">
                    <div className="h-44 animate-pulse rounded-xl bg-muted" />
                    <div className="h-56 animate-pulse rounded-xl bg-muted" />
                </div>
            </Layout>
        );
    }

    if (!user) return <Navigate to="/authentication" replace />;

    return (
        <Layout>
            <div className="mx-auto max-w-3xl space-y-6 py-10">
                <h1 className="sr-only">My profile</h1>
                <ProfileHeader user={user} />
                <AccountDetails user={user} />
                <AddressBook user={user} />
                <Appearance />
                <LoginMethods user={user} />
            </div>
        </Layout>
    );
}
