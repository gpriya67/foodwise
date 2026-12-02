import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getFood, createFood, updateFood, deleteFood } from "../api/food.api";
import { useNavigate } from "react-router-dom";

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const EMPTY_FORM = { day: "", breakfast: "", lunch: "", dinner: "" };

const MEAL_TIMES = {
  breakfast: { cutoff: 7 * 60, end: 9 * 60 + 30, cutoffLabel: "7:00 AM" },
  lunch: { cutoff: 11 * 60 + 30, end: 14 * 60, cutoffLabel: "11:30 AM" },
  dinner: { cutoff: 18 * 60, end: 21 * 60 + 30, cutoffLabel: "6:00 PM" },
};
const MEAL_ORDER = ["breakfast", "lunch", "dinner"];

const getMealStates = (nowMin, isToday) => {
  const states = {};
  if (!isToday) {
    MEAL_ORDER.forEach((k) => (states[k] = "later"));
    return states;
  }
  const activeKey = MEAL_ORDER.find((k) => nowMin < MEAL_TIMES[k].end);
  MEAL_ORDER.forEach((k) => {
    if (nowMin >= MEAL_TIMES[k].end) states[k] = "served";
    else if (k === activeKey)
      states[k] = nowMin < MEAL_TIMES[k].cutoff ? "available" : "serving";
    else states[k] = "upcoming";
  });
  return states;
};

const isActiveState = (s) => s === "available" || s === "serving";

const MealBadge = ({ state, mealKey }) => {
  const label = MEAL_TIMES[mealKey].cutoffLabel;

  if (isActiveState(state)) {
    return (
      <span className="bg-green-100 text-green-700 text-xs px-3 py-1 rounded-full shrink-0 inline-flex items-center gap-2">
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-600" />
        </span>
        {state === "available"
          ? `Available now · Closes ${label}`
          : "Serving now"}
      </span>
    );
  }

  if (state === "served") {
    return (
      <span className="bg-slate-100 text-slate-500 text-xs px-3 py-1 rounded-full shrink-0">
        Served
      </span>
    );
  }

  return (
    <span className="bg-slate-100 text-slate-600 text-xs px-3 py-1 rounded-full shrink-0">
      Closes {label}
    </span>
  );
};

