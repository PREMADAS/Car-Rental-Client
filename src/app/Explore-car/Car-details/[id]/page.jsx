"use client";

import React, { useEffect, useState, useContext } from "react";
import { useParams, useRouter, usePathname } from "next/navigation";
import { Users, Fuel, Gauge, Settings2, MapPin, X, Calendar } from "lucide-react";
import { AuthContext } from "@/context/AuthContext";
import { toast } from "react-toastify";

export default function CarDetailsPage() {
    const { id } = useParams();
    const [car, setCar] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { user } = useContext(AuthContext);
    const router = useRouter();
    const pathname = usePathname();

    // Booking modal state
    const [showModal, setShowModal] = useState(false);
    const [driverNeeded, setDriverNeeded] = useState(false);
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [specialNote, setSpecialNote] = useState("");
    const [submitting, setSubmitting] = useState(false);

    // Calculate total rental days and price
    const calculateTotalPrice = () => {
        if (!startDate || !endDate) return { days: 0, total: 0 };
        const start = new Date(startDate);
        const end = new Date(endDate);
        const diffTime = end.getTime() - start.getTime();
        const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (days <= 0) return { days: 0, total: 0 };
        return { days, total: days * (car?.pricePerDay || 0) };
    };

    const { days, total } = calculateTotalPrice();

    const handleBookNowClick = () => {
        if (!user) {
            router.push(`/Login?redirect=${pathname}`);
            return;
        }
        setShowModal(true);
    };

    const handleConfirmBooking = async () => {
        if (!startDate || !endDate) {
            toast.error("Please select both Pick-up and Return dates");
            return;
        }
        if (days <= 0) {
            toast.error("Return date must be after Pick-up date");
            return;
        }

        setSubmitting(true);

        const bookingData = {
            carId: car?._id || id,
            carBrand: car?.brand || car?.name || `${car?.brand || ''} ${car?.model || ''}`.trim(),
            carImage: car?.imageUrl || car?.image,
            pricePerDay: car?.pricePerDay,
            totalDays: days,
            totalPrice: total,
            startDate,
            endDate,
            userEmail: user?.email,
            userName: user?.name || user?.displayName,
            userPhoto: user?.photoURL || user?.image,
            driverNeeded,
            specialNote,
            status: "Pending"
        };

        try {
            const res = await fetch(`http://localhost:5000/bookings`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(bookingData),
            });
            const data = await res.json();

            if (data.insertedId || data.acknowledged) {
                toast.success("Booking successful!");
                setShowModal(false);
                setDriverNeeded(false);
                setStartDate("");
                setEndDate("");
                setSpecialNote("");
                router.push("/private/My-bookings");
            } else {
                toast.error(data.message || "Booking failed. Try again.");
            }
        } catch (err) {
            console.error(err);
            toast.error("Something went wrong");
        } finally {
            setSubmitting(false);
        }
    };

    useEffect(() => {
        if (!id) return;

        setLoading(true);
        setError(null);

        fetch(`http://localhost:5000/explore/${id}`)
            .then(async (res) => {
                if (!res.ok) {
                    throw new Error(`Server returned ${res.status}`);
                }
                return res.json();
            })
            .then((data) => {
                setCar(data);
            })
            .catch((err) => {
                console.error(err);
                setError(err.message || "Failed to load car details");
            })
            .finally(() => setLoading(false));
    }, [id]);

    const fontStyles = (
        <style jsx global>{`
            @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@400;500;600&display=swap');

            .cd-display { font-family: 'Space Grotesk', sans-serif; }
            .cd-mono { font-family: 'IBM Plex Mono', monospace; }
            .cd-body { font-family: 'Inter', sans-serif; }

            .cd-bg {
                background-color: #F1F5FB;
                background-image:
                    linear-gradient(rgba(47,111,237,0.05) 1px, transparent 1px),
                    linear-gradient(90deg, rgba(47,111,237,0.05) 1px, transparent 1px);
                background-size: 34px 34px;
            }
            .cd-corner {
                position: absolute;
                width: 22px;
                height: 22px;
                border-color: #2F6FED;
            }
        `}</style>
    );

    if (loading) {
        return (
            <>
                {fontStyles}
                <div className="cd-body cd-bg flex flex-col justify-center items-center h-screen gap-4">
                    <span className="loading loading-spinner loading-lg text-[#2F6FED]"></span>
                    <p className="cd-mono text-xs tracking-[0.3em] uppercase text-[#5B7290]">
                        Loading vehicle record
                    </p>
                </div>
            </>
        );
    }

    if (error || !car) {
        return (
            <>
                {fontStyles}
                <div className="cd-body cd-bg flex flex-col justify-center items-center h-screen gap-3 px-4 text-center">
                    <p className="cd-mono text-xs tracking-[0.3em] uppercase text-[#E0522F]">
                        Record unavailable
                    </p>
                    <p className="text-[#0F2A43] font-semibold text-lg">
                        {error || "Car not found"}
                    </p>
                    <p className="text-[#5B7290] text-sm">
                        Check that your backend is running properly.
                    </p>
                </div>
            </>
        );
    }

    const carBrand = car.brand || car.name || `${car.brand || ''} ${car.model || ''}`.trim();
    const carImage = car.imageUrl || car.image;

    const specRows = [
        { label: "Location", value: car.location, Icon: MapPin },
        { label: "Seats", value: car.seats, Icon: Users },
        { label: "Fuel type", value: car.fuelType, Icon: Fuel },
        { label: "Transmission", value: car.transmission, Icon: Settings2 },
        { label: "Mileage", value: car.mileage, Icon: Gauge },
    ];

    return (
        <>
            {fontStyles}
            <div className="cd-body cd-bg min-h-screen pt-28 pb-16 px-4">
                <div className="max-w-6xl mx-auto">

                    {/* Header row */}
                    <div className="flex flex-wrap items-end justify-between gap-4 mb-6 px-1">
                        <div>
                            <p className="cd-mono text-[11px] tracking-[0.35em] uppercase text-[#2F6FED] mb-2">
                                Vehicle Record · {car.year}
                            </p>
                            <h1 className="cd-display text-5xl md:text-6xl font-bold text-[#0F2A43] leading-none">
                                {carBrand}
                            </h1>
                        </div>

                        <div className="relative">
                            <div className="absolute -inset-2 rounded-2xl bg-gradient-to-r from-[#2F6FED]/25 to-[#4FD1E8]/25 blur-lg"></div>
                            <div className="relative bg-white border border-[#D9E4F5] rounded-2xl px-6 py-3 text-right shadow-sm">
                                <p className="cd-mono text-[10px] tracking-[0.3em] uppercase text-[#5B7290]">
                                    Rate
                                </p>
                                <p className="cd-display text-3xl font-bold text-[#2F6FED] leading-tight">
                                    ${car.pricePerDay}
                                    <span className="cd-mono text-sm text-[#5B7290] font-normal">/day</span>
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Main Panel */}
                    <div className="bg-white/80 backdrop-blur border border-[#D9E4F5] rounded-2xl shadow-[0_8px_30px_rgba(15,42,67,0.06)] overflow-hidden">
                        <div className="grid lg:grid-cols-5 gap-0">

                            {/* Left Image */}
                            <div className="lg:col-span-3 relative p-5">
                                <div className="relative rounded-xl overflow-hidden bg-gray-100">
                                    <img
                                        src={carImage}
                                        alt={carBrand}
                                        className="w-full h-[300px] lg:h-[420px] object-cover"
                                    />
                                    <div className="absolute top-3 left-3 cd-mono text-[10px] tracking-[0.3em] uppercase bg-white/85 backdrop-blur px-3 py-1.5 rounded-full text-[#0F2A43] border border-[#D9E4F5]">
                                        {car.year} Model
                                    </div>
                                </div>

                                <div className="cd-corner top-2 left-2 border-t-2 border-l-2 rounded-tl-md"></div>
                                <div className="cd-corner top-2 right-2 border-t-2 border-r-2 rounded-tr-md"></div>
                                <div className="cd-corner bottom-2 left-2 border-b-2 border-l-2 rounded-bl-md"></div>
                                <div className="cd-corner bottom-2 right-2 border-b-2 border-r-2 rounded-br-md"></div>
                            </div>

                            {/* Right Spec Tiles */}
                            <div className="lg:col-span-2 border-t lg:border-t-0 lg:border-l border-[#E5ECF7] flex flex-col">
                                <div className="px-6 pt-6 pb-3">
                                    <p className="cd-mono text-[10px] tracking-[0.3em] uppercase text-[#5B7290]">
                                        Specification
                                    </p>
                                </div>

                                <div className="grid grid-cols-2 gap-3 px-6 flex-1">
                                    {specRows.map(({ label, value, Icon }) => (
                                        <div
                                            key={label}
                                            className="bg-[#F6F9FE] border border-[#E5ECF7] rounded-xl p-4"
                                        >
                                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#2F6FED] to-[#4FD1E8] flex items-center justify-center mb-3">
                                                <Icon size={15} className="text-white" strokeWidth={2.2} />
                                            </div>
                                            <p className="cd-mono text-[10px] tracking-[0.2em] uppercase text-[#5B7290] mb-1">
                                                {label}
                                            </p>
                                            <p className="cd-display text-lg font-semibold text-[#0F2A43]">
                                                {value || "N/A"}
                                            </p>
                                        </div>
                                    ))}

                                    <div className="bg-[#F6F9FE] border border-[#E5ECF7] rounded-xl p-4">
                                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#F5A623] to-[#F7C948] flex items-center justify-center mb-3">
                                            <span className="text-white text-sm leading-none">★</span>
                                        </div>
                                        <p className="cd-mono text-[10px] tracking-[0.2em] uppercase text-[#5B7290] mb-1">
                                            Rating
                                        </p>
                                        <p className="cd-display text-lg font-semibold text-[#0F2A43]">
                                            {car.rating || 5} / 5
                                        </p>
                                    </div>
                                </div>

                                <div className="px-6 pt-5 pb-6">
                                    <button
                                        onClick={handleBookNowClick}
                                        className="btn w-full py-4 rounded-xl bg-gradient-to-r from-[#2F6FED] to-[#4FD1E8] text-white cd-display text-xl font-bold tracking-wide hover:brightness-105 transition duration-200 border-none shadow-[0_10px_25px_rgba(47,111,237,0.35)]"
                                    >
                                        Book Now
                                    </button>
                                </div>
                            </div>

                        </div>
                    </div>

                    {/* Description */}
                    <div className="mt-6 bg-white/80 backdrop-blur border border-[#D9E4F5] rounded-2xl px-6 py-6 shadow-[0_8px_30px_rgba(15,42,67,0.06)]">
                        <p className="cd-mono text-[10px] tracking-[0.3em] uppercase text-[#5B7290] mb-3">
                            Description
                        </p>
                        <p className="text-[#3C4E64] leading-8 cd-body">
                            {car.description || "No description provided."}
                        </p>
                    </div>

                </div>
            </div>

            {/* Booking Modal */}
            {showModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm">
                    <div className="cd-body relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
                        <button
                            onClick={() => setShowModal(false)}
                            className="absolute right-4 top-4 text-[#5B7290] hover:text-[#0F2A43]"
                        >
                            <X size={20} />
                        </button>

                        <p className="cd-mono text-[10px] tracking-[0.3em] uppercase text-[#2F6FED] mb-1">
                            Confirm Booking
                        </p>
                        <h2 className="cd-display text-2xl font-bold text-[#0F2A43] mb-5">
                            {carBrand}
                        </h2>

                        {/* Pick-up and Return Dates */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-[#0F2A43] mb-1">
                                    Pick-up Date
                                </label>
                                <input
                                    type="date"
                                    value={startDate}
                                    min={new Date().toISOString().split("T")[0]}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="w-full rounded-lg border border-[#D9E4F5] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2F6FED]"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-[#0F2A43] mb-1">
                                    Return Date
                                </label>
                                <input
                                    type="date"
                                    value={endDate}
                                    min={startDate || new Date().toISOString().split("T")[0]}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="w-full rounded-lg border border-[#D9E4F5] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2F6FED]"
                                    required
                                />
                            </div>
                        </div>

                        {/* Dynamic Total Price Display */}
                        {days > 0 && (
                            <div className="mb-4 p-3 rounded-lg bg-[#F6F9FE] border border-[#D9E4F5] flex justify-between items-center text-sm">
                                <span className="text-[#5B7290]">Total Duration ({days} days):</span>
                                <span className="font-bold text-[#2F6FED] text-base">${total}</span>
                            </div>
                        )}

                        {/* Driver Needed */}
                        <div className="mb-4">
                            <label className="block text-xs font-semibold uppercase tracking-wider text-[#0F2A43] mb-2">
                                Driver Needed?
                            </label>
                            <div className="flex items-center gap-6">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="driverNeeded"
                                        checked={driverNeeded === true}
                                        onChange={() => setDriverNeeded(true)}
                                        className="radio radio-primary radio-sm"
                                    />
                                    <span className="text-sm text-[#5B7290]">Yes</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="driverNeeded"
                                        checked={driverNeeded === false}
                                        onChange={() => setDriverNeeded(false)}
                                        className="radio radio-primary radio-sm"
                                    />
                                    <span className="text-sm text-[#5B7290]">No</span>
                                </label>
                            </div>
                        </div>

                        {/* Special Note */}
                        <div className="mb-6">
                            <label className="block text-xs font-semibold uppercase tracking-wider text-[#0F2A43] mb-1">
                                Special Note
                            </label>
                            <textarea
                                value={specialNote}
                                onChange={(e) => setSpecialNote(e.target.value)}
                                placeholder="Any special request..."
                                rows={3}
                                className="w-full rounded-lg border border-[#D9E4F5] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2F6FED]"
                            />
                        </div>

                        <button
                            onClick={handleConfirmBooking}
                            disabled={submitting}
                            className="btn w-full py-3 rounded-xl bg-gradient-to-r from-[#2F6FED] to-[#4FD1E8] text-white cd-display text-lg font-bold tracking-wide hover:brightness-105 transition duration-200 border-none disabled:opacity-60"
                        >
                            {submitting ? "Booking..." : "Confirm Booking"}
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}