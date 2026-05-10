"use client";

import { useEffect, useState } from "react";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { getUserTrips } from "@/lib/tripService";

import { Plane, LogOut, User, MapPinned, Wallet, Plus, Calendar, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function Dashboard() {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [recentTrips, setRecentTrips] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            if (currentUser) {
                setUser(currentUser);
                try {
                    const trips = await getUserTrips(currentUser.uid);
                    setRecentTrips(trips.slice(0, 2)); // Get top 2 recent trips
                } catch (error) {
                    console.error("Failed to fetch trips:", error);
                } finally {
                    setLoading(false);
                }
            } else {
                router.push("/login");
            }
        });

        return () => unsubscribe();
    }, [router]);

    const handleLogout = async () => {
        try {
            await signOut(auth);
            router.push("/login");
        } catch (error) {
            console.log(error);
        }
    };

    if (!user || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">

            {/* Navbar */}
            <nav className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center sticky top-0 z-50 shadow-sm">
                <Link href="/" className="flex items-center gap-3">
                    <Plane className="text-blue-600" size={32} />
                    <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">
                        Traveloop <span className="text-blue-600 font-medium text-lg">Dashboard</span>
                    </h1>
                </Link>

                <div className="flex items-center gap-6">
                    <div className="hidden sm:flex items-center gap-3 bg-slate-100 px-4 py-2 rounded-full">
                        <User className="text-slate-500" size={20} />
                        <span className="font-medium text-slate-700 text-sm">
                            {user?.email}
                        </span>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 text-slate-500 hover:text-red-500 font-semibold transition-colors"
                    >
                        <LogOut size={20} />
                        Logout
                    </button>
                </div>
            </nav>

            {/* Content */}
            <main className="flex-1 p-6 md:p-10 max-w-7xl mx-auto w-full">
                
                {/* Welcome Banner */}
                <div className="gradient-bg rounded-3xl p-10 text-white mb-10 shadow-lg relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full mix-blend-overlay filter blur-3xl animate-blob"></div>
                    
                    <div className="relative z-10">
                        <h2 className="text-4xl font-extrabold mb-2 drop-shadow-md">
                            Welcome back, Traveler! 🌍
                        </h2>
                        <p className="text-lg text-blue-100 font-medium">
                            Ready to plan your next adventure?
                        </p>
                    </div>
                </div>

                {/* Dashboard Grid */}
                <div className="grid md:grid-cols-3 gap-8">
                    
                    {/* Quick Actions */}
                    <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                        <div className="bg-blue-50 w-14 h-14 rounded-2xl flex items-center justify-center mb-6">
                            <Plus size={28} className="text-blue-600" />
                        </div>
                        <h3 className="text-xl font-bold mb-2 text-slate-800">
                            Create New Trip
                        </h3>
                        <p className="text-slate-500 mb-6 text-sm">
                            Start planning a new itinerary from scratch.
                        </p>
                        <Link 
                            href="/create-trip"
                            className="block text-center w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold transition-colors shadow-sm"
                        >
                            Start Planning
                        </Link>
                    </div>

                    {/* Upcoming Trips */}
                    <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 hover:shadow-md transition-shadow flex flex-col">
                        <div className="bg-indigo-50 w-14 h-14 rounded-2xl flex items-center justify-center mb-6">
                            <MapPinned size={28} className="text-indigo-600" />
                        </div>
                        <h3 className="text-xl font-bold mb-4 text-slate-800">
                            Recent Trips
                        </h3>
                        
                        <div className="flex-1 flex flex-col gap-3 mb-6">
                            {recentTrips.length === 0 ? (
                                <p className="text-slate-500 text-sm">You have no upcoming trips.</p>
                            ) : (
                                recentTrips.map(trip => (
                                    <Link key={trip.id} href={`/trip/${trip.id}/view`} className="flex items-center gap-3 p-3 bg-slate-50 hover:bg-indigo-50 rounded-xl border border-slate-100 hover:border-indigo-100 transition-colors group">
                                        <div className="bg-white p-2 rounded-lg text-indigo-500 shadow-sm group-hover:bg-indigo-100 transition-colors"><Calendar size={16}/></div>
                                        <div>
                                            <p className="font-semibold text-slate-800 text-sm line-clamp-1 group-hover:text-indigo-700 transition-colors">{trip.name}</p>
                                            <p className="text-xs text-slate-500">{trip.startDate}</p>
                                        </div>
                                    </Link>
                                ))
                            )}
                        </div>

                        <Link 
                            href="/my-trips"
                            className="flex items-center justify-center gap-2 w-full border-2 border-indigo-100 text-indigo-600 hover:bg-indigo-50 py-3 rounded-xl font-semibold transition-colors mt-auto"
                        >
                            View All Trips
                            <ArrowRight size={18} />
                        </Link>
                    </div>

                    {/* Travel Budget */}
                    <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                        <div className="bg-emerald-50 w-14 h-14 rounded-2xl flex items-center justify-center mb-6">
                            <Wallet size={28} className="text-emerald-600" />
                        </div>
                        <h3 className="text-xl font-bold mb-2 text-slate-800">
                            Travel Budget
                        </h3>
                        <p className="text-slate-500 mb-6 text-sm">
                            Manage your expenses and travel funds.
                        </p>
                        <button className="w-full border-2 border-emerald-100 text-emerald-600 hover:bg-emerald-50 py-3 rounded-xl font-semibold transition-colors">
                            Open Wallet
                        </button>
                    </div>

                </div>

            </main>
        </div>
    );
}