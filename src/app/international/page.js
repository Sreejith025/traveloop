import Link from "next/link";
import { Plane, ArrowLeft } from "lucide-react";

export default function InternationalPage() {
    return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
            <div className="bg-white p-10 rounded-3xl shadow-xl border border-slate-100 text-center max-w-lg w-full">
                <div className="bg-blue-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Plane className="text-blue-600" size={40} />
                </div>
                <h1 className="text-3xl font-extrabold text-slate-800 mb-4">International Trips</h1>
                <p className="text-slate-500 mb-8 text-lg font-medium">
                    We are currently curating the best international travel experiences. Check back soon!
                </p>
                <Link href="/" className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-8 py-3.5 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all">
                    <ArrowLeft size={20} />
                    Back to Home
                </Link>
            </div>
        </div>
    );
}