const DAY_MEAL_IMAGES = {
  Monday: {
    breakfast: {
      Idly: "/assets/sofy idly.png",
      "Coconut Chutney": "/assets/Rustic Coconut Chutney.png",
      Sambar: "/assets/Indian Sambar.png",
    },
    lunch: {
      Rice: "/assets/rice.png",
      Sambar: "/assets/Indian Sambar.png",
      Rasam: "/assets/Rasam.png",
      Poriyal: "/assets/porial.png",
      Curd: "/assets/curd.png",
    },
    dinner: {
      Chapati: "/assets/Chappathi.png",
      "Vegetable Kurma": "/assets/Vegetable Kurma.png",
    },
  },

  Tuesday: {
    breakfast: {
      Dosa: "/assets/Dosa.png",
      Sambar: "/assets/Indian Sambar.png",
      "Coconut Chutney": "/assets/Rustic Coconut Chutney.png",
    },
    lunch: {
      Rice: "/assets/rice.png",
      ChickenCurry: "/assets/Chicken curry.png",
      Sambar: "/assets/Indian Sambar.png",
      Rasam: "/assets/Rasam.png",
      BeansPoriyal: "/assets/Beans-poriyal.png",
      Curd: "/assets/curd.png",
    },
    dinner: {
      Poori: "/assets/Poori.png",
      PotatoMasala: "/assets/masala.png",
    },
  },

  Wednesday: {
    breakfast: {
      Pongal: "/assets/pongal.png",
      Sambar: "/assets/Indian Sambar.png",
      "Coconut Chutney": "/assets/Rustic Coconut Chutney.png",
    },
    lunch: {
      Rice: "/assets/rice.png",
      Sambar: "/assets/Indian Sambar.png",
      "Potato Fry": "/assets/Potato Fry.png",
      Rasam: "/assets/Rasam.png",
      Curd: "/assets/curd.png",
    },
    dinner: {
      Chapati: "/assets/Chappathi.png",
      "Vegetable Kurma": "/assets/Vegetable Kurma.png",
    },
  },

  Thursday: {
    breakfast: {
      Idli: "/assets/sofy idly.png",
      "Tomato Chutney": "/assets/Tomato chutany.png",
      Sambar: "/assets/Indian Sambar.png",
    },
    lunch: {
      rice: "/assets/rice.png",
      "Drumstick Sambar": "/assets/Drumstick Sambar.png",
      "Carrot Poriyal": "/assets/Carrot Poriyal.png",
      Appalam: "/assets/Papad.png",
      Curd: "/assets/curd.png",
    },
    dinner: {
      "Vegetable Fried Rice": "/assets/VegFriesRice.png",
      "Gobi Manchurian": "/assets/gobi.png",
    },
  },

  Friday: {
    breakfast: {
      Poori: "/assets/Poori.png",
      PotatoMasala: "/assets/masala.png",
      "Coconut Chutney": "/assets/Rustic Coconut Chutney.png",
    },
    lunch: {
      Rice: "/assets/rice.png",
      ChickenBiryani: "/assets/Chicken briyani.png",
      OnionRaita: "/assets/Onion Raita.png",
      BoiledEgg: "/assets/Boil egg.png",
    },
    dinner: {
      Chapati: "/assets/Chappathi.png",
      ChanaMasala: "/assets/Chana-masala.png",
    },
  },
  Saturday: {
    breakfast: {
      Puttu: "/assets/Puttu.png",
      KadalaCurry: "/assets/Kadala Curry.png",
      Banana: "/public/assets/Banana.png",
    },
    lunch: {
      Rice: "/assets/rice.png",
      FishCurry: "/assets/Fish Curry.png",
      CabbagePoriyal: "",
      Rasam: "/assets/Rasam.png",
      Curd: "/assets/curd.png",
    },
    dinner: {
      VegNoodles: "/assets/Fried Noodles.png",
      GobiManchurian: "/assets/gobi.png",
    },
  },
  Sunday: {
    breakfast: {
      MasalaDosa: "/assets/masala-dosa.png",
      Sambar: "/assets/Indian Sambar.png",
      CoconutChutney: "/assets/Rustic Coconut Chutney.png",
    },
    lunch: {
      ChickenBiryani: "/assets/Chicken briyani.png",
      OnionRaita: "/assets/Onion Raita.png",
      BoiledEgg: "/assets/Boil egg.png",
      BrinjalCurry: "/assets/Brinjal Curry.png",
    },
    dinner: {
      Appam: "/assets/Appam.png",
      VegetableStew: "/assets/Vegetable Stew.png",
    },
  },
};

