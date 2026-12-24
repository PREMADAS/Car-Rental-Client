"use client";

import Link from "next/link";

export default function PaymentSuccess() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100 p-5">
            <div className="bg-white p-10 rounded-2xl shadow-lg text-center max-w-md">
                <div className="text-5xl mb-4">✅</div>

                <h1 className="text-3xl font-bold text-green-600">
                    Payment Successful!
                </h1>

                <p className="text-gray-600 mt-3">
                    Thank you! Your payment has been completed successfully.
                </p>

                <Link
                    href="/private/User-Dashboard"
                    className="inline-block mt-6 bg-orange-500 text-white px-6 py-3 rounded-lg"
                >
                    Go to Dashboard
                </Link>
            </div>
        </div>
    );
}