
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function PaymentSuccess() {
    const [status, setStatus] = useState("verifying");

    useEffect(() => {
        const verifyPayment = async () => {
            try {
                const sessionId = new URLSearchParams(
                    window.location.search
                ).get("session_id");

                if (!sessionId) {
                    setStatus("failed");
                    return;
                }

                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/verify-payment`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        credentials: "include",
                        body: JSON.stringify({ sessionId })
                    }
                );

                const data = await res.json();

                if (!res.ok || !data.success) {
                    setStatus("failed");
                    return;
                }

                setStatus("success");

            } catch (error) {
                console.error(error);
                setStatus("failed");
            }
        };

        verifyPayment();
    }, []);

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100 p-5">
            <div className="bg-white p-10 rounded-2xl shadow-lg text-center max-w-md w-full">

                {status === "verifying" && (
                    <>
                        <div className="text-5xl mb-4">⏳</div>
                        <h1 className="text-2xl font-bold">
                            Verifying Payment...
                        </h1>
                        <p className="text-gray-600 mt-3">
                            Please wait while we confirm your payment.
                        </p>
                    </>
                )}

                {status === "success" && (
                    <>
                        <div className="text-5xl mb-4">✅</div>
                        <h1 className="text-3xl font-bold text-green-600">
                            Payment Successful!
                        </h1>
                        <p className="text-gray-600 mt-3">
                            Your booking has been confirmed successfully.
                        </p>

                        <Link
                            href="/private/User-Dashboard"
                            className="inline-block mt-6 bg-orange-500 text-white px-6 py-3 rounded-lg"
                        >
                            Go to Dashboard
                        </Link>
                    </>
                )}

                {status === "failed" && (
                    <>
                        <div className="text-5xl mb-4">❌</div>
                        <h1 className="text-2xl font-bold text-red-600">
                            Payment Verification Failed
                        </h1>
                        <p className="text-gray-600 mt-3">
                            We could not verify your payment. Please check your booking before trying again.
                        </p>

                        <Link
                            href="/private/User-Dashboard"
                            className="inline-block mt-6 bg-slate-800 text-white px-6 py-3 rounded-lg"
                        >
                            Go to Dashboard
                        </Link>
                    </>
                )}

            </div>
        </div>
    );
}
