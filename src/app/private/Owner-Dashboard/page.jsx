
"use client";

import { useContext, useEffect, useState } from "react";
import { AuthContext } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import {
    LayoutDashboard,
    CarFront,
    CalendarCheck,
    Clock,
    CheckCircle,
    XCircle,
    Plus,
    ArrowUpRight,
    MapPin,
    Users,
    DollarSign,
    Loader2,
} from "lucide-react";

export default function OwnerDashboard() {
    const { user, loading: authLoading } = useContext(AuthContext);
    const router = useRouter();

    const [cars, setCars] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (authLoading) return;

        if (!user) {
            router.push("/Login?redirect=/private/Owner-Dashboard");
            return;
        }

        if (user.role !== "owner") {
            router.push("/");
            return;
        }

        const fetchDashboardData = async () => {
            try {
                setLoading(true);

                const [carRes, bookingRes] = await Promise.all([
                    fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/my-added-cars?email=${encodeURIComponent(user.email)}`,
    {
        credentials: "include",
        cache: "no-store"
    }),

                    // Owner booking API will be added in backend.
                    fetch(`${process.env.NEXT_PUBLIC_API_URL}/owner/bookings`, {
                        credentials: "include",
                    }),
                ]);

                if (!carRes.ok) {
                    throw new Error("Failed to load cars");
                }

                const carData = await carRes.json();
                setCars(Array.isArray(carData) ? carData : []);

                if (bookingRes.ok) {
                    const bookingData = await bookingRes.json();
                    setBookings(Array.isArray(bookingData) ? bookingData : []);
                }
            } catch (error) {
                console.error("Dashboard error:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [user, authLoading, router]);

    if (authLoading || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="animate-spin text-blue-600" size={40} />
            </div>
        );
    }

    const pending = bookings.filter(
        (b) => b.status?.toLowerCase() === "pending"
    ).length;

    const confirmed = bookings.filter(
        (b) => b.status?.toLowerCase() === "confirmed"
    ).length;

    const cancelled = bookings.filter(
        (b) => b.status?.toLowerCase() === "cancelled"
    ).length;

    const stats = [
        {
            title: "Total Cars",
            value: cars.length,
            icon: CarFront,
            color: "bg-blue-100 text-blue-600",
        },
        {
            title: "Total Bookings",
            value: bookings.length,
            icon: CalendarCheck,
            color: "bg-purple-100 text-purple-600",
        },
        {
            title: "Pending Bookings",
            value: pending,
            icon: Clock,
            color: "bg-orange-100 text-orange-600",
        },
        {
            title: "Confirmed",
            value: confirmed,
            icon: CheckCircle,
            color: "bg-green-100 text-green-600",
        },
    ];

    return (
        <section className="min-h-screen bg-slate-50 pt-28 pb-12 px-4 md:px-8">
            <div className="max-w-7xl mx-auto">

                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                    <div>
                        <p className="text-sm font-semibold text-blue-600 mb-2">
                            OWNER CONTROL PANEL
                        </p>

                        <h1 className="text-3xl md:text-4xl font-bold text-slate-900">
                            Welcome back, {user?.name || "Owner"}!
                        </h1>

                        <p className="text-slate-500 mt-2">
                            Manage your vehicles and rental activities.
                        </p>
                    </div>

                    <button
                        onClick={() => router.push("/private/Add-car")}
                        className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl font-semibold transition"
                    >
                        <Plus size={19} />
                        Add New Car
                    </button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
                    {stats.map((stat) => {
                        const Icon = stat.icon;

                        return (
                            <div
                                key={stat.title}
                                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm"
                            >
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-slate-500">
                                            {stat.title}
                                        </p>

                                        <h2 className="text-3xl font-bold text-slate-900 mt-2">
                                            {stat.value}
                                        </h2>
                                    </div>

                                    <div className={`p-3 rounded-xl ${stat.color}`}>
                                        <Icon size={25} />
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Main Content */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                    {/* My Cars */}
                    <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm">
                        <div className="p-6 flex items-center justify-between border-b border-slate-100">
                            <div>
                                <h2 className="text-xl font-bold text-slate-900">
                                    My Vehicles
                                </h2>
                                <p className="text-sm text-slate-500 mt-1">
                                    Manage your listed cars
                                </p>
                            </div>

                            <button
                                onClick={() => router.push("/my-added-cars")}
                                className="text-blue-600 text-sm font-semibold flex items-center gap-1"
                            >
                                View All <ArrowUpRight size={16} />
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            {cars.length === 0 ? (
                                <div className="text-center py-10">
                                    <CarFront className="mx-auto text-slate-300 mb-3" size={45} />

                                    <p className="text-slate-500">
                                        You havent added any cars yet.
                                    </p>

                                    <button
                                        onClick={() => router.push("/private/Add-car")}
                                        className="mt-4 text-blue-600 font-semibold"
                                    >
                                        Add Your First Car
                                    </button>
                                </div>
                            ) : (
                                cars.slice(0, 5).map((car) => (
                                    <div
                                        key={car._id}
                                        className="flex flex-col sm:flex-row gap-4 border border-slate-100 rounded-xl p-3"
                                    >
                                        <img
                                            src={car.image || "/default-car.png"}
                                            alt={car.name}
                                            className="w-full sm:w-32 h-24 object-cover rounded-lg"
                                        />

                                        <div className="flex-1">
                                            <h3 className="font-bold text-slate-900">
                                                {car.name}
                                            </h3>

                                            <p className="text-sm text-slate-500 mt-1 flex items-center gap-1">
                                                <MapPin size={14} />
                                                {car.location}
                                            </p>

                                            <p className="text-sm text-slate-500 mt-1 flex items-center gap-1">
                                                <Users size={14} />
                                                {car.seatCapacity} Seats · {car.carType}
                                            </p>

                                            <p className="text-blue-600 font-bold mt-2">
                                                ${car.pricePerDay}/day
                                            </p>
                                        </div>

                                        <div className="flex sm:flex-col justify-between items-center sm:items-end gap-2">
                                            <span
                                                className={`text-xs font-semibold px-3 py-1 rounded-full ${
                                                    car.available === "Available"
                                                        ? "bg-green-100 text-green-700"
                                                        : "bg-red-100 text-red-700"
                                                }`}
                                            >
                                                {car.available}
                                            </span>

                                            <button
                                                onClick={() =>
                                                    router.push(`/private/Update/${car._id}`)
                                                }
                                                className="text-sm text-blue-600 font-semibold"
                                            >
                                                Edit Car
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Booking Summary */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
                        <div className="p-6 border-b border-slate-100">
                            <h2 className="text-xl font-bold text-slate-900">
                                Booking Summary
                            </h2>
                            <p className="text-sm text-slate-500 mt-1">
                                Recent rental activities
                            </p>
                        </div>

                        <div className="p-6 space-y-5">
                            <div className="flex items-center justify-between">
                                <span className="text-slate-500 text-sm">
                                    Pending
                                </span>
                                <span className="font-bold text-orange-600">
                                    {pending}
                                </span>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-slate-500 text-sm">
                                    Confirmed
                                </span>
                                <span className="font-bold text-green-600">
                                    {confirmed}
                                </span>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-slate-500 text-sm">
                                    Cancelled
                                </span>
                                <span className="font-bold text-red-600">
                                    {cancelled}
                                </span>
                            </div>

                            <div className="border-t border-slate-100 pt-5">
                                <button
                                    onClick={() =>
                                        router.push("/private/Owner-Dashboard/bookings")
                                    }
                                    className="w-full bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold py-3 rounded-xl transition"
                                >
                                    Manage All Bookings
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Recent Bookings */}
                <div className="mt-6 bg-white rounded-2xl border border-slate-200 shadow-sm">
                    <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                        <div>
                            <h2 className="text-xl font-bold text-slate-900">
                                Recent Bookings
                            </h2>
                            <p className="text-sm text-slate-500 mt-1">
                                Latest customer reservations
                            </p>
                        </div>
                    </div>

                    <div className="p-6">
                        {bookings.length === 0 ? (
                            <p className="text-center text-slate-500 py-8">
                                No bookings available yet.
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {bookings.slice(0, 5).map((booking) => (
                                    <div
                                        key={booking._id}
                                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3"
                                    >
                                        <div>
                                            <h3 className="font-semibold text-slate-900">
                                                {booking.carBrand}
                                            </h3>

                                            <p className="text-sm text-slate-500">
                                                {booking.userName || booking.userEmail}
                                            </p>
                                        </div>

                                        <div className="text-sm text-slate-500">
                                            {booking.startDate} – {booking.endDate}
                                        </div>

                                        <span className="text-sm font-semibold text-blue-600">
                                            ${booking.totalPrice ?? booking.pricePerDay}
                                        </span>

                                        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-yellow-100 text-yellow-700">
                                            {booking.status || "Pending"}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </section>
    );
}
