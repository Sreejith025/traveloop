"use client";

import { useEffect, useState, use } from "react";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { useRouter } from "next/navigation";
import { getTripById } from "@/lib/tripService";
import { Plane, Calendar as CalendarIcon, MapPin, ArrowLeft, Loader2, List, CalendarDays, Clock, DollarSign, Edit, Luggage } from "lucide-react";
import Link from "next/link";

export default function ItineraryViewPage({ params }) {
    const unwrappedParams = use(params);
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [trip, setTrip] = useState(null);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState("timeline"); // "timeline" or "calendar"

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            if (currentUser) {
                setUser(currentUser);
                fetchTripData(currentUser.uid);
            } else {
                router.push("/login");
            }
        });
        return () => unsubscribe();
    }, [router]);

    const fetchTripData = async (userId) => {
        try {
            const data = await getTripById(unwrappedParams.id);
            if (data.userId !== userId) {
                router.push("/dashboard");
                return;
            }
            setTrip(data);
        } catch (error) {
            console.error("Failed to fetch trip", error);
            router.push("/dashboard");
        } finally {
            setLoading(false);
        }
    };

    if (loading || !trip) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <Loader2 className="animate-spin text-blue-600" size={48} />
            </div>
        );
    }

    const stops = trip.stops || [];

    // Calculate total cost
    const totalCost = stops.reduce((acc, stop) => {
        const stopCost = (stop.activities || []).reduce((stopAcc, act) => {
            if (typeof act === 'string') return stopAcc;
            return stopAcc + (parseFloat(act.cost) || 0);
        }, 0);
        return acc + stopCost;
    }, 0);

    // Date generation for Calendar View
    const generateDateRange = (start, end) => {
        if (!start || !end) return [];
        const dateArray = [];
        let currentDate = new Date(start);
        const endDate = new Date(end);
        
        while (currentDate <= endDate) {
            dateArray.push(new Date(currentDate));
            currentDate.setDate(currentDate.getDate() + 1);
        }
        return dateArray;
    };
    
    const tripDates = generateDateRange(trip.startDate, trip.endDate);

    // Map stops and activities to specific dates for the calendar
    const activitiesByDate = {};
    stops.forEach(stop => {
        const stopDates = generateDateRange(stop.startDate, stop.endDate);
        stopDates.forEach(date => {
            const dateStr = date.toISOString().split('T')[0];
            if (!activitiesByDate[dateStr]) activitiesByDate[dateStr] = { city: stop.city, acts: [] };
            
            // Assign activities to the first day of the stop for simplicity in this visual mock
            if (dateStr === stop.startDate && stop.activities) {
                activitiesByDate[dateStr].acts = stop.activities;
            }
        });
    });

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col pb-20">
            
            {/* Navbar */}
            <nav className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center sticky top-0 z-40 shadow-sm">
                <div className="flex items-center gap-4">
                    <Link href="/my-trips" className="text-slate-500 hover:text-blue-600 transition-colors p-2 rounded-full hover:bg-blue-50">
                        <ArrowLeft size={24} />
                    </Link>
                    <div className="flex items-center gap-3">
                        <Plane className="text-blue-600" size={32} />
                        <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">
                            Itinerary View
                        </h1>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <Link
                        href={`/trip/${trip.id}/packing`}
                        className="flex items-center gap-2 bg-indigo-100 hover:bg-indigo-200 text-indigo-700 px-5 py-2.5 rounded-xl font-bold transition-all"
                    >
                        <Luggage size={18} />
                        Packing
                    </Link>
                    <Link
                        href={`/trip/${trip.id}/budget`}
                        className="flex items-center gap-2 bg-emerald-100 hover:bg-emerald-200 text-emerald-700 px-5 py-2.5 rounded-xl font-bold transition-all"
                    >
                        <DollarSign size={18} />
                        Budget
                    </Link>
                    <Link
                        href={`/trip/${trip.id}`}
                        className="flex items-center gap-2 bg-blue-100 hover:bg-blue-200 text-blue-700 px-6 py-2.5 rounded-xl font-bold transition-all"
                    >
                        <Edit size={18} />
                        Edit Plan
                    </Link>
                </div>
            </nav>

            {/* Header Area */}
            <div className="gradient-bg text-white px-6 py-12 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full mix-blend-overlay filter blur-3xl animate-blob"></div>
                
                <div className="max-w-5xl mx-auto relative z-10 flex flex-col md:flex-row justify-between md:items-end gap-6">
                    <div>
                        <h2 className="text-5xl font-extrabold mb-4 drop-shadow-md">{trip.name}</h2>
                        
                        <div className="flex flex-wrap items-center gap-6 font-medium text-blue-100">
                            <div className="flex items-center gap-2">
                                <MapPin size={20} className="text-blue-200" />
                                {trip.destination}
                            </div>
                            <div className="flex items-center gap-2">
                                <CalendarIcon size={20} className="text-blue-200" />
                                {trip.startDate} to {trip.endDate}
                            </div>
                        </div>
                    </div>

                    <div className="bg-white/20 backdrop-blur-md rounded-2xl p-4 border border-white/20 text-center">
                        <p className="text-blue-100 font-medium text-sm mb-1 uppercase tracking-wider">Estimated Total</p>
                        <p className="text-4xl font-extrabold">${totalCost.toFixed(2)}</p>
                    </div>
                </div>
            </div>

            {/* View Mode Toggle */}
            <div className="max-w-5xl mx-auto w-full px-6 -mt-6 relative z-20">
                <div className="bg-white p-2 rounded-2xl shadow-lg border border-slate-100 flex inline-flex w-full md:w-auto">
                    <button 
                        onClick={() => setViewMode("timeline")}
                        className={`flex-1 md:w-40 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all ${viewMode === "timeline" ? "bg-blue-600 text-white shadow-md" : "text-slate-500 hover:bg-slate-50"}`}
                    >
                        <List size={20} />
                        Timeline
                    </button>
                    <button 
                        onClick={() => setViewMode("calendar")}
                        className={`flex-1 md:w-40 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all ${viewMode === "calendar" ? "bg-blue-600 text-white shadow-md" : "text-slate-500 hover:bg-slate-50"}`}
                    >
                        <CalendarDays size={20} />
                        Calendar
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <main className="flex-1 p-6 md:p-10 max-w-5xl mx-auto w-full">
                
                {viewMode === "timeline" ? (
                    /* --- TIMELINE VIEW --- */
                    <div className="space-y-12 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-1 before:bg-gradient-to-b before:from-transparent before:via-blue-200 before:to-transparent">
                        
                        {stops.length === 0 ? (
                            <p className="text-center text-slate-500 italic py-10 relative z-10 bg-slate-50">No stops planned yet.</p>
                        ) : (
                            stops.map((stop, index) => (
                                <div key={stop.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                                    
                                    {/* Timeline Node */}
                                    <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-slate-50 bg-blue-600 text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                                        <MapPin size={16} />
                                    </div>
                                    
                                    {/* Content Card */}
                                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-white p-6 rounded-3xl shadow-md border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                                        <div className="flex justify-between items-start mb-4">
                                            <div>
                                                <h3 className="text-2xl font-extrabold text-slate-800">{stop.city}</h3>
                                                <p className="text-blue-600 font-semibold">{stop.startDate} to {stop.endDate}</p>
                                            </div>
                                        </div>

                                        <div className="space-y-3 mt-6">
                                            {stop.activities && stop.activities.length > 0 ? (
                                                stop.activities.map((act, actIdx) => {
                                                    const isString = typeof act === 'string';
                                                    const actName = isString ? act : act.name;
                                                    const actTime = isString ? '' : act.time;
                                                    const actCost = isString ? '' : act.cost;

                                                    return (
                                                        <div key={actIdx} className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                                            <div className="font-semibold text-slate-700">{actName}</div>
                                                            <div className="flex items-center gap-4 text-sm font-bold text-slate-500 shrink-0">
                                                                {actTime && (
                                                                    <div className="flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                                                                        <Clock size={14} className="text-blue-500"/> {actTime}
                                                                    </div>
                                                                )}
                                                                {actCost && (
                                                                    <div className="flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-lg border border-slate-200 text-emerald-600">
                                                                        <DollarSign size={14} /> {actCost}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    )
                                                })
                                            ) : (
                                                <p className="text-sm text-slate-400 italic">No activities planned.</p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                ) : (
                    /* --- CALENDAR VIEW --- */
                    <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                        {tripDates.length === 0 ? (
                            <p className="text-center text-slate-500 py-10">Invalid trip dates.</p>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {tripDates.map((date, idx) => {
                                    const dateStr = date.toISOString().split('T')[0];
                                    const dayData = activitiesByDate[dateStr];
                                    
                                    return (
                                        <div key={idx} className="border border-slate-200 rounded-2xl overflow-hidden flex flex-col h-full hover:shadow-md transition-shadow">
                                            <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex justify-between items-center">
                                                <span className="font-bold text-slate-700">{date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                                                <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">Day {idx + 1}</span>
                                            </div>
                                            
                                            <div className="p-4 flex-1 bg-white">
                                                {dayData ? (
                                                    <>
                                                        <div className="inline-block bg-blue-100 text-blue-800 text-xs font-bold px-2.5 py-1 rounded-full mb-3">
                                                            {dayData.city}
                                                        </div>
                                                        
                                                        {dayData.acts && dayData.acts.length > 0 ? (
                                                            <div className="space-y-2 mt-2">
                                                                {dayData.acts.map((act, actIdx) => {
                                                                    const isString = typeof act === 'string';
                                                                    const actName = isString ? act : act.name;
                                                                    const actTime = isString ? '' : act.time;
                                                                    return (
                                                                        <div key={actIdx} className="text-sm text-slate-700 font-medium flex items-start gap-2">
                                                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0"></span>
                                                                            <div>
                                                                                <span>{actName}</span>
                                                                                {actTime && <span className="block text-xs text-slate-400 mt-0.5">{actTime}</span>}
                                                                            </div>
                                                                        </div>
                                                                    )
                                                                })}
                                                            </div>
                                                        ) : (
                                                            <p className="text-xs text-slate-400 italic">Free day</p>
                                                        )}
                                                    </>
                                                ) : (
                                                    <p className="text-xs text-slate-400 italic h-full flex items-center justify-center">In transit / Free day</p>
                                                )}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
}
