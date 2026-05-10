"use client";

import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { Plane } from "lucide-react";

export default function LoginPage() {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            await signInWithEmailAndPassword(
                auth,
                email,
                password
            );

            alert("Login Successful!");
            router.push("/dashboard");
        } catch (error) {
            alert("Invalid Email or Password");
        }
    };

    return (
        <div className="min-h-screen flex">

            {/* Left Side */}
            <div className="hidden lg:flex w-1/2 gradient-bg items-center justify-center p-10 relative overflow-hidden">

                {/* Decorative Blobs */}
                <div className="absolute top-20 left-10 w-72 h-72 bg-white/20 rounded-full mix-blend-overlay filter blur-3xl animate-blob"></div>
                <div className="absolute bottom-20 right-10 w-72 h-72 bg-blue-300/30 rounded-full mix-blend-overlay filter blur-3xl animate-blob animation-delay-2000"></div>

                <div className="text-white max-w-lg relative z-10">

                    <div className="flex items-center gap-3 mb-6">
                        <Plane size={40} />
                        <h1 className="text-4xl font-extrabold tracking-tight">
                            Traveloop
                        </h1>
                    </div>

                    <h2 className="text-5xl font-extrabold leading-tight mb-5 drop-shadow-md">
                        Plan Your Dream Journey
                    </h2>

                    <p className="text-lg opacity-90 font-light drop-shadow-md">
                        Smart travel planning made simple.
                        Create itineraries, manage budgets,
                        and explore destinations.
                    </p>

                </div>
            </div>

            {/* Right Side */}
            <div className="w-full lg:w-1/2 flex items-center justify-center bg-slate-50 p-6 relative">

                <div className="absolute top-8 left-8 sm:hidden">
                    <Link href="/" className="text-slate-500 hover:text-blue-600 font-medium flex items-center gap-2 transition-colors">
                        Home
                    </Link>
                </div>

                <div className="bg-white p-10 rounded-3xl shadow-xl hover:shadow-2xl transition-shadow duration-300 w-full max-w-md border border-slate-100">

                    <h2 className="text-3xl font-extrabold text-slate-800 mb-2">
                        Welcome Back 👋
                    </h2>

                    <p className="text-slate-500 mb-8 font-medium">
                        Login to continue your journey
                    </p>

                    <form onSubmit={handleLogin} className="space-y-5">

                        <div>
                            <label className="block mb-2 font-semibold text-slate-700">
                                Email
                            </label>

                            <input
                                type="email"
                                placeholder="Enter email"
                                className="w-full border border-slate-200 bg-slate-50 rounded-xl px-4 py-3 outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 transition-all"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div>
                            <label className="block mb-2 font-semibold text-slate-700">
                                Password
                            </label>

                            <input
                                type="password"
                                placeholder="Enter password"
                                className="w-full border border-slate-200 bg-slate-50 rounded-xl px-4 py-3 outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 transition-all"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <div className="flex justify-between text-sm font-medium">

                            <label className="flex items-center gap-2 text-slate-600 cursor-pointer group">
                                <input type="checkbox" className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300 cursor-pointer" />
                                <span className="group-hover:text-blue-600 transition-colors">Remember me</span>
                            </label>

                            <Link
                                href="#"
                                className="text-blue-600 hover:text-blue-700 hover:underline transition-all"
                            >
                                Forgot Password?
                            </Link>
                        </div>

                        <button
                            type="submit"
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3.5 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
                        >
                            Login
                        </button>

                    </form>

                    <p className="text-center mt-8 text-slate-600 font-medium">
                        Don’t have an account?{" "}
                        <Link
                            href="/signup"
                            className="text-blue-600 hover:text-blue-800 font-bold transition-colors"
                        >
                            Signup
                        </Link>
                    </p>

                </div>
            </div>
        </div>
    );
}