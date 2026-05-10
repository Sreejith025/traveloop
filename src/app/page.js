
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { Plane, MapPinned, Wallet, NotebookPen, Search, Calendar, User, LogOut } from "lucide-react";

export default function Home() {
  const [user, setUser] = useState(null);
  const router = useRouter();
  const [searchDestination, setSearchDestination] = useState("");
  const [searchDate, setSearchDate] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (currentUser) => {
        setUser(currentUser);
      }
    );

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/login");
  };

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (searchDestination) params.append("destination", searchDestination);
    if (searchDate) params.append("startDate", searchDate);
    router.push(`/create-trip?${params.toString()}`);
  };

  return (
    <div className="bg-slate-50 min-h-screen font-sans">

      {/* Navbar */}
      <nav className="fixed top-0 left-0 w-full bg-white/80 backdrop-blur-lg border-b border-slate-100 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center px-6 lg:px-8 py-4">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="bg-blue-600 text-white p-2 rounded-xl group-hover:bg-blue-700 transition">
              <Plane size={24} />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">
              Traveloop
            </h1>
          </Link>

          {/* Center Menu */}
          <div className="hidden md:flex gap-8 font-semibold text-slate-600">
            <Link href="/domestic" className="hover:text-blue-600 transition">
              Domestic
            </Link>
            <Link href="/international" className="hover:text-blue-600 transition">
              International
            </Link>
            <Link href="/create-trip" className="hover:text-blue-600 transition">
              Build My Trip
            </Link>
            <Link href="/blogs" className="hover:text-blue-600 transition">
              Blogs
            </Link>
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-5">
                <div className="hidden lg:flex items-center gap-2 bg-slate-100 px-4 py-2 rounded-full">
                  <User size={18} className="text-slate-500" />
                  <span className="font-medium text-slate-700 text-sm">
                    {user.email}
                  </span>
                </div>

                <Link
                  href="/dashboard"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-bold shadow-md hover:shadow-lg transition-all"
                >
                  Dashboard
                </Link>

                <button
                  onClick={handleLogout}
                  className="text-slate-500 hover:text-red-500 p-2 rounded-full transition-colors flex items-center justify-center"
                  title="Logout"
                >
                  <LogOut size={22} />
                </button>
              </div>
            ) : (
              <div className="flex gap-3">
                <Link
                  href="/login"
                  className="text-blue-600 hover:text-blue-800 font-bold px-4 py-2.5 transition"
                >
                  Login
                </Link>

                <Link
                  href="/signup"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-bold shadow-md hover:shadow-lg transition-all"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="gradient-bg pt-40 pb-32 px-6 text-white relative overflow-hidden">
        
        {/* Decorative Blobs */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-white/20 rounded-full mix-blend-overlay filter blur-3xl animate-blob"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-blue-300/30 rounded-full mix-blend-overlay filter blur-3xl animate-blob animation-delay-2000"></div>

        <div className="text-center max-w-5xl mx-auto relative z-10">

          <h1 className="text-6xl md:text-7xl font-extrabold leading-tight mb-6 tracking-tight drop-shadow-lg">
            Explore the World with <br/>
            <span className="text-blue-200">Traveloop</span>
          </h1>

          <p className="text-xl md:text-2xl mb-12 opacity-90 font-light max-w-2xl mx-auto drop-shadow-md">
            Book flights, hotels and discover amazing places. 
            Organize your dream journey effortlessly.
          </p>

          {/* Search Form */}
          <div className="bg-white/10 backdrop-blur-md p-3 rounded-3xl md:rounded-full border border-white/20 shadow-2xl max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl md:rounded-full p-2 flex flex-col md:flex-row gap-3 items-center">
              
              <div className="flex-1 w-full flex items-center gap-3 px-4 py-3 md:py-2 text-slate-800">
                <Search className="text-blue-500" size={24} />
                <input
                  type="text"
                  placeholder="Where do you want to go?"
                  value={searchDestination}
                  onChange={(e) => setSearchDestination(e.target.value)}
                  className="w-full outline-none font-medium text-lg placeholder-slate-400 bg-transparent"
                />
              </div>

              <div className="hidden md:block w-px h-10 bg-slate-200"></div>

              <div className="flex-1 w-full flex items-center gap-3 px-4 py-3 md:py-2 text-slate-800">
                <Calendar className="text-blue-500" size={24} />
                <input
                  type="date"
                  value={searchDate}
                  onChange={(e) => setSearchDate(e.target.value)}
                  className="w-full outline-none font-medium text-lg text-slate-500 bg-transparent uppercase"
                />
              </div>

              <button 
                onClick={handleSearch}
                className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white px-10 py-4 md:py-3.5 rounded-2xl md:rounded-full font-bold text-lg shadow-lg hover:shadow-xl transition-all"
              >
                Search
              </button>

            </div>
          </div>

        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto py-24 px-6 lg:px-8 relative z-20 -mt-10">
        <div className="grid md:grid-cols-3 gap-8">

          <div className="bg-white rounded-3xl p-8 shadow-xl hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 border border-slate-100">
            <div className="bg-blue-50 w-16 h-16 rounded-2xl flex items-center justify-center mb-6">
              <MapPinned size={32} className="text-blue-600" />
            </div>
            <h3 className="text-2xl font-bold mb-3 text-slate-800">
              Smart Itinerary
            </h3>
            <p className="text-slate-500 leading-relaxed font-medium">
              Plan trips city-wise with complete travel timeline and automated schedules.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-8 shadow-xl hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 border border-slate-100">
            <div className="bg-blue-50 w-16 h-16 rounded-2xl flex items-center justify-center mb-6">
              <Wallet size={32} className="text-blue-600" />
            </div>
            <h3 className="text-2xl font-bold mb-3 text-slate-800">
              Budget Planner
            </h3>
            <p className="text-slate-500 leading-relaxed font-medium">
              Estimate expenses, split costs, and stay strictly within your travel budget.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-8 shadow-xl hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 border border-slate-100">
            <div className="bg-blue-50 w-16 h-16 rounded-2xl flex items-center justify-center mb-6">
              <NotebookPen size={32} className="text-blue-600" />
            </div>
            <h3 className="text-2xl font-bold mb-3 text-slate-800">
              Travel Notes
            </h3>
            <p className="text-slate-500 leading-relaxed font-medium">
              Save memories, attach tickets, and keep important trip reminders handy.
            </p>
          </div>

        </div>
      </section>

    </div>
  );
}