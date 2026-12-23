
"use client";

import { useContext, useEffect, useMemo, useState } from "react";
import { AuthContext } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import {
    FiUsers,
    FiShield,
    FiUserCheck,
    FiUserX,
    FiSearch,
    FiRefreshCw,
    FiLock,
    FiUnlock,
    FiArrowLeft,
} from "react-icons/fi";
import Link from "next/link";
import { toast } from "react-toastify";

const API_URL = "http://localhost:5000";

export default function AdminDashboard() {
    const { user, loading: authLoading } = useContext(AuthContext);
    const router = useRouter();

    const [users, setUsers] = useState([]);
    const [loadingUsers, setLoadingUsers] = useState(true);
    const [search, setSearch] = useState("");
    const [filterRole, setFilterRole] = useState("all");
    const [updatingId, setUpdatingId] = useState(null);

    // Admin protection
    useEffect(() => {
        if (authLoading) return;

        if (!user) {
            router.replace("/Login?redirect=/private/Admin-Dashboard");
        } else if (user.role !== "admin") {
            router.replace("/");
            toast.error("You are not authorized to access this page");
        }
    }, [user, authLoading, router]);

    // Fetch all users
    const fetchUsers = async () => {
        try {
            setLoadingUsers(true);

            const res = await fetch(`${API_URL}/admin/users`, {
                method: "GET",
                credentials: "include",
                cache: "no-store",
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || "Failed to load users");
            }

            setUsers(Array.isArray(data) ? data : data.users || []);
        } catch (error) {
            toast.error(error.message || "Could not load users");
        } finally {
            setLoadingUsers(false);
        }
    };

    useEffect(() => {
        if (!authLoading && user?.role === "admin") {
            fetchUsers();
        }
    }, [authLoading, user]);

    // Change user role
    const handleRoleChange = async (userId, newRole) => {
        try {
            setUpdatingId(userId);

            const res = await fetch(`${API_URL}/admin/users/${userId}/role`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include",
                body: JSON.stringify({ role: newRole }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || "Role update failed");
            }

            toast.success("User role updated successfully");
            await fetchUsers();
        } catch (error) {
            toast.error(error.message || "Something went wrong");
        } finally {
            setUpdatingId(null);
        }
    };

    // Block / Unblock user
    const handleBlockToggle = async (selectedUser) => {
        const action = selectedUser.isBlocked ? "unblock" : "block";

        const confirmed = window.confirm(
            `Are you sure you want to ${action} this user?`
        );

        if (!confirmed) return;

        try {
            setUpdatingId(selectedUser._id);

            const res = await fetch(
                `${API_URL}/admin/users/${selectedUser._id}/block`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    credentials: "include",
                    body: JSON.stringify({
                        isBlocked: !selectedUser.isBlocked,
                    }),
                }
            );

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || "Status update failed");
            }

            toast.success(`User ${action}ed successfully`);
            await fetchUsers();
        } catch (error) {
            toast.error(error.message || "Something went wrong");
        } finally {
            setUpdatingId(null);
        }
    };

    // Search and filter
    const filteredUsers = useMemo(() => {
        return users.filter((item) => {
            const searchMatch =
                item.name?.toLowerCase().includes(search.toLowerCase()) ||
                item.email?.toLowerCase().includes(search.toLowerCase());

            const roleMatch =
                filterRole === "all" || item.role === filterRole;

            return searchMatch && roleMatch;
        });
    }, [users, search, filterRole]);

    // Dashboard statistics
    const totalUsers = users.length;
    const totalOwners = users.filter((u) => u.role === "owner").length;
    const totalAdmins = users.filter((u) => u.role === "admin").length;
    const blockedUsers = users.filter((u) => u.isBlocked).length;

    if (authLoading || (user && user.role !== "admin")) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <span className="loading loading-spinner loading-lg text-sky-600"></span>
            </div>
        );
    }

    if (!user) return null;

    return (
        <div className="min-h-screen bg-slate-50 pt-20">
            {/* Header */}
            <div className="bg-slate-900 text-white">
                <div className="max-w-7xl mx-auto px-5 py-8">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <Link
                                href="/"
                                className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white mb-4"
                            >
                                <FiArrowLeft /> Back to Home
                            </Link>

                            <h1 className="text-3xl font-bold">
                                Admin Dashboard
                            </h1>

                            <p className="text-slate-300 mt-2">
                                Manage users, roles and account access.
                            </p>
                        </div>

                        <div className="flex items-center gap-3 bg-slate-800 rounded-xl px-4 py-3">
                            <div className="w-10 h-10 rounded-full bg-sky-600 flex items-center justify-center">
                                <FiShield size={20} />
                            </div>
                            <div>
                                <p className="font-semibold">{user.name}</p>
                                <p className="text-xs text-slate-400">Administrator</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-5 py-8">
                {/* Statistics */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                    <StatCard
                        title="Total Users"
                        value={totalUsers}
                        icon={<FiUsers />}
                        color="bg-sky-100 text-sky-600"
                    />
                    <StatCard
                        title="Total Owners"
                        value={totalOwners}
                        icon={<FiUserCheck />}
                        color="bg-emerald-100 text-emerald-600"
                    />
                    <StatCard
                        title="Administrators"
                        value={totalAdmins}
                        icon={<FiShield />}
                        color="bg-violet-100 text-violet-600"
                    />
                    <StatCard
                        title="Blocked Users"
                        value={blockedUsers}
                        icon={<FiUserX />}
                        color="bg-red-100 text-red-600"
                    />
                </div>

                {/* User Management */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200">
                    <div className="p-5 sm:p-6 border-b border-slate-200">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                            <div>
                                <h2 className="text-xl font-bold text-slate-800">
                                    User Management
                                </h2>
                                <p className="text-sm text-slate-500 mt-1">
                                    View and manage all registered accounts.
                                </p>
                            </div>

                            <button
                                onClick={fetchUsers}
                                disabled={loadingUsers}
                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-white hover:bg-slate-700 disabled:opacity-50"
                            >
                                <FiRefreshCw className={loadingUsers ? "animate-spin" : ""} />
                                Refresh
                            </button>
                        </div>

                        {/* Search and Filter */}
                        <div className="flex flex-col sm:flex-row gap-3 mt-6">
                            <div className="relative flex-1">
                                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />

                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search by name or email..."
                                    className="w-full border border-slate-200 rounded-lg pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-sky-500"
                                />
                            </div>

                            <select
                                value={filterRole}
                                onChange={(e) => setFilterRole(e.target.value)}
                                className="border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-sky-500"
                            >
                                <option value="all">All Roles</option>
                                <option value="user">User</option>
                                <option value="owner">Owner</option>
                                <option value="admin">Admin</option>
                            </select>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 text-slate-500 text-sm">
                                <tr>
                                    <th className="px-6 py-4">User</th>
                                    <th className="px-6 py-4">Role</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Change Role</th>
                                    <th className="px-6 py-4">Action</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {loadingUsers ? (
                                    <tr>
                                        <td colSpan="5" className="text-center py-12">
                                            <span className="loading loading-spinner loading-md text-sky-600"></span>
                                        </td>
                                    </tr>
                                ) : filteredUsers.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="text-center py-12 text-slate-500">
                                            No users found.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredUsers.map((item) => (
                                        <tr key={item._id} className="hover:bg-slate-50">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3 min-w-52">
                                                    <img
                                                        src={item.photoURL || "https://ui-avatars.com/api/?name=User"}
                                                        alt={item.name || "User"}
                                                        className="w-10 h-10 rounded-full object-cover bg-slate-100"
                                                    />
                                                    <div>
                                                        <p className="font-semibold text-slate-800">
                                                            {item.name || "Unknown"}
                                                        </p>
                                                        <p className="text-sm text-slate-500">
                                                            {item.email}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-6 py-4">
                                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                                    item.role === "admin"
                                                        ? "bg-violet-100 text-violet-700"
                                                        : item.role === "owner"
                                                        ? "bg-emerald-100 text-emerald-700"
                                                        : "bg-sky-100 text-sky-700"
                                                }`}>
                                                    {item.role || "user"}
                                                </span>
                                            </td>

                                            <td className="px-6 py-4">
                                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                                    item.isBlocked
                                                        ? "bg-red-100 text-red-700"
                                                        : "bg-green-100 text-green-700"
                                                }`}>
                                                    {item.isBlocked ? "Blocked" : "Active"}
                                                </span>
                                            </td>

                                            <td className="px-6 py-4">
                                                <select
                                                    value={item.role || "user"}
                                                    disabled={
                                                        updatingId === item._id ||
                                                        item.email === user.email
                                                    }
                                                    onChange={(e) =>
                                                        handleRoleChange(item._id, e.target.value)
                                                    }
                                                    className="border border-slate-200 rounded-lg px-3 py-2 text-sm disabled:opacity-50"
                                                >
                                                    <option value="user">User</option>
                                                    <option value="owner">Owner</option>
                                                    <option value="admin">Admin</option>
                                                </select>
                                            </td>

                                            <td className="px-6 py-4">
                                                <button
                                                    onClick={() => handleBlockToggle(item)}
                                                    disabled={
                                                        updatingId === item._id ||
                                                        item.email === user.email
                                                    }
                                                    className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium disabled:opacity-40 ${
                                                        item.isBlocked
                                                            ? "bg-green-50 text-green-700 hover:bg-green-100"
                                                            : "bg-red-50 text-red-600 hover:bg-red-100"
                                                    }`}
                                                >
                                                    {item.isBlocked ? <FiUnlock /> : <FiLock />}
                                                    {item.isBlocked ? "Unblock" : "Block"}
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="px-6 py-4 border-t border-slate-100 text-sm text-slate-500">
                        Showing {filteredUsers.length} of {users.length} users
                    </div>
                </div>
            </div>
        </div>
    );
}

// Statistics Card
function StatCard({ title, value, icon, color }) {
    return (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm text-slate-500">{title}</p>
                    <h3 className="text-3xl font-bold text-slate-800 mt-2">
                        {value}
                    </h3>
                </div>

                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${color}`}>
                    {icon}
                </div>
            </div>
        </div>
    );
}
