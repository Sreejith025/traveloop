"use client";

import { useEffect, useState, use } from "react";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { useRouter } from "next/navigation";
import { getTripById, updateTripPackingList } from "@/lib/tripService";
import Link from "next/link";
import { 
    ArrowLeft, Luggage, Plus, Trash2, CheckCircle2, Circle, RefreshCw, 
    Shirt, FileText, Smartphone, Briefcase, Box 
} from "lucide-react";

const CATEGORIES = [
    { name: "Clothing", icon: Shirt, color: "text-blue-500", bg: "bg-blue-50" },
    { name: "Documents", icon: FileText, color: "text-amber-500", bg: "bg-amber-50" },
    { name: "Electronics", icon: Smartphone, color: "text-purple-500", bg: "bg-purple-50" },
    { name: "Toiletries", icon: Box, color: "text-emerald-500", bg: "bg-emerald-50" },
    { name: "Misc", icon: Briefcase, color: "text-slate-500", bg: "bg-slate-50" },
];

export default function PackingChecklistPage({ params }) {
    const unwrappedParams = use(params);
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [trip, setTrip] = useState(null);
    const [loading, setLoading] = useState(true);

    const [items, setItems] = useState([]);
    const [newItemName, setNewItemName] = useState("");
    const [newItemCategory, setNewItemCategory] = useState("Clothing");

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
            if (data.packingList) {
                setItems(data.packingList);
            }
        } catch (error) {
            console.error("Failed to fetch trip", error);
            router.push("/dashboard");
        } finally {
            setLoading(false);
        }
    };

    const saveToFirebase = async (updatedItems) => {
        try {
            await updateTripPackingList(unwrappedParams.id, updatedItems);
        } catch (error) {
            console.error("Failed to save packing list", error);
        }
    };

    const handleAddItem = (e) => {
        e.preventDefault();
        if (!newItemName.trim()) return;

        const newItem = {
            id: Date.now().toString(),
            name: newItemName.trim(),
            category: newItemCategory,
            packed: false
        };

        const updatedItems = [...items, newItem];
        setItems(updatedItems);
        setNewItemName("");
        saveToFirebase(updatedItems);
    };

    const togglePacked = (id) => {
        const updatedItems = items.map(item => 
            item.id === id ? { ...item, packed: !item.packed } : item
        );
        setItems(updatedItems);
        saveToFirebase(updatedItems);
    };

    const handleDeleteItem = (id) => {
        const updatedItems = items.filter(item => item.id !== id);
        setItems(updatedItems);
        saveToFirebase(updatedItems);
    };

    const handleResetChecklist = () => {
        if (!confirm("Are you sure you want to uncheck all items? This is great for reusing the list for another trip.")) return;
        const updatedItems = items.map(item => ({ ...item, packed: false }));
        setItems(updatedItems);
        saveToFirebase(updatedItems);
    };

    if (loading || !trip) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    // Calculations
    const totalItems = items.length;
    const packedItems = items.filter(i => i.packed).length;
    const progressPercentage = totalItems === 0 ? 0 : Math.round((packedItems / totalItems) * 100);

    // Group items by category
    const groupedItems = CATEGORIES.reduce((acc, cat) => {
        acc[cat.name] = items.filter(item => item.category === cat.name);
        return acc;
    }, {});

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col pb-20">
            
            {/* Navbar */}
            <nav className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center sticky top-0 z-40 shadow-sm">
                <div className="flex items-center gap-4">
                    <Link href={`/trip/${trip.id}/view`} className="text-slate-500 hover:text-blue-600 transition-colors p-2 rounded-full hover:bg-blue-50">
                        <ArrowLeft size={24} />
                    </Link>
                    <div className="flex items-center gap-3">
                        <Luggage className="text-indigo-600" size={30} />
                        <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">
                            Packing Checklist
                        </h1>
                    </div>
                </div>

                {totalItems > 0 && (
                    <button 
                        onClick={handleResetChecklist}
                        className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 font-bold px-4 py-2 bg-slate-100 hover:bg-indigo-50 rounded-xl transition-all text-sm"
                    >
                        <RefreshCw size={16} />
                        <span className="hidden sm:inline">Reset List</span>
                    </button>
                )}
            </nav>

            <main className="flex-1 p-6 md:p-8 max-w-4xl mx-auto w-full space-y-8">

                {/* Header & Progress */}
                <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full mix-blend-overlay filter blur-3xl"></div>
                    
                    <div className="relative z-10 flex flex-col md:flex-row justify-between md:items-end gap-6">
                        <div>
                            <h2 className="text-3xl font-extrabold text-slate-800 mb-1">{trip.name}</h2>
                            <p className="text-slate-500 font-medium">Get ready for {trip.destination}</p>
                        </div>
                        
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 w-full md:w-64">
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-sm font-bold text-slate-600 uppercase tracking-wider">Packed</span>
                                <span className="font-extrabold text-indigo-600">{packedItems} / {totalItems}</span>
                            </div>
                            <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
                                <div 
                                    className="bg-indigo-600 h-3 rounded-full transition-all duration-500 ease-out" 
                                    style={{ width: `${progressPercentage}%` }}
                                ></div>
                            </div>
                            <p className="text-xs font-bold text-slate-400 mt-2 text-right">{progressPercentage}% Complete</p>
                        </div>
                    </div>
                </div>

                {/* Add Item Form */}
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                    <form onSubmit={handleAddItem} className="flex flex-col sm:flex-row gap-3">
                        <input 
                            type="text"
                            value={newItemName}
                            onChange={(e) => setNewItemName(e.target.value)}
                            placeholder="What do you need to pack?"
                            className="flex-[2] bg-slate-50 border border-slate-200 rounded-xl px-5 py-3.5 outline-none focus:border-indigo-500 focus:bg-white transition-colors font-medium text-slate-800 placeholder-slate-400"
                        />
                        <select 
                            value={newItemCategory}
                            onChange={(e) => setNewItemCategory(e.target.value)}
                            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 outline-none focus:border-indigo-500 focus:bg-white transition-colors font-bold text-slate-700"
                        >
                            {CATEGORIES.map(cat => (
                                <option key={cat.name} value={cat.name}>{cat.name}</option>
                            ))}
                        </select>
                        <button 
                            type="submit"
                            disabled={!newItemName.trim()}
                            className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white px-8 py-3.5 rounded-xl font-bold transition-all shadow-md hover:shadow-lg disabled:shadow-none flex items-center justify-center gap-2"
                        >
                            <Plus size={20} /> Add
                        </button>
                    </form>
                </div>

                {/* Categorized Lists */}
                {totalItems === 0 ? (
                    <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 border-dashed">
                        <Luggage className="mx-auto text-slate-300 mb-4" size={64} />
                        <h3 className="text-xl font-bold text-slate-700 mb-2">Your suitcase is empty</h3>
                        <p className="text-slate-500">Add some items above to start building your packing list.</p>
                    </div>
                ) : (
                    <div className="grid gap-6">
                        {CATEGORIES.map(category => {
                            const categoryItems = groupedItems[category.name];
                            if (!categoryItems || categoryItems.length === 0) return null;
                            
                            const Icon = category.icon;

                            return (
                                <div key={category.name} className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100">
                                    <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex items-center gap-3">
                                        <div className={`${category.bg} ${category.color} p-2 rounded-lg`}>
                                            <Icon size={20} />
                                        </div>
                                        <h3 className="text-lg font-bold text-slate-800">{category.name}</h3>
                                        <span className="ml-auto bg-slate-200 text-slate-600 text-xs font-bold px-2.5 py-1 rounded-full">
                                            {categoryItems.filter(i => i.packed).length}/{categoryItems.length}
                                        </span>
                                    </div>
                                    
                                    <div className="divide-y divide-slate-100">
                                        {categoryItems.map(item => (
                                            <div 
                                                key={item.id} 
                                                className={`group flex items-center justify-between p-4 px-6 hover:bg-slate-50 transition-colors cursor-pointer ${item.packed ? 'opacity-60' : ''}`}
                                                onClick={() => togglePacked(item.id)}
                                            >
                                                <div className="flex items-center gap-4">
                                                    <button className={`transition-colors ${item.packed ? 'text-indigo-600' : 'text-slate-300 group-hover:text-indigo-400'}`}>
                                                        {item.packed ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                                                    </button>
                                                    <span className={`font-semibold text-lg transition-all ${item.packed ? 'text-slate-500 line-through' : 'text-slate-800'}`}>
                                                        {item.name}
                                                    </span>
                                                </div>
                                                
                                                <button 
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDeleteItem(item.id);
                                                    }}
                                                    className="text-slate-300 hover:text-red-500 p-2 opacity-0 group-hover:opacity-100 transition-all rounded-lg hover:bg-white"
                                                    title="Remove Item"
                                                >
                                                    <Trash2 size={20} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

            </main>
        </div>
    );
}
