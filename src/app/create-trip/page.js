"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { createTrip } from "@/lib/tripService";
import { Plane, Calendar, MapPin, AlignLeft, Image as ImageIcon, ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";

export default function CreateTripPage() {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        destination: "",
        startDate: "",
        endDate: "",
        description: "",
        coverImage: ""
    });

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            if (currentUser) {
                setUser(currentUser);
            } else {
                router.push("/login");
            }
        });
        return () => unsubscribe();
    }, [router]);

    useEffect(() => {
        // Read query params from URL without triggering Next.js suspense warnings
        if (typeof window !== "undefined") {
            const params = new URLSearchParams(window.location.search);
            const destination = params.get("destination");
            const startDate = params.get("startDate");
            
            if (destination || startDate) {
                setFormData(prev => ({
                    ...prev,
                    ...(destination && { destination }),
                    ...(startDate && { startDate })
                }));
            }
        }
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!user) return;
        
        setLoading(true);
        try {
            await createTrip(user.uid, formData);
            router.push("/dashboard");
        } catch (error) {
            console.error(error);
            alert("Failed to create trip.");
        } finally {
            setLoading(false);
        }
    };

    if (!user) {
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
            </nav>

            <main className="flex-1 p-6 md:p-10 max-w-4xl mx-auto w-full">
                
                <div className="mb-10 text-center">
                    <h2 className="text-4xl font-extrabold text-slate-800 mb-3">Plan a New Adventure 🌍</h2>
                    <p className="text-slate-500 text-lg">Give us the basic details to start building your dream itinerary.</p>
                </div>

                <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
                    
                    <div className="gradient-bg h-32 relative">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full mix-blend-overlay filter blur-3xl animate-blob"></div>
                    </div>

                    <div className="p-8 md:p-10 -mt-10 relative z-10 bg-white rounded-t-3xl">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            
                            {/* Trip Name & Destination */}
                            <div className="grid md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block mb-2 font-semibold text-slate-700">Trip Name</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                            <Plane size={20} className="text-slate-400" />
                                        </div>
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            placeholder="e.g. Summer in Paris"
                                            className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-medium"
                                            required
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block mb-2 font-semibold text-slate-700">Primary Destination</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                            <MapPin size={20} className="text-slate-400" />
                                        </div>
                                        <input
                                            type="text"
                                            name="destination"
                                            value={formData.destination}
                                            onChange={handleChange}
                                            placeholder="e.g. Paris, France"
                                            className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-medium"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Dates */}
                            <div className="grid md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block mb-2 font-semibold text-slate-700">Start Date</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                            <Calendar size={20} className="text-slate-400" />
                                        </div>
                                        <input
                                            type="date"
                                            name="startDate"
                                            value={formData.startDate}
                                            onChange={handleChange}
                                            className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-medium text-slate-600"
                                            required
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block mb-2 font-semibold text-slate-700">End Date</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                            <Calendar size={20} className="text-slate-400" />
                                        </div>
                                        <input
                                            type="date"
                                            name="endDate"
                                            value={formData.endDate}
                                            onChange={handleChange}
                                            className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-medium text-slate-600"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Description */}
                            <div>
                                <label className="block mb-2 font-semibold text-slate-700">Trip Description</label>
                                <div className="relative">
                                    <div className="absolute top-3 left-0 pl-4 pointer-events-none">
                                        <AlignLeft size={20} className="text-slate-400" />
                                    </div>
                                    <textarea
                                        name="description"
                                        value={formData.description}
                                        onChange={handleChange}
                                        placeholder="What are the goals for this trip?"
                                        rows="4"
                                        className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-medium resize-none"
                                    ></textarea>
                                </div>
                            </div>

                            {/* Cover Image URL */}
                            <div>
                                <label className="block mb-2 font-semibold text-slate-700">Cover Image URL (Optional)</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <ImageIcon size={20} className="text-slate-400" />
                                    </div>
                                    <input
                                        type="url"
                                        name="coverImage"
                                        value={formData.coverImage}
                                        onChange={handleChange}
                                        placeholder="https://example.com/image.jpg"
                                        className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-medium"
                                    />
                                </div>
                            </div>

                            <div className="pt-6">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    {loading ? <Loader2 size={24} className="animate-spin" /> : "Save Trip & Continue"}
                                </button>
                            </div>

                        </form>
                    </div>
                </div>

            </main>
        </div>
    );
}
