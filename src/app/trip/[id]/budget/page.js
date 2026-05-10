"use client";

import { useEffect, useState, use } from "react";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { useRouter } from "next/navigation";
import { getTripById, updateTripBudget } from "@/lib/tripService";
import Link from "next/link";
import { 
    ArrowLeft, Wallet, Plus, Trash2, Edit3, Save, TrendingDown, DollarSign, 
    PieChart as PieChartIcon, BarChart3, AlertCircle, Luggage 
} from "lucide-react";
import { 
    PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend 
} from "recharts";

const COLORS = {
    Transport: "#3b82f6", // blue-500
    Stay: "#8b5cf6",      // violet-500
    Activities: "#10b981",// emerald-500
    Meals: "#f59e0b",     // amber-500
    Other: "#64748b"      // slate-500
};

export default function TripBudgetPage({ params }) {
    const unwrappedParams = use(params);
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [trip, setTrip] = useState(null);
    const [loading, setLoading] = useState(true);

    // Budget State
    const [totalBudget, setTotalBudget] = useState(0);
    const [isEditingBudget, setIsEditingBudget] = useState(false);
    const [budgetInput, setBudgetInput] = useState("");

    // Manual Expenses State
    const [manualExpenses, setManualExpenses] = useState([]);
    
    // New Expense Form State
    const [newExpense, setNewExpense] = useState({
        name: "",
        category: "Transport",
        cost: "",
        date: ""
    });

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
            
            if (data.budget) {
                setTotalBudget(parseFloat(data.budget.total) || 0);
                setBudgetInput(data.budget.total || "");
                setManualExpenses(data.budget.expenses || []);
            }
            
            // Set default date for new expense to trip start date
            if (data.startDate) {
                setNewExpense(prev => ({ ...prev, date: data.startDate }));
            }

        } catch (error) {
            console.error("Failed to fetch trip", error);
            router.push("/dashboard");
        } finally {
            setLoading(false);
        }
    };

    const handleSaveBudget = async () => {
        const newTotal = parseFloat(budgetInput) || 0;
        setTotalBudget(newTotal);
        setIsEditingBudget(false);
        saveToFirebase(newTotal, manualExpenses);
    };

    const handleAddExpense = () => {
        if (!newExpense.name || !newExpense.cost || !newExpense.date) return;
        
        const expense = {
            id: Date.now().toString(),
            name: newExpense.name,
            category: newExpense.category,
            cost: parseFloat(newExpense.cost),
            date: newExpense.date
        };

        const updatedExpenses = [...manualExpenses, expense];
        setManualExpenses(updatedExpenses);
        setNewExpense({ ...newExpense, name: "", cost: "" }); // keep category and date
        
        saveToFirebase(totalBudget, updatedExpenses);
    };

    const handleDeleteExpense = (id) => {
        if (!confirm("Delete this expense?")) return;
        const updatedExpenses = manualExpenses.filter(e => e.id !== id);
        setManualExpenses(updatedExpenses);
        saveToFirebase(totalBudget, updatedExpenses);
    };

    const saveToFirebase = async (total, expenses) => {
        try {
            await updateTripBudget(unwrappedParams.id, {
                total,
                expenses
            });
        } catch (error) {
            alert("Failed to save budget data.");
        }
    };

    if (loading || !trip) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    // --- Calculations ---

    // 1. Extract Activities Expenses
    const activitiesExpenses = [];
    if (trip.stops) {
        trip.stops.forEach(stop => {
            if (stop.activities) {
                stop.activities.forEach(act => {
                    const cost = parseFloat(act.cost);
                    if (cost && cost > 0) {
                        activitiesExpenses.push({
                            id: `act-${Math.random().toString(36).substr(2, 9)}`,
                            name: act.name,
                            category: "Activities",
                            cost: cost,
                            date: stop.startDate // Approximate to stop start date
                        });
                    }
                });
            }
        });
    }

    const allExpenses = [...manualExpenses, ...activitiesExpenses];
    
    // Aggregate Costs
    const totalSpent = allExpenses.reduce((sum, exp) => sum + exp.cost, 0);
    const remainingBudget = totalBudget - totalSpent;
    const isOverBudget = remainingBudget < 0;

    // Days Calculation
    const start = new Date(trip.startDate);
    const end = new Date(trip.endDate);
    const days = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1);
    const avgCostPerDay = totalSpent / days;
    const dailyBudgetLimit = totalBudget / days;

    // --- Chart Data Preparation ---

    // Pie Chart (Category Breakdown)
    const categoryTotals = allExpenses.reduce((acc, exp) => {
        acc[exp.category] = (acc[exp.category] || 0) + exp.cost;
        return acc;
    }, {});
    
    const pieData = Object.keys(categoryTotals).map(key => ({
        name: key,
        value: categoryTotals[key]
    })).sort((a, b) => b.value - a.value);

    // Bar Chart (Daily Spending)
    const dailyTotals = {};
    
    // Initialize all days
    for (let i = 0; i < days; i++) {
        const d = new Date(start);
        d.setDate(d.getDate() + i);
        const dateStr = d.toISOString().split('T')[0];
        dailyTotals[dateStr] = 0;
    }

    allExpenses.forEach(exp => {
        if (dailyTotals[exp.date] !== undefined) {
            dailyTotals[exp.date] += exp.cost;
        } else {
            // If expense date falls outside range, clump it to start date
            dailyTotals[trip.startDate] += exp.cost;
        }
    });

    const barData = Object.keys(dailyTotals).map(date => {
        const d = new Date(date);
        return {
            date: date,
            dayLabel: d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
            amount: dailyTotals[date],
            limit: dailyBudgetLimit
        };
    }).sort((a, b) => new Date(a.date) - new Date(b.date));


    return (
        <div className="min-h-screen bg-slate-50 flex flex-col pb-20">
            
            {/* Navbar */}
            <nav className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center sticky top-0 z-40 shadow-sm">
                <div className="flex items-center gap-4">
                    <Link href={`/trip/${trip.id}/view`} className="text-slate-500 hover:text-blue-600 transition-colors p-2 rounded-full hover:bg-blue-50">
                        <ArrowLeft size={24} />
                    </Link>
                    <div className="flex items-center gap-3">
                        <Wallet className="text-emerald-600" size={30} />
                        <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">
                            Budget Planner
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
                </div>
            </nav>

            <main className="flex-1 p-6 md:p-8 max-w-6xl mx-auto w-full space-y-8">

                {/* Header & Total Budget Setting */}
                <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 flex flex-col md:flex-row justify-between md:items-center gap-6">
                    <div>
                        <h2 className="text-3xl font-extrabold text-slate-800 mb-1">{trip.name}</h2>
                        <p className="text-slate-500 font-medium">{trip.startDate} to {trip.endDate} • {days} Days</p>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex items-center gap-4 min-w-[300px]">
                        <div className="bg-emerald-100 p-3 rounded-xl text-emerald-600">
                            <DollarSign size={24} />
                        </div>
                        <div className="flex-1">
                            <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Total Trip Budget</p>
                            {isEditingBudget ? (
                                <div className="flex items-center gap-2">
                                    <input 
                                        type="number" 
                                        value={budgetInput}
                                        onChange={(e) => setBudgetInput(e.target.value)}
                                        className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 font-bold text-lg outline-none focus:border-emerald-500"
                                        autoFocus
                                    />
                                    <button onClick={handleSaveBudget} className="bg-emerald-600 text-white p-1.5 rounded-lg hover:bg-emerald-700">
                                        <Save size={20} />
                                    </button>
                                </div>
                            ) : (
                                <div className="flex items-center gap-3 group">
                                    <span className="text-3xl font-extrabold text-slate-800">${totalBudget.toFixed(2)}</span>
                                    <button 
                                        onClick={() => setIsEditingBudget(true)}
                                        className="text-slate-400 hover:text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        <Edit3 size={18} />
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Top Metrics Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Total Budget</p>
                        <p className="text-2xl font-extrabold text-slate-800">${totalBudget.toFixed(2)}</p>
                    </div>
                    <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Total Spent</p>
                        <p className="text-2xl font-extrabold text-slate-800">${totalSpent.toFixed(2)}</p>
                    </div>
                    <div className={`p-5 rounded-2xl shadow-sm border transition-colors ${isOverBudget ? 'bg-red-50 border-red-200' : 'bg-emerald-50 border-emerald-100'}`}>
                        <div className="flex items-center justify-between mb-1">
                            <p className={`text-xs font-bold uppercase tracking-wider ${isOverBudget ? 'text-red-500' : 'text-emerald-600'}`}>
                                {isOverBudget ? 'Over Budget' : 'Remaining'}
                            </p>
                            {isOverBudget && <AlertCircle size={16} className="text-red-500" />}
                        </div>
                        <p className={`text-2xl font-extrabold ${isOverBudget ? 'text-red-600' : 'text-emerald-700'}`}>
                            ${Math.abs(remainingBudget).toFixed(2)}
                        </p>
                    </div>
                    <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Avg / Day</p>
                        <p className="text-2xl font-extrabold text-slate-800">${avgCostPerDay.toFixed(2)}</p>
                    </div>
                </div>

                {/* Charts Area */}
                <div className="grid lg:grid-cols-3 gap-8">
                    
                    {/* Pie Chart */}
                    <div className="lg:col-span-1 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                        <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                            <PieChartIcon size={20} className="text-blue-500" /> Category Breakdown
                        </h3>
                        
                        {pieData.length > 0 ? (
                            <>
                                <div className="h-[250px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={pieData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={60}
                                                outerRadius={80}
                                                paddingAngle={5}
                                                dataKey="value"
                                            >
                                                {pieData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={COLORS[entry.name] || COLORS.Other} />
                                                ))}
                                            </Pie>
                                            <Tooltip 
                                                formatter={(value) => `$${value.toFixed(2)}`}
                                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                            />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="mt-4 space-y-2">
                                    {pieData.map(entry => (
                                        <div key={entry.name} className="flex justify-between items-center text-sm font-medium">
                                            <div className="flex items-center gap-2">
                                                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[entry.name] || COLORS.Other }}></span>
                                                <span className="text-slate-600">{entry.name}</span>
                                            </div>
                                            <span className="text-slate-800 font-bold">${entry.value.toFixed(2)}</span>
                                        </div>
                                    ))}
                                </div>
                            </>
                        ) : (
                            <div className="h-[250px] flex items-center justify-center text-slate-400 font-medium">
                                No expenses logged yet.
                            </div>
                        )}
                    </div>

                    {/* Bar Chart */}
                    <div className="lg:col-span-2 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                <BarChart3 size={20} className="text-blue-500" /> Daily Spending vs Limit
                            </h3>
                            {totalBudget > 0 && (
                                <div className="text-xs font-bold bg-slate-100 text-slate-600 px-3 py-1.5 rounded-lg">
                                    Limit: ${dailyBudgetLimit.toFixed(0)}/day
                                </div>
                            )}
                        </div>
                        
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <XAxis dataKey="dayLabel" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} tickFormatter={(val) => `$${val}`} />
                                    <Tooltip 
                                        cursor={{ fill: '#f8fafc' }}
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                        formatter={(value, name) => [ `$${value.toFixed(2)}`, name === 'amount' ? 'Spent' : 'Daily Limit' ]}
                                    />
                                    {totalBudget > 0 && <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />}
                                    <Bar dataKey="amount" name="Daily Spent" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* Expense Tracker */}
                <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                    <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                        <h3 className="text-xl font-bold text-slate-800">Expense Tracker</h3>
                    </div>

                    <div className="p-6">
                        {/* Add Expense Form */}
                        <div className="flex flex-col md:flex-row gap-3 mb-8 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                            <input 
                                type="text"
                                placeholder="Expense Name (e.g. Train Ticket)"
                                value={newExpense.name}
                                onChange={(e) => setNewExpense({...newExpense, name: e.target.value})}
                                className="flex-[2] bg-white border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-blue-500 text-sm font-medium"
                            />
                            <select 
                                value={newExpense.category}
                                onChange={(e) => setNewExpense({...newExpense, category: e.target.value})}
                                className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-blue-500 text-sm font-bold text-slate-700"
                            >
                                <option value="Transport">Transport</option>
                                <option value="Stay">Stay</option>
                                <option value="Meals">Meals</option>
                                <option value="Activities">Activities</option>
                                <option value="Other">Other</option>
                            </select>
                            <input 
                                type="date"
                                value={newExpense.date}
                                onChange={(e) => setNewExpense({...newExpense, date: e.target.value})}
                                min={trip.startDate}
                                max={trip.endDate}
                                className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-blue-500 text-sm font-medium text-slate-600"
                            />
                            <div className="relative flex-1">
                                <span className="absolute left-4 top-3.5 text-slate-400 font-bold">$</span>
                                <input 
                                    type="number"
                                    placeholder="Cost"
                                    value={newExpense.cost}
                                    onChange={(e) => setNewExpense({...newExpense, cost: e.target.value})}
                                    className="w-full bg-white border border-slate-200 rounded-xl pl-8 pr-4 py-3 outline-none focus:border-blue-500 text-sm font-bold"
                                />
                            </div>
                            <button 
                                onClick={handleAddExpense}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-md flex items-center justify-center gap-2"
                            >
                                <Plus size={18} /> Add
                            </button>
                        </div>

                        {/* Expenses List */}
                        <div className="space-y-3">
                            <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">All Logged Expenses</h4>
                            
                            {allExpenses.length === 0 ? (
                                <p className="text-center text-slate-400 py-6 italic font-medium">No expenses logged. Add one above or plan activities in the Itinerary Builder.</p>
                            ) : (
                                allExpenses.sort((a,b) => new Date(a.date) - new Date(b.date)).map((exp) => (
                                    <div key={exp.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-slate-100 hover:shadow-sm transition-shadow bg-white">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold" style={{ backgroundColor: COLORS[exp.category] || COLORS.Other }}>
                                                {exp.category.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="font-bold text-slate-800">{exp.name}</p>
                                                <p className="text-xs font-semibold text-slate-500 flex items-center gap-2">
                                                    <span>{exp.category}</span> • <span>{exp.date}</span>
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4 self-end sm:self-auto">
                                            <span className="font-extrabold text-lg text-slate-800">${exp.cost.toFixed(2)}</span>
                                            
                                            {/* Only allow deleting manual expenses, activities come from itinerary */}
                                            {manualExpenses.find(m => m.id === exp.id) ? (
                                                <button 
                                                    onClick={() => handleDeleteExpense(exp.id)}
                                                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                    title="Delete Expense"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            ) : (
                                                <div className="p-2 text-slate-300 tooltip" title="Edit this in the Itinerary Builder">
                                                    <TrendingDown size={18} />
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

            </main>
        </div>
    );
}
