import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const meals = [
  {
    name: "Breakfast",
    time: "7:30 AM - 9:30 AM",
    menu: "Idly, Pori, Potato Masala, Chutney",
    price: "₹40",
    image: "/assets/idly.png",
    status: "Served",
    color: "bg-orange-50",
  },
  {
    name: "Lunch",
    time: "11:30 AM - 2:00 PM",
    menu: "Chicken Biryani, Rice, Raita",
    price: "₹70",
    image: "/assets/Chicken briyani.png",
    status: "Reserve",
    color: "bg-green-50",
  },
  {
    name: "Dinner",
    time: "7:00 PM - 9:30 PM",
    menu: "Chapati, Chana Masala",
    price: "₹60",
    image: "/assets/Chappathi.png",
    status: "Closes 8 PM",
    color: "bg-red-50",
  },
];

const Main = () => {
  const [selectedMeal, setSelectedMeal] = useState("Lunch");

  const navigate = useNavigate();

  return (
    <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
      <div className="bg-[#1F2020] text-white rounded-3xl p-6 md:p-8 lg:p-10 flex flex-col justify-between min-h-[440px]">
        <div>
          <span className="inline-flex items-center gap-2 bg-[#44423d] text-green-300 rounded-full px-4 py-2 text-xs font-bold mb-6">
            <span className="w-2 h-2 rounded-full bg-green-400"></span>
            Zero Food Waste · Smart PG Pilot
          </span>

          <h1 className="text-3xl md:text-4xl xl:text-[42px] leading-tight font-extrabold tracking-tight">
            Book your PG meals before cutoff,{" "}
            <span className="text-[#ff968c]">cook only what is needed</span>
          </h1>

          <p className="text-gray-300 text-sm md:text-base leading-7 mt-6 max-w-lg">
            Students pick breakfast, lunch, and dinner in advance. Hostel
            kitchens prepare the exact tray count, so every plate is hot, fresh,
            and nothing goes to waste.
          </p>

          <div className="flex flex-wrap gap-3 mt-7">
            <button
              className="bg-red-600 hover:bg-red-700 text-white cursor-pointer px-6 py-3 rounded-full text-sm font-bold transition shadow-lg"
              onClick={() => navigate("/book")}
            >
              Book today's meal →
            </button>

            <button
              className="border border-gray-500 hover:bg-white cursor-pointer hover:text-black px-6 py-3 rounded-full text-sm font-bold transition"
              onClick={() => navigate("/meals")}
            >
              See today's menu
            </button>
          </div>
        </div>

        <div className="border-t border-gray-600 mt-8 pt-5 flex flex-wrap justify-between items-center gap-4">
          <div>
            <p className="text-green-400 text-xs font-bold">
              LIVE KITCHEN ACCURACY
            </p>
            <h3 className="text-lg font-bold mt-1">
              94% trays matched · 386 kg saved
            </h3>
          </div>
        </div>
      </div>

      <div className=" flex justify-center items-center">
        <img
          src="/assets/idly.png"
          alt="Fresh PG food"
          className="  inset-0 w-auto h-[360px] object-fit transition-transform  items-center duration-700 group-hover:scale-105"
        />
      </div>
    </section>
  );
};

export default Main;
