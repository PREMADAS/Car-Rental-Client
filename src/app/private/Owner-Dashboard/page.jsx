"use client";

import { useContext } from "react";
import { AuthContext } from "@/context/AuthContext";
import ProtectedRoute from "@/app/components/ProtectedRoute";

const OwnerDashboard = () => {
    const { user, loading } = useContext(AuthContext);

    if (loading) return <p>Loading...</p>;

    return (
        <ProtectedRoute user={user} allowedRoles={["owner"]}>
            <div>
                <h1>Owner Dashboard</h1>
            </div>
        </ProtectedRoute>
    );
};

export default OwnerDashboard;