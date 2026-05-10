"use client";

import { useEffect, useState, use } from "react";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { useRouter } from "next/navigation";
import { getTripById, updateTripStops } from "@/lib/tripService";
import { Plane, Calendar, MapPin, ArrowLeft, Loader2, Plus, ArrowUp, ArrowDown, Trash2, Map } from "lucide-react";
import Link from "next/link";

export default function ItineraryBuilderPage({ params }) {
    const unwrappedParams = use(params);
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [trip, setTrip] = useState(null);
    const [loading, setLoading] = useState(true);
    
    // Stops State
    const [stops, setStops] = useState([]);
    
    // Add Stop Modal State
    const [showAddStop, setShowAddStop] = useState(false);
    const [newStop, setNewStop] = useState({ city: "", startDate: "", endDate: "" });

    // Activity State (Placeholder for Phase 2b)
    const [addingActivityTo, setAddingActivityTo] = useState(null);
    const [newActivity, setNewActivity] = useState("");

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
            // Basic security check: ensure user owns the trip
            if (data.userId !== userId) {
                router.push("/dashboard");
                return;
            }
            setTrip(data);
            if (data.stops) {
                setStops(data.stops);
            }
        } catch (error) {
            console.error("Failed to fetch trip", error);
            alert("Trip not found.");
            router.push("/dashboard");
        } finally {
            setLoading(false);
        }
    };

    const handleSaveItinerary = async () => {
        try {
            await updateTripStops(unwrappedParams.id, stops);
            alert("Itinerary saved successfully!");
        } catch (error) {
            alert("Failed to save itinerary.");
        }
    };

    // --- Stop Management ---

    const handleAddStop = () => {
        if (!newStop.city || !newStop.startDate || !newStop.endDate) {
            alert("Please fill all fields");
            return;
        }
        
        const stopEntry = {
            id: Date.now().toString(),
            city: newStop.city,
            startDate: newStop.startDate,
            endDate: newStop.endDate,
            activities: []
        };

        setStops([...stops, stopEntry]);
        setNewStop({ city: "", startDate: "", endDate: "" });
        setShowAddStop(false);
    };

    const handleDeleteStop = (stopId) => {
        if(!confirm("Remove this stop?")) return;
        setStops(stops.filter(s => s.id !== stopId));
    };

    const moveStopUp = (index) => {
        if (index === 0) return;
        const newStops = [...stops];
        const temp = newStops[index];
        newStops[index] = newStops[index - 1];
        newStops[index - 1] = temp;
        setStops(newStops);
    };

    const moveStopDown = (index) => {
        if (index === stops.length - 1) return;
        const newStops = [...stops];
        const temp = newStops[index];
        newStops[index] = newStops[index + 1];
        newStops[index + 1] = temp;
        setStops(newStops);
    };

    // --- Activity Management (Basic Version) ---

    const handleAddActivity = (stopId) => {
        if (!newActivity) return;
        
        const updatedStops = stops.map(stop => {
            if (stop.id === stopId) {
                return {
                    ...stop,
                    activities: [...(stop.activities || []), newActivity]
                };
            }
            return stop;
        });

        setStops(updatedStops);
        setNewActivity("");
        setAddingActivityTo(null);
    };

    const handleRemoveActivity = (stopId, activityIndex) => {
        const updatedStops = stops.map(stop => {
            if (stop.id === stopId) {
                const newActivities = [...stop.activities];
                newActivities.splice(activityIndex, 1);
                return { ...stop, activities: newActivities };
            }
            return stop;
        });
        setStops(updatedStops);
    };


    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <Loader2 className="animate-spin text-blue-600" size={48} />
            </div>
        );
    }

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
                            Itinerary Builder
                        </h1>
                    </div>
                </div>

                <button
                    onClick={handleSaveItinerary}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-xl font-bold transition-all shadow-md hover:shadow-lg"
                >
                    Save Changes
                </button>
            </nav>

            {/* Header Area */}
            <div className="gradient-bg text-white px-6 py-12 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full mix-blend-overlay filter blur-3xl animate-blob"></div>
                
                <div className="max-w-4xl mx-auto relative z-10 flex flex-col md:flex-row justify-between md:items-end gap-6">
                    <div>
                        <h2 className="text-4xl font-extrabold mb-3 drop-shadow-md">{trip.name}</h2>
                        
                        <div className="flex flex-wrap items-center gap-6 font-medium text-blue-100">
                            <div className="flex items-center gap-2">
                                <MapPin size={20} className="text-blue-200" />
                                {trip.destination}
                            </div>
                            <div className="flex items-center gap-2">
                                <Calendar size={20} className="text-blue-200" />
                                {trip.startDate} to {trip.endDate}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content: Stops List */}
            <main className="flex-1 p-6 md:p-10 max-w-4xl mx-auto w-full -mt-8 relative z-10">
                
                <div className="flex justify-between items-center mb-8 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                    <div>
                        <h3 className="text-2xl font-bold text-slate-800">Your Stops</h3>
                        <p className="text-slate-500">Organize your journey day by day.</p>
                    </div>
                    
                    <button 
                        onClick={() => setShowAddStop(true)}
                        className="flex items-center gap-2 bg-blue-50 text-blue-700 hover:bg-blue-100 px-5 py-3 rounded-xl font-bold transition-colors"
                    >
                        <Plus size={20} />
                        Add Stop
                    </button>
                </div>

                {stops.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 border-dashed">
                        <Map className="mx-auto text-slate-300 mb-4" size={64} />
                        <h3 className="text-xl font-bold text-slate-700 mb-2">No stops added yet</h3>
                        <p className="text-slate-500">Start building your itinerary by adding your first city.</p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {stops.map((stop, index) => (
                            <div key={stop.id} className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden flex flex-col md:flex-row">
                                
                                {/* Stop Info */}
                                <div className="p-6 flex-1 border-b md:border-b-0 md:border-r border-slate-100 relative">
                                    
                                    {/* Stop Number Badge */}
                                    <div className="absolute top-6 right-6 w-8 h-8 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-bold">
                                        {index + 1}
                                    </div>

                                    <h4 className="text-2xl font-extrabold text-slate-800 mb-3 pr-10">{stop.city}</h4>
                                    
                                    <div className="flex items-center gap-2 text-slate-600 font-medium bg-slate-50 w-fit px-3 py-1.5 rounded-lg mb-6">
                                        <Calendar size={18} className="text-blue-500" />
                                        {stop.startDate} to {stop.endDate}
                                    </div>

                                    {/* Activities Section */}
                                    <div className="mt-4">
                                        <h5 className="font-bold text-slate-700 mb-3 flex items-center justify-between">
                                            Activities
                                            {addingActivityTo !== stop.id && (
                                                <button 
                                                    onClick={() => setAddingActivityTo(stop.id)}
                                                    className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
                                                >
                                                    <Plus size={16} /> Add
                                                </button>
                                            )}
                                        </h5>
                                        
                                        {stop.activities && stop.activities.length > 0 ? (
                                            <ul className="space-y-2 mb-4">
                                                {stop.activities.map((act, actIdx) => (
                                                    <li key={actIdx} className="flex justify-between items-center bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-100">
                                                        <span className="text-slate-700 font-medium">{act}</span>
                                                        <button 
                                                            onClick={() => handleRemoveActivity(stop.id, actIdx)}
                                                            className="text-slate-400 hover:text-red-500"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </li>
                                                ))}
                                            </ul>
                                        ) : (
                                            <p className="text-sm text-slate-400 italic mb-4">No activities planned yet.</p>
                                        )}

                                        {/* Add Activity Inline Form */}
                                        {addingActivityTo === stop.id && (
                                            <div className="flex gap-2">
                                                <input 
                                                    type="text" 
                                                    value={newActivity}
                                                    onChange={(e) => setNewActivity(e.target.value)}
                                                    placeholder="e.g. Visit Eiffel Tower" 
                                                    className="flex-1 bg-white border border-slate-300 rounded-lg px-3 py-2 outline-none focus:border-blue-500 text-sm"
                                                    autoFocus
                                                />
                                                <button 
                                                    onClick={() => handleAddActivity(stop.id)}
                                                    className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700"
                                                >
                                                    Save
                                                </button>
                                                <button 
                                                    onClick={() => setAddingActivityTo(null)}
                                                    className="bg-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-slate-300"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                </div>

                                {/* Reorder Controls */}
                                <div className="p-4 md:w-24 bg-slate-50 flex md:flex-col items-center justify-center gap-2">
                                    <button 
                                        onClick={() => moveStopUp(index)}
                                        disabled={index === 0}
                                        className="p-3 text-slate-400 hover:text-blue-600 hover:bg-white rounded-xl transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
                                        title="Move Up"
                                    >
                                        <ArrowUp size={24} />
                                    </button>
                                    
                                    <button 
                                        onClick={() => handleDeleteStop(stop.id)}
                                        className="p-3 text-slate-400 hover:text-red-500 hover:bg-white rounded-xl transition-colors"
                                        title="Delete Stop"
                                    >
                                        <Trash2 size={24} />
                                    </button>
                                    
                                    <button 
                                        onClick={() => moveStopDown(index)}
                                        disabled={index === stops.length - 1}
                                        className="p-3 text-slate-400 hover:text-blue-600 hover:bg-white rounded-xl transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
                                        title="Move Down"
                                    >
                                        <ArrowDown size={24} />
                                    </button>
                                </div>

                            </div>
                        ))}
                    </div>
                )}
            </main>

            {/* Add Stop Modal */}
            {showAddStop && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl">
                        <h3 className="text-2xl font-bold text-slate-800 mb-6">Add New Stop</h3>
                        
                        <div className="space-y-4">
                            <div>
                                <label className="block mb-2 font-semibold text-slate-700">City</label>
                                <input 
                                    type="text" 
                                    value={newStop.city}
                                    onChange={(e) => setNewStop({...newStop, city: e.target.value})}
                                    placeholder="e.g. Rome, Italy"
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-blue-500 transition-all font-medium"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block mb-2 font-semibold text-slate-700">Start Date</label>
                                    <input 
                                        type="date" 
                                        value={newStop.startDate}
                                        onChange={(e) => setNewStop({...newStop, startDate: e.target.value})}
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-blue-500 transition-all font-medium text-slate-600"
                                    />
                                </div>
                                <div>
                                    <label className="block mb-2 font-semibold text-slate-700">End Date</label>
                                    <input 
                                        type="date" 
                                        value={newStop.endDate}
                                        onChange={(e) => setNewStop({...newStop, endDate: e.target.value})}
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-blue-500 transition-all font-medium text-slate-600"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-4 mt-8">
                            <button 
                                onClick={() => setShowAddStop(false)}
                                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-xl font-bold transition-colors"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={handleAddStop}
                                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-bold transition-colors"
                            >
                                Add Stop
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
