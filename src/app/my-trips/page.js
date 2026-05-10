"use client";

import { useEffect, useState } from "react";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { useRouter } from "next/navigation";
import { getUserTrips, deleteTrip } from "@/lib/tripService";
import { Plane, Calendar, MapPin, Trash2, Edit, ExternalLink, ArrowLeft, Loader2, Plus } from "lucide-react";
import Link from "next/link";

export default function MyTripsPage() {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [trips, setTrips] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            if (currentUser) {
                setUser(currentUser);
                fetchTrips(currentUser.uid);
            } else {
                router.push("/login");
            }
        });
        return () => unsubscribe();
    }, [router]);

    const fetchTrips = async (userId) => {
        try {
            const data = await getUserTrips(userId);
            setTrips(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (tripId) => {
        if (!confirm("Are you sure you want to delete this trip?")) return;
        try {
            await deleteTrip(tripId);
            setTrips(trips.filter(t => t.id !== tripId));
        } catch (error) {
            alert("Failed to delete trip.");
        }
    };

    if (!user || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <Loader2 className="animate-spin text-blue-600" size={48} />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            
            {/* Navbar */}
            <nav className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center sticky top-0 z-50 shadow-sm">
                <div className="flex items-center gap-4">
                    <Link href="/dashboard" className="text-slate-500 hover:text-blue-600 transition-colors p-2 rounded-full hover:bg-blue-50">
                        <ArrowLeft size={24} />
                    </Link>
                    <div className="flex items-center gap-3">
                        <Plane className="text-blue-600" size={32} />
                        <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">
                            Traveloop
                        </h1>
                    </div>
                </div>

                <Link
                    href="/create-trip"
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-bold transition-all shadow-md hover:shadow-lg"
                >
                    <Plus size={20} />
                    New Trip
                </Link>
            </nav>

            <main className="flex-1 p-6 md:p-10 max-w-7xl mx-auto w-full">
                
                <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <h2 className="text-4xl font-extrabold text-slate-800 mb-2">My Trips 🎒</h2>
                        <p className="text-slate-500 text-lg">Manage your upcoming and past itineraries.</p>
                    </div>
                </div>

                {trips.length === 0 ? (
                    <div className="bg-white rounded-3xl p-12 text-center shadow-sm border border-slate-100 flex flex-col items-center">
                        <div className="bg-blue-50 w-24 h-24 rounded-full flex items-center justify-center mb-6">
                            <Plane className="text-blue-300" size={48} />
                        </div>
                        <h3 className="text-2xl font-bold text-slate-800 mb-3">No trips found</h3>
                        <p className="text-slate-500 mb-8 max-w-md">You haven't planned any trips yet. Start your first adventure today!</p>
                        <Link
                            href="/create-trip"
                            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl font-bold shadow-lg transition-all"
                        >
                            Create First Trip
                        </Link>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {trips.map((trip) => (
                            <div key={trip.id} className="bg-white rounded-3xl overflow-hidden shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-slate-100 flex flex-col group">
                                
                                {/* Cover Image area */}
                                <div className="h-48 bg-slate-200 relative overflow-hidden">
                                    {trip.coverImage ? (
                                        <img src={trip.coverImage} alt={trip.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                                    ) : (
                                        <div className="gradient-bg w-full h-full flex items-center justify-center">
                                            <Plane className="text-white/50" size={48} />
                                        </div>
                                    )}
                                </div>

                                <div className="p-6 flex-1 flex flex-col">
                                    <h3 className="text-xl font-bold text-slate-800 mb-2 line-clamp-1">{trip.name}</h3>
                                    
                                    <div className="flex items-center gap-2 text-slate-500 mb-2 text-sm font-medium">
                                        <MapPin size={16} className="text-blue-500" />
                                        <span className="line-clamp-1">{trip.destination}</span>
                                    </div>
                                    
                                    <div className="flex items-center gap-2 text-slate-500 mb-6 text-sm font-medium">
                                        <Calendar size={16} className="text-emerald-500" />
                                        <span>{trip.startDate} to {trip.endDate}</span>
                                    </div>

                                    <div className="mt-auto flex gap-3 pt-4 border-t border-slate-100">
                                        <Link 
                                            href={`/trip/${trip.id}/view`} 
                                            className="flex-1 flex items-center justify-center gap-2 bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 py-2.5 rounded-xl font-semibold transition-colors"
                                        >
                                            <ExternalLink size={18} />
                                            View
                                        </Link>
                                        
                                        <Link 
                                            href={`/trip/${trip.id}`}
                                            className="p-2.5 flex items-center justify-center text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors"
                                            title="Edit Itinerary"
                                        >
                                            <Edit size={20} />
                                        </Link>
                                        
                                        <button onClick={() => handleDelete(trip.id)} className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors">
                                            <Trash2 size={20} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

            </main>
        </div>
    );
}
