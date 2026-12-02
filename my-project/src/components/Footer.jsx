import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Utensils, Clock, Leaf } from "lucide-react";

export default function Footer() {
  return (
    <footer className="w-full bg-[#1F2020]">
      <div className="max-w-8xl mx-auto px-3 sm:px-5 lg:px-8 py-8 sm:py-10">
        <section className="rounded-2xl sm:rounded-3xl border border-[#F3DCD1] bg-[#FFF8F4] p-3 sm:p-5">
          <div className="bg-[#302D2B] rounded-2xl sm:rounded-3xl px-5 py-7 sm:px-8 sm:py-9 lg:px-10 lg:py-10 shadow-xl shadow-slate-900/10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-7">
                <p className="text-emerald-300 text-[10px] sm:text-xs font-extrabold tracking-[0.2em] uppercase mb-4">
                  Zero-Waste PG Dining
                </p>

                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-tight tracking-tight">
                  Get Started With FoodWise Today
                </h2>

                <p className="text-sm sm:text-base text-slate-300 leading-6 mt-4 max-w-xl">
                  Reserve meals in seconds on any mobile or desktop browser and
                  get timely reminders before daily kitchen cutoffs.
                </p>

                <div className="flex flex-col sm:flex-row flex-wrap gap-3 mt-6">
                  <Link
                    to="/book"
                    className="inline-flex items-center justify-center gap-3 bg-[#CF102D] hover:bg-red-700 text-white px-5 sm:px-6 py-3 rounded-full text-sm font-bold transition-all duration-300 hover:-translate-y-0.5 shadow-lg shadow-red-950/20"
                  >
                    Book Today's Meal
                    <ArrowRight size={17} />
                  </Link>

                  <Link
                    to="/meals"
                    className="inline-flex items-center justify-center gap-2 border border-white/20 hover:bg-white/10 text-white px-5 sm:px-6 py-3 rounded-full text-sm font-semibold transition-all duration-300"
                  >
                    View Weekly Pass
                    <span className="text-emerald-300">(Save 15%)</span>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="bg-[#FFF8F4] rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-lg">
                  <div className="flex items-center justify-between gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#CF102D] flex items-center justify-center text-white">
                      <Utensils size={20} />
                    </div>

                    <div className="inline-flex items-center gap-2 bg-[#FFF0C2] text-[#805B16] px-3 py-2 rounded-full text-[10px] sm:text-xs font-medium whitespace-nowrap">
                      <Clock size={12} />
                      Closes 11:30 AM
                    </div>
                  </div>

                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 mt-4">
                    Real-Time Demand Counter
                  </h3>

                  <p className="text-sm text-slate-600 mt-1">
                    Lunch · 142 trays locked in today
                  </p>

                  <div className="mt-5 bg-[#7EF0C2] rounded-xl px-4 py-3">
                    <div className="flex items-center justify-between gap-3 text-xs sm:text-sm font-semibold text-emerald-950">
                      <span className="inline-flex items-center gap-2">
                        <Leaf size={15} />
                        Zero-waste prep match
                      </span>

                      <span>94%</span>
                    </div>

                    <div className="w-full h-1.5 rounded-full bg-emerald-900/15 mt-3 overflow-hidden">
                      <div className="h-full w-[94%] rounded-full bg-emerald-800" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-[#F0DCD2] mt-6 sm:mt-7 pt-5 sm:pt-6">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-5">
              <div className="flex flex-wrap items-center justify-center gap-3">
                <div className="w-9 h-9 bg-[#CF102D] text-white rounded-full flex items-center justify-center text-xs font-extrabold shrink-0">
                  FW
                </div>

                <h3 className="font-bold text-base text-slate-900">
                  Food<span className="text-secondary">Wise</span>
                </h3>

                <span className="text-xs sm:text-sm text-slate-600 text-center">
                  © 2026 Smart PG Management & Food Waste Reduction
                </span>
              </div>

              <div className="flex flex-wrap justify-center items-center gap-x-5 sm:gap-x-6 gap-y-3">
                <Link
                  to="/"
                  className="text-xs sm:text-sm font-medium text-slate-700 hover:text-secondary transition-colors"
                >
                  Home
                </Link>

                <Link
                  to="/meals"
                  className="text-xs sm:text-sm font-medium text-slate-700 hover:text-secondary transition-colors"
                >
                  Today's Meals
                </Link>

                <Link
                  to="/book"
                  className="text-xs sm:text-sm font-medium text-slate-700 hover:text-secondary transition-colors"
                >
                  Book a Meal
                </Link>

                <Link
                  to="/admin-dashboard"
                  className="text-xs sm:text-sm font-medium text-slate-700 hover:text-secondary transition-colors"
                >
                  Admin Portal
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </footer>
  );
}
