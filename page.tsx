"use client";
import { useState, useEffect } from "react";
import { Camera, Utensils, Clock, PlusCircle, Loader2 } from "lucide-react";
import { calculateNutrientsAction } from "./actions";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [manualFood, setManualFood] = useState("");
  const [mealType, setMealType] = useState("Breakfast");
  const [mealTime, setMealTime] = useState("08:00");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  
  // FIX 1: Prevent Hydration Mismatch
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  const handleAnalyze = async () => {
    if (!file && !manualFood) return alert("Please provide an image OR food name.");
    
    setLoading(true);
    setResult(""); // Clear previous result
    
    const formData = new FormData();
    if (file) formData.append("image", file);
    formData.append("manualFood", manualFood);
    formData.append("mealType", mealType);
    formData.append("mealTime", mealTime);
    
    try {
      const response = await calculateNutrientsAction(formData);
      if (response && response.success && response.data) {
        setResult(response.data);
      } else {
        alert(response?.error || "Analysis failed. Please try again.");
      }
    } catch (err) {
      alert("System error. Check your connection.");
    } finally {
      setLoading(false);
    }
  };

  // If not mounted, don't render icons to avoid SSR errors
  if (!mounted) return null;

  return (
    <main className="min-h-screen bg-emerald-50/30 py-12 px-4 selection:bg-emerald-200">
      <div className="max-w-4xl mx-auto">
        
        <header className="text-center mb-10">
          <h1 className="text-4xl font-black text-emerald-800 tracking-tight drop-shadow-sm">NUTRI-TRACK AI</h1>
          <p className="text-emerald-600 font-medium">Precision nutritional analysis powered by Jamal Technologies.</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-emerald-100 ring-1 ring-black/5">
              <h2 className="text-lg font-bold text-emerald-900 mb-4 flex items-center gap-2">
                <Utensils className="w-5 h-5 text-emerald-500" /> Log Your Meal
              </h2>
              
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">Meal Category</label>
                  <select 
                    value={mealType} onChange={(e) => setMealType(e.target.value)}
                    className="w-full p-3 bg-stone-50 border-none rounded-xl focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                  >
                    <option>Breakfast</option><option>Lunch</option><option>Dinner</option><option>Snack</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">Time Consumed</label>
                  <input 
                    type="time" value={mealTime} onChange={(e) => setMealTime(e.target.value)}
                    className="w-full p-3 bg-stone-50 border-none rounded-xl focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="group relative border-2 border-dashed border-emerald-200 rounded-2xl p-8 text-center hover:bg-emerald-50 hover:border-emerald-400 transition-all cursor-pointer">
                  <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => {
                    setFile(e.target.files?.[0] || null);
                    if (e.target.files?.[0]) setManualFood(""); 
                  }} />
                  <Camera className="w-10 h-10 text-emerald-400 mx-auto mb-2 group-hover:scale-110 transition-transform" />
                  <p className="text-sm font-bold text-emerald-800">{file ? file.name : "Snap or Upload Photo"}</p>
                  <p className="text-[10px] text-stone-400 mt-1">AI will detect portions automatically</p>
                </div>

                <div className="relative">
                  <div className="absolute inset-y-0 left-4 flex items-center text-stone-300 font-bold text-xs pointer-events-none">OR</div>
                  <input 
                    type="text" placeholder="e.g. 2 pieces of grilled chicken and 1 cup of rice"
                    className="w-full p-4 pl-12 bg-stone-50 border-none rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all placeholder:text-stone-300"
                    value={manualFood} onChange={(e) => {
                      setManualFood(e.target.value);
                      if (e.target.value) setFile(null);
                    }}
                  />
                </div>
              </div>

              <button 
                onClick={handleAnalyze} disabled={loading}
                className="w-full mt-8 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-100 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Processing...</> : "Analyze & Save Meal"}
              </button>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-emerald-100 h-full min-h-[400px]">
              <h2 className="text-lg font-bold text-emerald-900 mb-4 flex items-center gap-2 border-b border-stone-50 pb-2">
                <PlusCircle className="w-5 h-5 text-emerald-500" /> Results
              </h2>
              {result ? (
                // FIX 2: Clean spacing for AI text
                <div className="prose prose-sm prose-emerald text-stone-700 whitespace-pre-line animate-in fade-in slide-in-from-bottom-2 duration-500">
                  {result}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-64 text-stone-300 text-center">
                  {loading ? (
                    <div className="space-y-4 w-full">
                       <div className="h-4 bg-stone-100 rounded w-3/4 mx-auto animate-pulse"></div>
                       <div className="h-4 bg-stone-100 rounded w-1/2 mx-auto animate-pulse"></div>
                       <div className="h-4 bg-stone-100 rounded w-2/3 mx-auto animate-pulse"></div>
                    </div>
                  ) : (
                    <>
                      <Clock className="w-12 h-12 mb-2 opacity-10" />
                      <p className="text-xs font-medium uppercase tracking-tighter">Waiting for input...</p>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}