const normalize = (text) =>
  String(text ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

const findMealImage = (day, mealTime, name) => {
  const group = DAY_MEAL_IMAGES[day]?.[mealTime];
  if (!group) return null;

  const key = normalize(name);
  const match = Object.entries(group).find(([k]) => normalize(k) === key);

  return match ? encodeURI(match[1]) : null;
};

const getId = (item) => item?._id ?? item?.id;

const getErrorMessage = (err, fallback) =>
  err.response?.data?.message || err.message || fallback;

const mealsToText = (list) =>
  Array.isArray(list) ? list.map((m) => m.name).join(", ") : "";

const textToMeals = (text, existing = []) =>
  text
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((name) => existing.find((m) => m.name === name) || { name });

const MealImage = ({ src, name }) => {
  return (
    <img
      src={src || "/images/food-placeholder.png"}
      alt={name}
      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 "
    />
  );
};

const MealItems = ({ items, day, mealTime }) => {
  useEffect(() => {
    if (!import.meta.env.DEV || !Array.isArray(items)) return;

    const missing = items
      .filter((m) => !findMealImage(day, mealTime, m.name))
      .map((m) => m.name);

    if (missing.length > 0) {
      console.info(`[No image] ${day} / ${mealTime}:`, missing);
    }
  }, [items, day, mealTime]);

  if (!Array.isArray(items) || items.length === 0) {
    return (
      <p className="text-slate-400 text-sm py-5 text-center ">No meals added</p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3">
      {items.map((m, i) => (
        <div
          key={m._id ?? i}
          className={`relative overflow-hidden rounded-2xl group
            ${i === 0 ? "col-span-2 h-44" : "h-36"}
          `}
        >
          <MealImage src={findMealImage(day, mealTime, m.name)} name={m.name} />

          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent pointer-events-none" />

          <span className="absolute top-2 left-2 bg-white text-green-700 text-[10px] font-semibold px-2 py-1 rounded-full">
            Veg
          </span>

          <div className="absolute bottom-0 left-0 p-3 text-white pointer-events-none">
            <h4 className="font-bold text-sm">{m.name}</h4>

            <p className="text-[11px] text-gray-200">Freshly prepared</p>
          </div>
        </div>
      ))}
    </div>
  );
};

const TodaysMeals = () => {
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
  });

  const navigate = useNavigate();

  const [selectedDay, setSelectedDay] = useState(today);
  const [foodList, setFoodList] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [nowMin, setNowMin] = useState(() => {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  });

  useEffect(() => {
    const t = setInterval(() => {
      const d = new Date();
      setNowMin(d.getHours() * 60 + d.getMinutes());
    }, 60000);
    return () => clearInterval(t);
  }, []);

  const mealStates = getMealStates(nowMin, selectedDay === today);

  const fetchFood = useCallback(async () => {
    try {
      setLoading(true);

      const response = await getFood();
      const foods = Array.isArray(response) ? response : response?.data;

      if (!Array.isArray(foods)) {
        throw new Error("Invalid food API response format");
      }

      setFoodList(foods);
    } catch (err) {
      console.error("API Error:", err);
      toast.error(getErrorMessage(err, "Failed to fetch food"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFood();
  }, [fetchFood]);

  const selectedMenu = foodList.find(
    (itm) => itm.day?.toLowerCase() === selectedDay.toLowerCase(),
  );

  const openCreateForm = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, day: selectedDay });
    setShowForm(true);
  };

  const openEditForm = (item) => {
    setEditingId(getId(item));
    setForm({
      day: item.day || "",
      breakfast: mealsToText(item.meals?.breakfast),
      lunch: mealsToText(item.meals?.lunch),
      dinner: mealsToText(item.meals?.dinner),
    });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.day ||
      !form.breakfast.trim() ||
      !form.lunch.trim() ||
      !form.dinner.trim()
    ) {
      toast.error("Please fill in all fields.");
      return;
    }

    const existing = editingId
      ? foodList.find((f) => getId(f) === editingId)?.meals
      : null;

    const payload = {
      day: form.day,
      meals: {
        breakfast: textToMeals(form.breakfast, existing?.breakfast),
        lunch: textToMeals(form.lunch, existing?.lunch),
        dinner: textToMeals(form.dinner, existing?.dinner),
      },
    };

    try {
      setSaving(true);

      if (editingId) {
        await updateFood(editingId, payload);
        toast.success("Menu updated successfully!");
      } else {
        await createFood(payload);
        toast.success("Menu added successfully!");
      }

      await fetchFood();
      setSelectedDay(payload.day);
      closeForm();
    } catch (err) {
      console.error("Save Error:", err);
      toast.error(getErrorMessage(err, "Failed to save menu"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (item) => {
    const id = getId(item);
    toast((t) => (
      <div className="flex items-center gap-3 text-sm">
        <span>Delete the menu for {item.day}?</span>
        <button
          type="button"
          onClick={() => toast.dismiss(t.id)}
          className="px-2.5 py-1 rounded border border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={async () => {
            toast.dismiss(t.id);
            try {
              setDeletingId(id);
              await deleteFood(id);
              toast.success("Menu deleted.");
              await fetchFood();
            } catch (err) {
              console.error("Delete Error:", err);
              toast.error(getErrorMessage(err, "Failed to delete menu"));
            } finally {
              setDeletingId(null);
            }
          }}
          className="px-2.5 py-1 rounded bg-red-600 text-white hover:bg-red-700 cursor-pointer"
        >
          Delete
        </button>
      </div>
    ));
  };

  return (
    <div className="px-4 sm:px-8 lg:px-20 py-5 mt-28 md:mt-28">
      <div className="max-w-8xl">
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-2 sm:gap-2">
          {DAYS.map((day) => (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className={`relative w-full px-2 sm:px-4 py-2.5 text-xs sm:text-sm font-semibold cursor-pointer
        border transition-all duration-200
        ${
          selectedDay === day
            ? "bg-red-700 text-white border-red-700 shadow-sm"
            : "bg-white text-slate-800 border-red-200 hover:bg-red-50 hover:border-red-400"
        }`}
            >
              {day}

              {today === day && (
                <span className="absolute -top-2.5 right-0 bg-emerald-700 text-white text-[9px] sm:text-[10px] font-bold px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full shadow-sm">
                  TODAY
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="space-y-6 mt-8">
          {loading ? (
            <p className="text-center text-slate-500 py-8">Loading menu...</p>
          ) : (
            <>
              {selectedMenu ? (
                <div className="">
                  <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start gap-2 lg:gap-6">
                    <div className="mb-2 lg:mb-4">
                      <h2 className="text-2xl sm:text-3xl font-bold text-white">
                        Day {DAYS.indexOf(selectedDay) + 1} - {selectedDay}
                      </h2>
                      <span className="block text-white font-bold text-sm sm:text-[16px] mt-1">
                        Pre-book your meals before cutoff so our kitchen
                        prepares the exact portions needed.
                      </span>
                    </div>

                    <div className="flex justify-center lg:justify-end my-4 lg:my-6">
                      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 bg-white border border-[#F0B9AD] rounded-3xl sm:rounded-full px-4 py-2 shadow-sm">
                        <span className="text-xl sm:text-2xl text-emerald-700">
                          🌿
                        </span>

                        <span className="text-base sm:text-lg font-bold text-slate-900 sm:whitespace-nowrap">
                          386 meals pre-booked today
                        </span>

                        <span className="bg-[#82F5C1] text-emerald-800 text-sm sm:text-base font-medium px-4 sm:px-5 py-1.5 sm:py-2 rounded-full sm:whitespace-nowrap">
                          94% zero-waste target
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="">
                    <div className="grid grid-cols-1 w-fit md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 items-start">
                      <div
                        className={`bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-lg transition ${
                          isActiveState(mealStates.breakfast)
                            ? "border-2 border-green-600"
                            : "border border-amber-200"
                        }`}
                      >
                        <div className="p-4 sm:p-5 flex items-center justify-between gap-2 border-b border-gray-100">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="bg-amber-100 p-2.5 sm:p-3 rounded-lg text-xl sm:text-2xl shrink-0">
                              🌅
                            </div>
                            <div className="min-w-0">
                              <h3 className="text-lg sm:text-xl font-bold text-gray-800">
                                Breakfast
                              </h3>
                              <p className="text-xs text-gray-500">
                                7:30 – 9:30 AM
                              </p>
                            </div>
                          </div>

                          <MealBadge
                            state={mealStates.breakfast}
                            mealKey="breakfast"
                          />
                        </div>

                        <div className="p-4 meal-scroll max-h-[376px] overflow-x-auto overflow-x-hidden overscroll-contain pr-1">
                          <MealItems
                            items={selectedMenu.meals?.breakfast}
                            day={selectedDay}
                            mealTime="breakfast"
                          />
                        </div>

                        <div className="p-4 border-t border-gray-100 flex flex-wrap justify-between items-center gap-3">
                          <div>
                            <p className="font-semibold text-gray-800">
                              128 booked
                            </p>
                            <p className="text-xs text-gray-500">
                              Freshly prepared
                            </p>
                          </div>

                          <button
                            className=" bg-red-700 hover:bg-red-800 cursor-pointer text-white px-4 sm:px-5 py-2.5 rounded-full text-sm font-semibold transition whitespace-nowrap"
                            onClick={() => navigate("/book")}
                          >
                            Book Breakfast →
                          </button>
                        </div>
                      </div>

                      <div
                        className={`bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-lg transition ${
                          isActiveState(mealStates.lunch)
                            ? "border-2 border-green-600"
                            : "border border-green-200"
                        }`}
                      >
                        <div className="p-4 sm:p-5 flex items-center justify-between gap-2 border-b border-gray-100">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="bg-green-100 p-2.5 sm:p-3 rounded-lg text-xl sm:text-2xl shrink-0">
                              ☀️
                            </div>
                            <div className="min-w-0">
                              <h3 className="text-lg sm:text-xl font-bold text-gray-800">
                                Lunch
                              </h3>
                              <p className="text-xs text-gray-500">
                                12:30 – 2:00 PM
                              </p>
                            </div>
                          </div>

                          <MealBadge state={mealStates.lunch} mealKey="lunch" />
                        </div>

                        <div className="p-4 meal-scroll max-h-[376px] overflow-x-auto overflow-x-hidden overscroll-contain pr-1">
                          <MealItems
                            items={selectedMenu.meals?.lunch}
                            day={selectedDay}
                            mealTime="lunch"
                          />
                        </div>

                        <div className="p-4 border-t border-gray-100 flex flex-wrap justify-between items-center gap-3">
                          <div>
                            <p className="font-semibold text-gray-800">
                              142 booked
                            </p>
                            <p className="text-xs text-gray-500">
                              Included in weekly pass
                            </p>
                          </div>

                          <button
                            className="bg-red-700 hover:bg-red-800 cursor-pointer text-white px-4 sm:px-5 py-2.5 rounded-full text-sm font-semibold transition whitespace-nowrap "
                            onClick={() => navigate("/book")}
                          >
                            Book Lunch →
                          </button>
                        </div>
                      </div>

                      <div
                        className={`bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-lg transition md:col-span-2 lg:col-span-1 ${
                          isActiveState(mealStates.dinner)
                            ? "border-2 border-green-600"
                            : "border border-indigo-200"
                        }`}
                      >
                        <div className="p-4 sm:p-5 flex items-center justify-between gap-2 border-b border-gray-100">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="bg-indigo-100 p-2.5 sm:p-3 rounded-lg text-xl sm:text-2xl shrink-0">
                              🌙
                            </div>
                            <div className="min-w-0">
                              <h3 className="text-lg sm:text-xl font-bold text-gray-800">
                                Dinner
                              </h3>
                              <p className="text-xs text-gray-500">
                                7:30 – 9:30 PM
                              </p>
                            </div>
                          </div>

                          <MealBadge
                            state={mealStates.dinner}
                            mealKey="dinner"
                          />
                        </div>

                        <div className="p-4 meal-scroll max-h-[376px] overflow-x-auto overflow-x-hidden overscroll-contain pr-1">
                          <MealItems
                            items={selectedMenu.meals?.dinner}
                            day={selectedDay}
                            mealTime="dinner"
                          />
                        </div>

                        <div className="p-4 border-t border-gray-100 flex flex-wrap justify-between items-center gap-3">
                          <div>
                            <p className="font-semibold text-gray-800">
                              116 booked
                            </p>
                            <p className="text-xs text-gray-500">
                              Included in weekly pass
                            </p>
                          </div>

                          <button
                            className="bg-red-700 hover:bg-red-800 cursor-pointer text-white px-4 sm:px-5 py-2.5 rounded-full text-sm font-semibold transition whitespace-nowrap"
                            onClick={() => navigate("/book")}
                          >
                            Book Dinner →
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-slate-500">
                    No menu available for {selectedDay}.
                  </p>
                  <button
                    onClick={openCreateForm}
                    className="mt-4 px-5 py-3 rounded-xl bg-red-600 text-white hover:bg-red-700 transition"
                  >
                    Add menu for {selectedDay}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white rounded-2xl p-4 sm:p-6 shadow-xl">
            <h3 className="text-xl font-bold text-slate-800 mb-4">
              {editingId ? "Edit menu" : "Add menu"}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Day
                </label>
                <select
                  name="day"
                  value={form.day}
                  onChange={handleChange}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <option value="" disabled>
                    Select a day
                  </option>
                  {DAYS.map((day) => (
                    <option key={day} value={day}>
                      {day}
                    </option>
                  ))}
                </select>
              </div>

              {[
                { name: "breakfast", label: "Breakfast" },
                { name: "lunch", label: "Lunch" },
                { name: "dinner", label: "Dinner" },
              ].map((field) => (
                <div key={field.name}>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    {field.label}
                  </label>
                  <input
                    type="text"
                    name={field.name}
                    value={form[field.name]}
                    onChange={handleChange}
                    placeholder={`e.g. ${
                      field.name === "breakfast"
                        ? "Idly, Sambar"
                        : field.name === "lunch"
                          ? "Rice, Sambar, Potato Fry"
                          : "Chapati, Vegetable Kurma"
                    }`}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>
              ))}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:opacity-60 transition"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save changes"
                      : "Add menu"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TodaysMeals;
