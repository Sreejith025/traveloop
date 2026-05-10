"use client";

import { useEffect, useState, use } from "react";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { useRouter } from "next/navigation";
import { getTripById, updateTripStops } from "@/lib/tripService";
import { Plane, Calendar, MapPin, ArrowLeft, Loader2, Plus, ArrowUp, ArrowDown, Trash2, Map, Search, Globe, ChevronRight, Compass, DollarSign, Clock, X, Luggage } from "lucide-react";
import Link from "next/link";
import { citiesData } from "@/data/cities";
import { activitiesData } from "@/data/activities";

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
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedRegion, setSelectedRegion] = useState("All");
    const [selectedCity, setSelectedCity] = useState(null);
    const [newStopDates, setNewStopDates] = useState({ startDate: "", endDate: "" });

    // Activity State
    const [addingActivityTo, setAddingActivityTo] = useState(null);
    const [newActivity, setNewActivity] = useState({ name: "", time: "", cost: "" });

    // Activity Search Modal State
    const [showActivitySearch, setShowActivitySearch] = useState(false);
    const [activeStopForActivities, setActiveStopForActivities] = useState(null);
    const [activityTypeFilter, setActivityTypeFilter] = useState("All");
    const [activitySearchQuery, setActivitySearchQuery] = useState("");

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
        if (!selectedCity || !newStopDates.startDate || !newStopDates.endDate) {
            alert("Please select a city and dates.");
            return;
        }
        
        const stopEntry = {
            id: Date.now().toString(),
            city: selectedCity.name,
            country: selectedCity.country,
            startDate: newStopDates.startDate,
            endDate: newStopDates.endDate,
            activities: []
        };

        setStops([...stops, stopEntry]);
        
        // Reset Search Modal State
        setSelectedCity(null);
        setSearchQuery("");
        setSelectedRegion("All");
        setNewStopDates({ startDate: "", endDate: "" });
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

    // --- Activity Management ---

    const handleAddActivity = (stopId) => {
        if (!newActivity.name) return;
        
        const updatedStops = stops.map(stop => {
            if (stop.id === stopId) {
                return {
                    ...stop,
                    activities: [...(stop.activities || []), { ...newActivity }]
                };
            }
            return stop;
        });

        setStops(updatedStops);
        setNewActivity({ name: "", time: "", cost: "" });
        setAddingActivityTo(null);
    };

    const handleAddActivityFromSearch = (activity) => {
        if (!activeStopForActivities) return;
        
        const updatedStops = stops.map(stop => {
            if (stop.id === activeStopForActivities.id) {
                return {
                    ...stop,
                    activities: [...(stop.activities || []), { name: activity.name, time: activity.duration, cost: activity.cost }]
                };
            }
            return stop;
        });

        setStops(updatedStops);
        // Optional: Close modal after adding, or leave open to add multiple
        // setShowActivitySearch(false);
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
                    <button
                        onClick={handleSaveItinerary}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-xl font-bold transition-all shadow-md hover:shadow-lg"
                    >
                        Save Changes
                    </button>
                </div>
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
                                            <div className="flex items-center gap-2">
                                                <button 
                                                    onClick={() => {
                                                        setActiveStopForActivities(stop);
                                                        setShowActivitySearch(true);
                                                    }}
                                                    className="text-sm text-indigo-600 hover:text-indigo-800 flex items-center gap-1 font-semibold bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-colors"
                                                >
                                                    <Compass size={16} /> Browse
                                                </button>
                                                {addingActivityTo !== stop.id && (
                                                    <button 
                                                        onClick={() => setAddingActivityTo(stop.id)}
                                                        className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1 font-semibold bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors"
                                                    >
                                                        <Plus size={16} /> Custom
                                                    </button>
                                                )}
                                            </div>
                                        </h5>
                                        
                                        {stop.activities && stop.activities.length > 0 ? (
                                            <ul className="space-y-3 mb-4">
                                                {stop.activities.map((act, actIdx) => {
                                                    // Handle backward compatibility if act is just a string
                                                    const isString = typeof act === 'string';
                                                    const actName = isString ? act : act.name;
                                                    const actTime = isString ? '' : act.time;
                                                    const actCost = isString ? '' : act.cost;

                                                    return (
                                                        <li key={actIdx} className="flex justify-between items-center bg-slate-50 px-4 py-3 rounded-xl border border-slate-100">
                                                            <div>
                                                                <span className="text-slate-800 font-bold block">{actName}</span>
                                                                <div className="flex items-center gap-3 text-xs text-slate-500 mt-1 font-medium">
                                                                    {actTime && <span>{actTime}</span>}
                                                                    {actTime && actCost && <span>•</span>}
                                                                    {actCost && <span>${actCost}</span>}
                                                                </div>
                                                            </div>
                                                            <button 
                                                                onClick={() => handleRemoveActivity(stop.id, actIdx)}
                                                                className="text-slate-400 hover:text-red-500 p-2"
                                                            >
                                                                <Trash2 size={18} />
                                                            </button>
                                                        </li>
                                                    );
                                                })}
                                            </ul>
                                        ) : (
                                            <p className="text-sm text-slate-400 italic mb-4">No activities planned yet.</p>
                                        )}

                                        {/* Add Activity Inline Form */}
                                        {addingActivityTo === stop.id && (
                                            <div className="flex flex-col md:flex-row gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                                                <input 
                                                    type="text" 
                                                    value={newActivity.name}
                                                    onChange={(e) => setNewActivity({...newActivity, name: e.target.value})}
                                                    placeholder="Activity Name (e.g. Eiffel Tower)" 
                                                    className="flex-1 bg-white border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-blue-500 text-sm font-medium"
                                                    autoFocus
                                                />
                                                <input 
                                                    type="time" 
                                                    value={newActivity.time}
                                                    onChange={(e) => setNewActivity({...newActivity, time: e.target.value})}
                                                    className="w-full md:w-32 bg-white border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-blue-500 text-sm font-medium text-slate-600"
                                                />
                                                <input 
                                                    type="number" 
                                                    value={newActivity.cost}
                                                    onChange={(e) => setNewActivity({...newActivity, cost: e.target.value})}
                                                    placeholder="Cost ($)" 
                                                    className="w-full md:w-24 bg-white border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-blue-500 text-sm font-medium"
                                                />
                                                
                                                <div className="flex gap-2 w-full md:w-auto mt-2 md:mt-0">
                                                    <button 
                                                        onClick={() => handleAddActivity(stop.id)}
                                                        className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors"
                                                    >
                                                        Save
                                                    </button>
                                                    <button 
                                                        onClick={() => {
                                                            setAddingActivityTo(null);
                                                            setNewActivity({ name: "", time: "", cost: "" });
                                                        }}
                                                        className="bg-slate-200 text-slate-700 px-3 py-2 rounded-lg text-sm font-semibold hover:bg-slate-300 transition-colors"
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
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

            {/* Add Stop Modal (City Search) */}
            {showAddStop && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl overflow-hidden max-w-2xl w-full shadow-2xl flex flex-col max-h-[90vh]">
                        
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h3 className="text-2xl font-bold text-slate-800">
                                {selectedCity ? "Select Travel Dates" : "Add New Stop"}
                            </h3>
                            <button 
                                onClick={() => {
                                    setShowAddStop(false);
                                    setSelectedCity(null);
                                }}
                                className="text-slate-400 hover:text-slate-600 font-bold px-3 py-1 bg-slate-200 rounded-lg"
                            >
                                Close
                            </button>
                        </div>

                        {!selectedCity ? (
                            <div className="flex flex-col flex-1 overflow-hidden">
                                <div className="p-6 border-b border-slate-100">
                                    <div className="relative mb-4">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                            <Search size={20} className="text-slate-400" />
                                        </div>
                                        <input 
                                            type="text" 
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            placeholder="Search cities by name or country..."
                                            className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-blue-500 transition-all font-medium"
                                        />
                                    </div>
                                    
                                    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                                        {["All", "Europe", "Asia", "North America", "South America", "Africa", "Oceania"].map(region => (
                                            <button 
                                                key={region}
                                                onClick={() => setSelectedRegion(region)}
                                                className={`px-4 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap transition-colors border ${selectedRegion === region ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
                                            >
                                                {region}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="p-6 overflow-y-auto flex-1 bg-slate-50">
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        {citiesData
                                            .filter(city => selectedRegion === "All" || city.region === selectedRegion)
                                            .filter(city => city.name.toLowerCase().includes(searchQuery.toLowerCase()) || city.country.toLowerCase().includes(searchQuery.toLowerCase()))
                                            .map(city => (
                                                <div 
                                                    key={city.id} 
                                                    onClick={() => setSelectedCity(city)}
                                                    className="bg-white rounded-2xl p-3 flex gap-4 cursor-pointer hover:shadow-md hover:-translate-y-0.5 border border-slate-100 transition-all group"
                                                >
                                                    <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-slate-200">
                                                        <img src={city.image} alt={city.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                                    </div>
                                                    <div className="flex-1 py-1">
                                                        <h4 className="font-bold text-slate-800 text-lg leading-tight mb-1">{city.name}</h4>
                                                        <p className="text-sm font-medium text-slate-500 mb-2">{city.country}</p>
                                                        <div className="flex items-center gap-3 text-xs font-bold text-slate-400">
                                                            <span className="text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded-md">{city.costIndex}</span>
                                                            <span className="flex items-center gap-1"><Globe size={12}/> {city.popularity}/100</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="p-8">
                                <div className="flex items-center gap-6 mb-8 bg-blue-50 p-4 rounded-2xl border border-blue-100">
                                    <div className="w-24 h-24 rounded-xl overflow-hidden shrink-0 bg-slate-200 shadow-md">
                                        <img src={selectedCity.image} alt={selectedCity.name} className="w-full h-full object-cover" />
                                    </div>
                                    <div>
                                        <h4 className="text-3xl font-extrabold text-blue-900 mb-1">{selectedCity.name}</h4>
                                        <p className="font-semibold text-blue-600 flex items-center gap-2"><MapPin size={16}/> {selectedCity.country}</p>
                                    </div>
                                </div>
                                
                                <div className="grid grid-cols-2 gap-6 mb-8">
                                    <div>
                                        <label className="block mb-2 font-bold text-slate-700">Start Date</label>
                                        <input 
                                            type="date" 
                                            value={newStopDates.startDate}
                                            onChange={(e) => setNewStopDates({...newStopDates, startDate: e.target.value})}
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-blue-500 transition-all font-medium text-slate-600"
                                        />
                                    </div>
                                    <div>
                                        <label className="block mb-2 font-bold text-slate-700">End Date</label>
                                        <input 
                                            type="date" 
                                            value={newStopDates.endDate}
                                            onChange={(e) => setNewStopDates({...newStopDates, endDate: e.target.value})}
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-blue-500 transition-all font-medium text-slate-600"
                                        />
                                    </div>
                                </div>

                                <div className="flex gap-4">
                                    <button 
                                        onClick={() => setSelectedCity(null)}
                                        className="bg-slate-100 hover:bg-slate-200 text-slate-700 py-3.5 px-6 rounded-xl font-bold transition-colors"
                                    >
                                        Back
                                    </button>
                                    <button 
                                        onClick={handleAddStop}
                                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3.5 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
                                    >
                                        Add {selectedCity.name} to Trip
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Activity Search Modal */}
            {showActivitySearch && activeStopForActivities && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl overflow-hidden max-w-4xl w-full shadow-2xl flex flex-col max-h-[90vh]">
                        
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <div>
                                <h3 className="text-2xl font-bold text-slate-800">Browse Activities</h3>
                                <p className="text-slate-500 font-medium flex items-center gap-1 mt-1"><MapPin size={16}/> {activeStopForActivities.city}</p>
                            </div>
                            <button 
                                onClick={() => {
                                    setShowActivitySearch(false);
                                    setActiveStopForActivities(null);
                                }}
                                className="text-slate-400 hover:text-slate-600 p-2 bg-slate-200 rounded-full transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row gap-4 items-center bg-white">
                            <div className="relative flex-1 w-full">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <Search size={20} className="text-slate-400" />
                                </div>
                                <input 
                                    type="text" 
                                    value={activitySearchQuery}
                                    onChange={(e) => setActivitySearchQuery(e.target.value)}
                                    placeholder="Search experiences..."
                                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-blue-500 transition-all font-medium"
                                />
                            </div>
                            <div className="flex gap-2 overflow-x-auto w-full sm:w-auto scrollbar-hide pb-2 sm:pb-0">
                                {["All", "Sightseeing", "Food", "Adventure", "Culture"].map(type => (
                                    <button 
                                        key={type}
                                        onClick={() => setActivityTypeFilter(type)}
                                        className={`px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-colors border ${activityTypeFilter === type ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
                                    >
                                        {type}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="p-6 overflow-y-auto flex-1 bg-slate-50/50">
                            <div className="grid md:grid-cols-2 gap-6">
                                {activitiesData
                                    .filter(act => act.city === activeStopForActivities.city)
                                    .filter(act => activityTypeFilter === "All" || act.type === activityTypeFilter)
                                    .filter(act => act.name.toLowerCase().includes(activitySearchQuery.toLowerCase()))
                                    .map(activity => (
                                        <div key={activity.id} className="bg-white rounded-2xl overflow-hidden border border-slate-200 hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col group">
                                            <div className="h-48 overflow-hidden relative">
                                                <img src={activity.image} alt={activity.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                                <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-3 py-1 rounded-lg text-xs font-bold text-slate-700 shadow-sm">
                                                    {activity.type}
                                                </div>
                                            </div>
                                            <div className="p-5 flex-1 flex flex-col">
                                                <h4 className="font-extrabold text-lg text-slate-800 mb-2 leading-tight">{activity.name}</h4>
                                                <p className="text-sm text-slate-500 mb-4 line-clamp-2">{activity.description}</p>
                                                
                                                <div className="mt-auto flex items-center justify-between">
                                                    <div className="flex flex-col gap-1">
                                                        <div className="flex items-center gap-1.5 text-sm font-bold text-emerald-600">
                                                            <DollarSign size={16} /> {activity.cost}
                                                        </div>
                                                        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                                                            <Clock size={14} /> {activity.duration}
                                                        </div>
                                                    </div>
                                                    
                                                    <button 
                                                        onClick={() => {
                                                            handleAddActivityFromSearch(activity);
                                                        }}
                                                        className="bg-indigo-50 hover:bg-indigo-600 text-indigo-600 hover:text-white px-4 py-2.5 rounded-xl font-bold transition-all shadow-sm active:scale-95 flex items-center gap-2"
                                                    >
                                                        <Plus size={18} /> Add
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                            </div>
                            
                            {activitiesData.filter(act => act.city === activeStopForActivities.city).length === 0 && (
                                <div className="text-center py-12">
                                    <Compass className="mx-auto text-slate-300 mb-4" size={48} />
                                    <h4 className="text-lg font-bold text-slate-700 mb-2">No activities found</h4>
                                    <p className="text-slate-500">We don't have curated activities for {activeStopForActivities.city} yet. You can still add custom ones!</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}


        </div>
    );
}
