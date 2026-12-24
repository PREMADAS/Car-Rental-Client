
"use client";

import { useContext, useEffect, useState } from "react";
import { AuthContext } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

export default function UserDashboard() {
    const { user, loading: authLoading } = useContext(AuthContext);
    const router = useRouter();

    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [retryCount, setRetryCount] = useState(0);

    useEffect(() => {
        if (authLoading) return;

        // Login check
        if (!user) {
            router.replace("/Login?redirect=/private/User-Dashboard");
            return;
        }

        // Role check
        if (user.role === "admin") {
            router.replace("/private/Admin-Dashboard");
            return;
        }

        if (user.role === "owner") {
            router.replace("/private/Owner-Dashboard");
            return;
        }

        if (user.role !== "user") {
            router.replace("/");
            return;
        }

        // Fetch user's bookings
        const fetchBookings = async () => {
            try {
                setLoading(true);
                setError(null);

                const res = await fetch(
                   `${process.env.NEXT_PUBLIC_API_URL}/bookings?email=${encodeURIComponent(user.email)}`,
                    {
                        credentials: "include",
                    }
                );

                if (!res.ok) {
                    throw new Error(`Server returned ${res.status}`);
                }

                const data = await res.json();

                setBookings(Array.isArray(data) ? data : []);
            } catch (err) {
                console.error("Booking fetch error:", err);
                setError(err.message || "Failed to load bookings");
            } finally {
                setLoading(false);
            }
        };

        fetchBookings();
    }, [user, authLoading, router, retryCount]);

    if (authLoading || loading || !user || user.role !== "user") {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <span className="loading loading-spinner loading-lg text-[#2F6FED]"></span>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
                <p className="text-red-500">{error}</p>

                <button
                    onClick={() => setRetryCount((c) => c + 1)}
                    className="rounded-lg bg-[#2F6FED] text-white px-5 py-2 text-sm font-semibold hover:brightness-105"
                >
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <section className="min-h-screen pt-30 pb-16 px-4 bg-[#F7F9FC]">
            <div className="max-w-6xl mx-auto">

                {/* Dashboard Header */}
                <div className="mb-8">
                    <p className="text-sm text-[#2F6FED] font-semibold">
                        USER DASHBOARD
                    </p>

                    <h1 className="text-3xl font-bold text-[#0F2A43] mt-2">
                        Welcome, {user.name || "User"}!
                    </h1>

                    <p className="text-[#5B7290] mt-2">
                        Manage and track your car bookings here.
                    </p>
                </div>

                {/* Booking Summary */}
                <div className="bg-white border border-[#D9E4F5] rounded-2xl p-6 mb-8 shadow-sm">
                    <p className="text-sm text-[#5B7290]">
                        Total Bookings
                    </p>

                    <h2 className="text-3xl font-bold text-[#0F2A43] mt-2">
                        {bookings.length}
                    </h2>
                </div>

                {/* My Bookings */}
                <div>
                    <h2 className="text-2xl font-bold text-[#0F2A43] mb-6">
                        My Bookings
                    </h2>

                    {bookings.length === 0 ? (
                        <div className="bg-white rounded-2xl p-10 text-center border border-[#D9E4F5]">
                            <h3 className="text-xl font-semibold text-[#0F2A43]">
                                No Bookings Yet
                            </h3>

                            <p className="text-[#5B7290] mt-2">
                                You havent booked any cars yet.
                            </p>

                            <button
                                onClick={() => router.push("/explore")}
                                className="mt-5 rounded-lg bg-[#2F6FED] text-white px-6 py-2 font-semibold"
                            >
                                Explore Cars
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {bookings.map((booking) => {
                                const bookingDate = booking.createdAt
                                    ? new Date(booking.createdAt).toLocaleDateString(
                                        "en-US",
                                        {
                                            year: "numeric",
                                            month: "short",
                                            day: "numeric",
                                        }
                                    )
                                    : "N/A";

                                return (
                                    <div
                                        key={booking._id}
                                        className="rounded-2xl border border-[#D9E4F5] bg-white p-4 shadow-md"
                                    >
                                        <img
                                            src={booking.carImage || "/default-car.png"}
                                            alt={booking.carBrand || "Car"}
                                            className="w-full h-40 object-cover rounded-xl"
                                            onError={(e) => {
                                                e.currentTarget.src = "/default-car.png";
                                            }}
                                        />

                                        <h3 className="mt-3 font-bold text-lg text-[#0F2A43]">
                                            {booking.carBrand || "Unknown Car"}
                                        </h3>

                                        <p className="text-[#2F6FED] font-semibold">
                                            Total: ${booking.pricePerDay ?? "N/A"}
                                        </p>

                                        <p className="text-sm text-[#5B7290] mt-1">
                                            Booked on: {bookingDate}
                                        </p>

                                        <p className="text-sm text-[#5B7290] mt-1">
                                            Driver: {booking.driverNeeded ? "Yes" : "No"}
                                        </p>

                                        {booking.specialNote && (
                                            <p className="text-sm text-[#5B7290] mt-1">
                                                Note: {booking.specialNote}
                                            </p>
                                        )}

                                        <span
                                            className={`inline-block mt-3 px-3 py-1 rounded-full text-xs font-semibold ${
                                                booking.status === "confirmed"
                                                    ? "bg-green-100 text-green-700"
                                                    : booking.status === "cancelled"
                                                    ? "bg-red-100 text-red-700"
                                                    : "bg-yellow-100 text-yellow-700"
                                            }`}
                                        >
                                            {booking.status || "pending"}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
