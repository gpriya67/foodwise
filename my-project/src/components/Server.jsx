import React, { useState } from "react";
import {
  Smartphone,
  Bike,
  BadgeCheck,
  Utensils,
  Coffee,
  Sandwich,
  Soup,
  Clock,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

const Server = () => {
  const features = [
    {
      icon: Smartphone,
      title: "Easy To Order",
      description:
        "You only need a few steps to book or cancel meals before daily cutoffs directly from your phone.",
      footer: "Instant 1-Tap Booking",
      color: "text-[#CF102D]",
    },
    {
      icon: Bike,
      title: "Punctual Food Prep",
      description:
        "Hot meals ready precisely on time, prepared strictly according to verified student booking counts.",
      footer: "On-Time Dining",
      color: "text-[#CF102D]",
    },
    {
      icon: BadgeCheck,
      title: "Audit & Zero Waste",
      description:
        "Not only top quality ingredients, but measured tracking of prepared vs consumed as leftovers.",
      footer: "98.5% Efficiency",
      color: "text-green-700",
    },
  ];

  const meals = [
    {
      id: 1,
      name: "Breakfast Special",
      category: "Breakfast",
      description: "Fresh idli, sambar and coconut chutney",
      price: 40,
      time: "7:00 AM - 9:00 AM",
      emoji: "🍳",
      bg: "bg-orange-50",
    },
    {
      id: 2,
      name: "South Indian Lunch",
      category: "Lunch",
      description: "Rice, sambar, poriyal and curd",
      price: 70,
      time: "12:00 PM - 2:00 PM",
      emoji: "🍛",
      bg: "bg-red-50",
    },
    {
      id: 3,
      name: "Dinner Special",
      category: "Dinner",
      description: "Chapati, vegetable curry and rice",
      price: 60,
      time: "7:00 PM - 9:00 PM",
      emoji: "🍲",
      bg: "bg-green-50",
    },
  ];

  const filters = [
    { name: "All Meals", icon: Utensils },
    { name: "Breakfast", icon: Coffee },
    { name: "Lunch", icon: Sandwich },
    { name: "Dinner", icon: Soup },
  ];

  const [activeFilter, setActiveFilter] = useState("All Meals");

  const filteredMeals =
    activeFilter === "All Meals"
      ? meals
      : meals.filter((meal) => meal.category === activeFilter);
 
return (
  <section className="w-full max-w-8xl mx-auto mb-6 px-3 sm:px-5 lg:px-8">

    <div className=" rounded-4xl border border-white bg-transparent px-4 py-8 sm:px-7 sm:py-10 lg:px-10 lg:py-12">

      <div className="mb-7 sm:mb-9">

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">

          <p className="inline-flex items-center gap-2 text-[10px] sm:text-xs font-extrabold tracking-widest uppercase text-[#CF102D]">
            <span className="w-2 h-2 rounded-full bg-[#CF102D]" />
            What We Serve
          </p>

          <div className="inline-flex items-center gap-2 rounded-full border border-[#F2D5CA] bg-white px-3 py-2 text-[10px] sm:text-xs font-medium text-slate-700 w-fit">
            <span className="w-2 h-2 rounded-full bg-green-500" />
            Built for hostel & PG dining
          </div>
        </div>

        <h2 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl leading-tight font-bold tracking-tight text-white">
          Your Favourite Food &{" "}
          <span className="text-secondary">
            Smart PG Partner
          </span>
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">

        <div className="lg:col-span-4 bg-[#302D2B] rounded-2xl sm:rounded-3xl p-5 sm:p-7 lg:p-6 xl:p-8 text-white flex flex-col justify-between min-h-[300px] sm:min-h-[350px]">

          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/10 px-3 py-1.5 text-[10px] font-semibold text-emerald-300 mb-5">
              <CheckCircle2 size={13} />
              Instant 1-Tap Booking
            </div>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                <Smartphone size={21} className="text-white" />
              </div>

              <h3 className="text-xl sm:text-2xl font-bold">
                Easy To Order
              </h3>
            </div>

            <p className="text-sm text-slate-300 leading-6 max-w-sm">
              You only need a few steps to book or cancel meals before daily cutoffs directly from your phone.
            </p>
          </div>

          <div className="mt-8 rounded-2xl bg-white/10 border border-white/10 p-4 flex items-center justify-between gap-3">

            <div>
              <p className="text-xs font-semibold text-white">
                Today's Lunch · Biryani
              </p>

              <p className="text-[10px] text-slate-300 mt-1">
                Cutoff closes at 11:30 AM
              </p>
            </div>

            <ArrowRight size={18} className="text-red-400 shrink-0" />
          </div>
        </div>

        <div className="lg:col-span-8 grid grid-cols-1 gap-4 sm:gap-5">

          <div className="rounded-2xl sm:rounded-3xl border border-[#F2D5CA] bg-white p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">

            <div className="flex-1">
              <div className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-3 py-1 text-[10px] font-semibold text-orange-700 mb-3">
                <Clock size={12} />
                On-Time Dining
              </div>

              <div className="flex items-center gap-3 mb-2">
                <Bike size={22} className="text-secondary shrink-0" />

                <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                  Punctual Food Prep
                </h3>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-5 max-w-lg">
                Hot meals ready precisely on time, prepared strictly according to verified student booking counts.
              </p>
            </div>

            <div className="w-full sm:w-28 lg:w-32 h-36 sm:h-28 lg:h-32 rounded-2xl overflow-hidden shrink-0">
              <img
                src="/assets/Chicken briyani.png"
                alt="Freshly prepared Indian meal"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="rounded-2xl sm:rounded-3xl bg-[#7EF0C2] p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">

            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <BadgeCheck size={24} className="text-emerald-800 shrink-0" />

                <h3 className="text-lg sm:text-xl font-bold text-emerald-950">
                  Audit & Zero Waste
                </h3>
              </div>

              <p className="text-xs sm:text-sm text-emerald-900 leading-5 max-w-lg">
                Top-quality ingredients paired with measured tracking of prepared vs. consumed trays so leftovers stay near zero.
              </p>
            </div>

            <div className="bg-white rounded-2xl px-5 py-4 text-center shrink-0 min-w-[100px]">
              <p className="text-2xl font-extrabold text-emerald-900">
                98.5%
              </p>

              <p className="text-[10px] font-semibold tracking-wide text-emerald-700 uppercase">
                Efficiency
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 sm:mt-7 pt-4 border-t border-[#F2D5CA] grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">

        <div className="flex items-center gap-2 text-xs text-white">
          <Coffee size={15} className="text-orange-500" />
          <span>
            Breakfast cutoff: <strong>8:30 AM</strong>
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs text-white sm:justify-center">
          <Utensils size={15} className="text-secondary" />
          <span>
            Lunch cutoff: <strong>11:30 AM</strong>
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs text-white sm:justify-end">
          <Clock size={15} className="text-blue-500" />
          <span>
            Dinner cutoff: <strong>6:00 PM</strong>
          </span>
        </div>
      </div>
    </div>
  </section>
);

};

export default Server;
