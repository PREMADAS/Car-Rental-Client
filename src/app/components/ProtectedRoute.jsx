"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

const ProtectedRoute = ({ user, allowedRoles, children }) => {
    const router = useRouter();
    const isAllowed = user && allowedRoles.includes(user.role);

    useEffect(() => {
        if (!user) {
            router.replace("/login");
        } else if (!allowedRoles.includes(user.role)) {
            router.replace("/");
        }
    }, [user, allowedRoles, router]);

    if (!isAllowed) return null;

    return children;
};

export default ProtectedRoute;