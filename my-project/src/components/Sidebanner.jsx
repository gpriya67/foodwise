import { useState, useEffect } from "react";
import { ArrowRight, Leaf, ChevronLeft, ChevronRight } from "lucide-react";

const images = [
  "/assets/home-banner-1.png",
  "/assets/home-banner-2.png",
  "/assets/home-banner-3.png",
];

const dishes = [
  {
    title: "Chapathi",
    description:
      "Soft, freshly prepared chapathis served with a flavourful curry, made with fresh ingredients for a wholesome, satisfying, and delicious meal.",
    category: "Today's Special · Dinner",
    type: "Veg",
    cutoff: "Closes 6:00 PM",
    booked: "142 students booked",
    image: images[0],
  },
  {
    title: "Curd Rice",
    description:
      "Creamy, refreshing curd rice blended with soft rice and fresh curd, garnished with aromatic spices and served for a comforting, wholesome meal.",
    category: "Today's Special · Lunch",
    type: "Veg",
    cutoff: "Closes 11:30 AM",
    booked: "128 students booked",
    image: images[1],
  },
  {
    title: "Sambar Rice",
    description:
      "Comforting rice cooked with flavorful lentils, fresh vegetables, and aromatic South Indian spices, served hot for a wholesome and satisfying meal.",
    category: "Today's Special · Lunch",
    type: "Veg",
    cutoff: "Closes 11:30 AM",
    booked: "96 students booked",
    image: images[2],
  },
];

const Sidebanner = () => {
  const [current, setCurrent] = useState(0);

  const next = () => {
    setCurrent((prev) => (prev + 1) % dishes.length);
  };

  const prev = () => {
    setCurrent((prev) => (prev - 1 + dishes.length) % dishes.length);
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      setCurrent((prev) => (prev + 1) % dishes.length);
    }, 5000);

    return () => clearTimeout(timeout);
  }, [current]);

  const dish = dishes[current];

  return (
    <div className="relative w-full min-h-[420px] sm:min-h-[480px] lg:min-h-[520px] overflow-hidden  bg-[#302D2B] shadow-lg ">
      <div className="absolute inset-0 ">
        {dishes.map((item, index) => (
          <img
            key={index}
            src={item.image}
            alt={item.title}
            className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-700 ${
              current === index ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
      </div>

      <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/65 to-black/20" />

      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/10" />

      <div className="relative z-10 min-h-[420px] sm:min-h-[480px] lg:min-h-[520px] flex flex-col justify-between p-5 sm:p-8 lg:p-10 xl:p-12">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-28">
          <span className="rounded-full bg-[#CF102D] px-3 sm:px-4 py-2 text-[10px] sm:text-xs font-bold text-white ">
            {dish.category}
          </span>

          <span className="inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-2 text-[10px] sm:text-xs font-semibold text-slate-800">
            <span
              className={`w-2 h-2 rounded-full ${
                dish.type === "Veg" ? "bg-green-600" : "bg-red-600"
              }`}
            />
            {dish.type}
          </span>

          <span className="rounded-full bg-[#FFF0C2] px-3 sm:px-4 py-2 text-[10px] sm:text-xs font-medium text-[#805B16]">
            {dish.cutoff}
          </span>
        </div>

        <div className="max-w-2xl sm:mt-1 mb-8 ">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold leading-tight tracking-tight text-white">
            {dish.title}
          </h2>

          <p className="mt-4 max-w-xl text-sm sm:text-base leading-6 sm:leading-7 text-white/85">
            {dish.description}
          </p>

          <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
            <button
              onClick={() => {
                window.location.href = "/book";
              }}
              className="inline-flex items-center cursor-pointer justify-center gap-3 rounded-full bg-[#CF102D] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-950/20 transition hover:bg-red-700 hover:-translate-y-0.5 w-full sm:w-fit"
            >
              Book This Meal
              <ArrowRight size={18} />
            </button>

            <div className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-300">
              <Leaf size={17} />
              {dish.booked}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
          <div className="flex flex-wrap gap-2">
            {dishes.map((item, index) => (
              <button
                key={index}
                onClick={() => setCurrent(index)}
                className={`rounded-full border px-3 sm:px-4 py-2 text-[10px] sm:text-xs font-semibold transition-all ${
                  current === index
                    ? "bg-white text-slate-900 border-white"
                    : "bg-black/25 text-white/80 border-white/20 hover:bg-white/15"
                }`}
              >
                0{index + 1} · {item.title.split(" ")[0]}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 self-end">
            <button
              onClick={prev}
              aria-label="Previous dish"
              className="w-11 h-11 rounded-full border border-white/20 bg-black/30 text-white flex items-center justify-center transition hover:bg-white/20"
            >
              <ChevronLeft size={22} />
            </button>

            <button
              onClick={next}
              aria-label="Next dish"
              className="w-11 h-11 rounded-full border border-white/20 bg-black/30 text-white flex items-center justify-center transition hover:bg-white/20"
            >
              <ChevronRight size={22} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebanner;
