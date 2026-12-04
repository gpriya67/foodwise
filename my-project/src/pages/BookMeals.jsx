import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { getFood, createFood, updateFood, deleteFood } from "../api/food.api";
import {
  Coffee,
  Sun,
  Moon,
  CheckCircle2,
  Leaf,
  Utensils,
  ShoppingBag,
  ArrowRight,
  Ticket,
} from "lucide-react";
import {
  createBooking,
  cancelBooking,
  getMyBookings,
} from "../api/booking.api";

const RED = "#C8102E";
const GREEN = "#0F8F6B";
const BORDER = "#F1DCD6";

const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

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

const MEAL_ORDER = ["breakfast", "lunch", "dinner"];

const MEAL_CONFIG = {
  breakfast: {
    label: "Breakfast",
    window: "7:30 – 9:30 AM",
    deadlineLabel: "7:00 AM",
    deadlineHour: 7,
    deadlineMinute: 0,
    price: 40,
    icon: Coffee,
  },
  lunch: {
    label: "Lunch",
    window: "12:30 – 2:00 PM",
    deadlineLabel: "11:30 AM",
    deadlineHour: 11,
    deadlineMinute: 30,
    price: 80,
    icon: Sun,
  },
  dinner: {
    label: "Dinner",
    window: "7:30 – 9:30 PM",
    deadlineLabel: "6:00 PM",
    deadlineHour: 18,
    deadlineMinute: 0,
    price: 60,
    icon: Moon,
  },
};

const DINING_MODES = {
  dinein: {
    label: "Dine-in (Canteen)",
    note: "Zero single-use packaging",
    icon: Utensils,
  },
  takeaway: {
    label: "Takeaway (Own Box)",
    note: "Bring a reusable container",
    icon: ShoppingBag,
  },
};

const LIGHT_DISCOUNT = 0.3;
const WEEKLY_DISCOUNT = 0.15;
const GRAMS_PER_SKIPPED_ITEM = 140;
const GRAMS_SAVED_BY_LIGHT = 60;

const NON_VEG_WORDS = ["chicken", "egg", "fish", "mutton", "prawn"];

const CANCEL_REASONS = [
  "Change of plans",
  "Booked by mistake",
  "Not feeling well",
  "Don't like the menu",
  "Other",
];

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
      Banana: "/assets/Banana.png",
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
  return match && match[1] ? encodeURI(match[1]) : null;
};

const isNonVeg = (name) =>
  NON_VEG_WORDS.some((w) => String(name).toLowerCase().includes(w));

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

const toLocalISODate = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const Row = ({ label, value }) => (
  <div className="flex items-center justify-between gap-4">
    <dt className="text-[#5B4F4F]">{label}</dt>
    <dd className="font-semibold text-right">{value}</dd>
  </div>
);

const BookMeals = () => {
  const navigate = useNavigate();
  const today = new Date().toLocaleDateString("en-US", { weekday: "long" });
  const now = new Date();
  const [foodList, setFoodList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState("single");
  const [selectedDay, setSelectedDay] = useState(today);
  const [meal, setMeal] = useState("lunch");
  const [portion, setPortion] = useState("regular");
  const [diningMode, setDiningMode] = useState("dinein");
  const [skipped, setSkipped] = useState({});
  const [myBookings, setMyBookings] = useState([]);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [smsStatus, setSmsStatus] = useState(null);
  const [showCancel, setShowCancel] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelOther, setCancelOther] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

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

  const fetchMyBookings = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setMyBookings([]);
      return;
    }
    try {
      const res = await getMyBookings();
      const list = Array.isArray(res) ? res : res?.data;
      setMyBookings(Array.isArray(list) ? list : []);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setMyBookings([]);
        return;
      }
      console.error("My bookings error:", err);
    }
  }, []);

  useEffect(() => {
    fetchMyBookings();
  }, [fetchMyBookings]);

  const dayOptions = useMemo(() => {
    const base = new Date();

    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(base);
      d.setDate(base.getDate() + i);

      const name = WEEKDAYS[d.getDay()];

      return {
        name,
        label: i === 0 ? `${name} (Today)` : name,
        date: d,
      };
    });
  }, []);

  const selectedDate = useMemo(
    () => dayOptions.find((d) => d.name === selectedDay)?.date ?? new Date(),
    [dayOptions, selectedDay],
  );

  const isClosed = (day, m) => {
    if (day !== today) return false;
    const c = MEAL_CONFIG[m];
    const h = now.getHours();
    const min = now.getMinutes();
    return (
      h > c.deadlineHour || (h === c.deadlineHour && min >= c.deadlineMinute)
    );
  };

  const closesLabel = (day, m) =>
    isClosed(day, m) ? "Closed" : `Closes ${MEAL_CONFIG[m].deadlineLabel}`;

  const firstOpenMeal = (day) =>
    MEAL_ORDER.find((m) => !isClosed(day, m)) || "dinner";

  useEffect(() => {
    setMeal(firstOpenMeal(today));
  }, []);

  const selectedMenu = foodList.find(
    (itm) => itm.day?.toLowerCase() === selectedDay.toLowerCase(),
  );

  const mealItems = selectedMenu?.meals?.[meal] ?? [];
  const cfg = MEAL_CONFIG[meal];

  const skipKey = `${selectedDay}-${meal}`;
  const skippedNames = skipped[skipKey] || [];
  const selectedItems = mealItems.filter((m) => !skippedNames.includes(m.name));

  const mealPrice =
    portion === "light"
      ? Math.round(cfg.price * (1 - LIGHT_DISCOUNT))
      : cfg.price;

  const weeklyPassPrice = Math.round(
    MEAL_ORDER.reduce((s, m) => s + MEAL_CONFIG[m].price, 0) *
      7 *
      (1 - WEEKLY_DISCOUNT),
  );

  const totalPayable = mode === "weekly" ? weeklyPassPrice : mealPrice;

  const wastePrevented =
    skippedNames.length * GRAMS_PER_SKIPPED_ITEM +
    (portion === "light" ? selectedItems.length * GRAMS_SAVED_BY_LIGHT : 0);

  const canConfirm =
    selectedItems.length > 0 && !isClosed(selectedDay, meal) && !bookingLoading;

  const booking = useMemo(() => {
    if (mode !== "single") return null;
    const dateStr = toLocalISODate(selectedDate);
    const found = myBookings.find(
      (b) =>
        String(b.bookingDate).slice(0, 10) === dateStr && b.mealType === meal,
    );
    return found ? { id: getId(found), token: found.token } : null;
  }, [myBookings, selectedDate, meal, mode]);

  const selectDay = (name) => {
    setSelectedDay(name);
    setMeal(firstOpenMeal(name));
  };

  const selectMeal = (m) => {
    if (isClosed(selectedDay, m)) return;
    setMeal(m);
  };

  const toggleItem = (name) => {
    setSkipped((prev) => {
      const list = prev[skipKey] || [];
      const next = list.includes(name)
        ? list.filter((n) => n !== name)
        : [...list, name];
      return { ...prev, [skipKey]: next };
    });
  };

  const handleConfirm = async () => {
    if (!canConfirm) return;

    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Please login first to book a meal.");
      navigate("/login");
      return;
    }

    try {
      setBookingLoading(true);

      const payload = {
        bookingType: mode,
        bookingDate: toLocalISODate(selectedDate),
        day: selectedDay,
        mealType: meal,
        portion,
        diningMode,
        items: selectedItems.map((i) => i.name),
        skippedItems: skippedNames,
        amount: totalPayable,
        wastePreventedGrams: wastePrevented,
      };

      const result = await createBooking(payload);

      const saved = result?.booking ?? result?.data ?? result;

      if (result?.success === false) {
        throw new Error(result?.message || "Booking failed");
      }

      setMyBookings((prev) => [...prev, saved]);
      setSmsStatus({
        sms: { sent: Boolean(result?.smsSent), error: result?.smsError },
        whatsapp: {
          sent: Boolean(result?.whatsappSent),
          error: result?.whatsappError,
        },
      });
      toast.success(
        mode === "weekly"
          ? "Weekly pass booked successfully!"
          : "Meal booked successfully!",
      );
    } catch (err) {
      console.error("Booking Error:", err);
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        toast.error(
          err.response?.data?.message || "Session expired. Please login again.",
        );
        navigate("/login");
        return;
      }
      toast.error(getErrorMessage(err, "Booking failed. Please try again."));
      if (err.response?.status === 409) fetchMyBookings();
    } finally {
      setBookingLoading(false);
    }
  };

  const openCancelModal = () => {
    setCancelReason("");
    setCancelOther("");
    setShowCancel(true);
  };

  const closeCancelModal = () => {
    if (bookingLoading) return;
    setShowCancel(false);
  };

  const handleCancelBooking = async () => {
    const reason = cancelReason === "Other" ? cancelOther.trim() : cancelReason;

    if (!reason) {
      toast.error("Please select or enter a reason.");
      return;
    }

    if (!booking?.id) {
      toast.error("Booking id missing. Please refresh and try again.");
      return;
    }

    try {
      setBookingLoading(true);
      await cancelBooking(booking.id, reason);
      setMyBookings((prev) => prev.filter((b) => getId(b) !== booking.id));
      toast.success("Booking cancelled.");
      setShowCancel(false);
    } catch (err) {
      console.error("Cancel Error:", err);
      toast.error(getErrorMessage(err, "Failed to cancel booking"));
    } finally {
      setBookingLoading(false);
    }
  };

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
    if (!form.day) {
      toast.error("Please select a day.");
      return;
    }

    const existing = editingId
      ? foodList.find((f) => getId(f) === editingId)
      : null;

    const payload = {
      day: form.day,
      meals: {
        breakfast: textToMeals(form.breakfast, existing?.meals?.breakfast),
        lunch: textToMeals(form.lunch, existing?.meals?.lunch),
        dinner: textToMeals(form.dinner, existing?.meals?.dinner),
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
      closeForm();
      await fetchFood();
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
    <div className="min-h-screen mt-20">
      <div className="max-w-8xl mx-auto px-4 sm:px-6 md:px-8 py-8 md:py-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
              Book a Meal
            </h1>
            <p className="text-sm text-white mt-1.5 max-w-xl">
              Reserve your exact portion before cutoff so our kitchen cooks with
              zero surplus.
            </p>
          </div>

          <div
            className="flex bg-white border rounded-full p-1 text-sm self-start shadow-sm max-w-full overflow-x-auto"
            style={{ borderColor: BORDER }}
          >
            {[
              ["single", "Single Meal"],
              ["weekly", "Weekly Pass · Save 15%"],
            ].map(([val, label]) => (
              <button
                key={val}
                onClick={() => {
                  setMode(val);
                }}
                className="px-4 sm:px-5 py-1.5 rounded-full font-semibold cursor-pointer transition-all whitespace-nowrap"
                style={
                  mode === val
                    ? { background: RED, color: "#fff" }
                    : { color: "#4A3F3F" }
                }
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="text-center text-slate-500 py-16">Loading menu...</p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-5 lg:gap-6 mt-6 md:mt-8 items-start">
            <div className="space-y-5 lg:space-y-6 min-w-0">
              <section
                className="bg-white border rounded-3xl p-4 sm:p-5 md:p-6 shadow-sm"
                style={{ borderColor: BORDER }}
              >
                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 mb-5">
                  <h2 className="text-lg font-bold text-[#211B1B] whitespace-nowrap">
                    1. Choose Day &amp; Meal
                  </h2>
                  <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {dayOptions.map((d) => (
                      <button
                        key={d.name}
                        onClick={() => selectDay(d.name)}
                        className="px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-all hover:brightness-95"
                        style={
                          selectedDay === d.name
                            ? { background: RED, color: "#fff" }
                            : { background: "#FFF1EC", color: "#4A3F3F" }
                        }
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>

                {selectedMenu ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 lg:gap-4">
                    {MEAL_ORDER.map((m) => {
                      const c = MEAL_CONFIG[m];
                      const Icon = c.icon;
                      const closed = isClosed(selectedDay, m);
                      const active = meal === m && !closed;
                      const names = (selectedMenu.meals?.[m] ?? []).map(
                        (i) => i.name,
                      );
                      return (
                        <button
                          key={m}
                          onClick={() => selectMeal(m)}
                          disabled={closed}
                          className={`text-left rounded-2xl p-4 border-2 transition-all ${
                            closed
                              ? "bg-[#FAF5F3] opacity-70 cursor-not-allowed"
                              : "bg-white cursor-pointer hover:shadow-md hover:-translate-y-0.5"
                          }`}
                          style={{
                            borderColor: active ? RED : BORDER,
                            boxShadow: active
                              ? "0 0 0 4px rgba(200,16,46,0.10)"
                              : undefined,
                          }}
                        >
                          <div className="flex items-start justify-between gap-2 flex-wrap">
                            <span
                              className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                              style={{
                                background: closed ? "#EFE7E4" : "#DDF5EC",
                                color: closed ? "#9A8F8F" : GREEN,
                              }}
                            >
                              <Icon className="w-4 h-4" />
                            </span>
                            <span
                              className="text-[10px] sm:text-[11px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap"
                              style={
                                closed
                                  ? { color: "#9A8F8F", background: "#EFE7E4" }
                                  : active
                                    ? {
                                        background: "#FFF0C2",
                                        color: "#7A5B00",
                                      }
                                    : {
                                        background: "#BFF3DC",
                                        color: "#0B5E45",
                                      }
                              }
                            >
                              {closesLabel(selectedDay, m)}
                            </span>
                          </div>
                          <h3 className="font-bold mt-3 text-[#211B1B]">
                            {c.label}
                          </h3>
                          <p className="text-xs text-[#5B4F4F] mt-0.5">
                            {c.window}
                          </p>
                          <p className="text-xs text-[#5B4F4F] mt-2 line-clamp-1">
                            {names.join(", ") || "No items"}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-slate-500">
                      No menu available for {selectedDay}.
                    </p>
                    <button
                      onClick={openCreateForm}
                      className="mt-4 px-5 py-3 rounded-full text-white font-semibold cursor-pointer hover:brightness-110 transition"
                      style={{ background: RED }}
                    >
                      Add menu for {selectedDay}
                    </button>
                  </div>
                )}
              </section>

              {selectedMenu && (
                <>
                  <section
                    className="bg-white border rounded-3xl p-4 sm:p-5 md:p-6 shadow-sm"
                    style={{ borderColor: BORDER }}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                      <div>
                        <h2 className="text-lg font-bold text-[#211B1B]">
                          2. Customize Your Tray
                        </h2>
                        <p className="text-xs text-[#5B4F4F] mt-0.5">
                          Uncheck any side you won't eat so we don't plate it.
                        </p>
                      </div>
                      <div className="flex bg-[#FFF1EC] border border-[#F6DDD5] rounded-full p-1 text-xs self-start max-w-full overflow-x-auto">
                        {[
                          ["regular", "Regular Portion"],
                          ["light", "Light Portion (-30%)"],
                        ].map(([val, label]) => (
                          <button
                            key={val}
                            onClick={() => {
                              setPortion(val);
                            }}
                            className="px-3.5 py-1.5 rounded-full font-semibold cursor-pointer transition-all whitespace-nowrap"
                            style={
                              portion === val
                                ? { background: "#211B1B", color: "#fff" }
                                : { color: "#4A3F3F" }
                            }
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {mealItems.length === 0 ? (
                      <p className="text-slate-400 text-sm py-5 text-center">
                        No meals added
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {mealItems.map((m, i) => {
                          const checked = !skippedNames.includes(m.name);
                          const nv = isNonVeg(m.name);
                          const img = findMealImage(selectedDay, meal, m.name);
                          return (
                            <label
                              key={m._id ?? `${m.name}-${i}`}
                              className={`flex items-center gap-3 p-3 rounded-2xl border cursor-pointer transition-all ${
                                checked
                                  ? "bg-white border-[#E6D3CD] hover:shadow-sm"
                                  : "bg-[#FAF5F3] opacity-60"
                              }`}
                              style={
                                checked ? undefined : { borderColor: BORDER }
                              }
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleItem(m.name)}
                                className="sr-only peer"
                              />
                              <span
                                className="w-5 h-5 rounded flex items-center justify-center text-white text-xs shrink-0 border peer-focus-visible:ring-2 peer-focus-visible:ring-offset-1"
                                style={
                                  checked
                                    ? { background: GREEN, borderColor: GREEN }
                                    : {
                                        background: "#fff",
                                        borderColor: "#CBB9B3",
                                      }
                                }
                              >
                                {checked && "✓"}
                              </span>
                              <img
                                src={img || "/images/food-placeholder.png"}
                                alt={m.name}
                                className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl object-cover shrink-0 bg-[#FFF1EC]"
                              />
                              <span className="min-w-0">
                                <span className="block font-semibold text-sm truncate text-[#211B1B]">
                                  {m.name}
                                </span>
                                <span
                                  className="block text-xs font-medium"
                                  style={{ color: nv ? RED : GREEN }}
                                >
                                  {nv ? "Non-Veg" : "Veg"}
                                </span>
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </section>

                  <section
                    className="bg-white border rounded-3xl p-4 sm:p-5 md:p-6 shadow-sm"
                    style={{ borderColor: BORDER }}
                  >
                    <h2 className="text-lg font-bold mb-5 text-[#211B1B]">
                      3. Dining Preference
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                      {Object.entries(DINING_MODES).map(([key, d]) => {
                        const Icon = d.icon;
                        const active = diningMode === key;
                        return (
                          <button
                            key={key}
                            onClick={() => {
                              setDiningMode(key);
                            }}
                            className="flex items-center gap-3 p-4 rounded-2xl border-2 text-left cursor-pointer transition-all hover:shadow-md"
                            style={{
                              borderColor: active ? GREEN : BORDER,
                              background: active ? "#F1FBF6" : "#fff",
                            }}
                          >
                            <span
                              className="w-10 h-10 shrink-0 rounded-lg flex items-center justify-center"
                              style={{
                                background: active ? "#DDF5EC" : "#FFF1EC",
                                color: active ? GREEN : "#7A6E6E",
                              }}
                            >
                              <Icon className="w-5 h-5" />
                            </span>
                            <span className="min-w-0">
                              <span className="block font-bold text-sm text-[#211B1B]">
                                {d.label}
                              </span>
                              <span className="block text-xs text-[#5B4F4F]">
                                {d.note}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                </>
              )}
            </div>

            <aside
              className="lg:sticky lg:top-28 bg-white border rounded-3xl overflow-hidden shadow-md"
              style={{ borderColor: BORDER }}
            >
              <div className="bg-[#FFF1EC] border-b border-[#F6DDD5] px-5 py-4 flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[#211B1B]">
                    Booking Summary
                  </h2>
                  <p className="text-xs text-[#5B4F4F] mt-0.5">
                    {mode === "weekly"
                      ? "Weekly Pass · All meals"
                      : `${selectedDay}${selectedDay === today ? " (Today)" : ""} · ${cfg.label}`}
                  </p>
                </div>
                {mode === "single" && (
                  <span
                    className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full whitespace-nowrap"
                    style={{ background: "#FFF0C2", color: "#7A5B00" }}
                  >
                    {closesLabel(selectedDay, meal)}
                  </span>
                )}
              </div>

              <div className="px-5 py-5">
                <dl className="space-y-3.5 text-sm [&>*]:pb-3.5 [&>*:not(:last-child)]:border-b [&>*:not(:last-child)]:border-dashed [&>*:not(:last-child)]:border-[#F0E2DD] [&>*:last-child]:pb-0">
                  {mode === "single" ? (
                    <>
                      <Row label="Serving Window" value={cfg.window} />
                      <Row
                        label="Portion Size"
                        value={portion === "light" ? "Light (-30%)" : "Regular"}
                      />
                      <Row
                        label="Dining Mode"
                        value={DINING_MODES[diningMode].label}
                      />
                      <Row
                        label="Selected Dishes"
                        value={`${selectedItems.length} of ${mealItems.length} items`}
                      />
                    </>
                  ) : (
                    <>
                      <Row label="Coverage" value="7 days · 3 meals" />
                      <Row label="Portion Size" value="Regular" />
                      <Row
                        label="Dining Mode"
                        value={DINING_MODES[diningMode].label}
                      />
                      <Row label="You save" value="15%" />
                    </>
                  )}
                </dl>

                {mode === "single" && (
                  <div
                    className="mt-5 rounded-2xl px-4 py-3 flex items-start gap-3 border border-[#A8E6CC]"
                    style={{ background: "#CFF5E4" }}
                  >
                    <Leaf
                      className="w-4 h-4 mt-0.5 shrink-0"
                      style={{ color: GREEN }}
                    />
                    <div className="text-xs">
                      <p className="font-semibold text-[#0B5E45]">
                        {wastePrevented > 0
                          ? `~${wastePrevented}g food waste prevented`
                          : "Customize your tray to cut waste"}
                      </p>
                      <p className="text-[#0B5E45]/80 mt-0.5">
                        Kitchen prepares your exact tray only.
                      </p>
                    </div>
                  </div>
                )}

                <div
                  className="border-t mt-5 pt-4 flex items-end justify-between"
                  style={{ borderColor: BORDER }}
                >
                  <span className="font-semibold text-[#211B1B]">
                    Total Payable
                  </span>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-[#211B1B]">
                      ₹{totalPayable}
                    </p>
                    {mode === "single" && (
                      <p className="text-[11px]" style={{ color: GREEN }}>
                        or ₹0 with Weekly Pass
                      </p>
                    )}
                  </div>
                </div>

                {booking ? (
                  <div className="mt-5 rounded-2xl border border-[#BFE8D7] bg-[#F1FBF6] p-4 text-center">
                    <CheckCircle2
                      className="w-6 h-6 mx-auto"
                      style={{ color: GREEN }}
                    />
                    <p className="font-bold mt-2">Meal booked</p>
                    <p className="text-xs text-[#5B4F4F] mt-0.5">
                      Show this token at the counter
                    </p>

                    <p
                      className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-dashed font-mono font-bold tracking-wider"
                      style={{ borderColor: GREEN, color: GREEN }}
                    >
                      <Ticket className="w-4 h-4" />
                      {booking.token}
                    </p>
                    <button
                      onClick={openCancelModal}
                      className="block w-full mt-4 text-xs font-semibold cursor-pointer hover:underline"
                      style={{ color: RED }}
                    >
                      Cancel booking
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={handleConfirm}
                    disabled={!canConfirm}
                    className="mt-5 w-full flex items-center justify-center gap-2 text-white font-semibold py-3.5 rounded-full shadow-lg shadow-red-200 transition cursor-pointer hover:brightness-110 disabled:opacity-50 disabled:shadow-none disabled:cursor-not-allowed"
                    style={{ background: RED }}
                  >
                    {bookingLoading ? "Booking..." : "Confirm Meal Booking"}
                    {!bookingLoading && <ArrowRight className="w-4 h-4" />}
                  </button>
                )}

                {!canConfirm && !booking && !bookingLoading && (
                  <p
                    className="text-[11px] text-center mt-2"
                    style={{ color: RED }}
                  >
                    {!selectedMenu
                      ? "No menu available for this day."
                      : isClosed(selectedDay, meal)
                        ? "Booking for this meal is closed."
                        : "Select at least one dish to continue."}
                  </p>
                )}

                <p className="text-[11px] text-center text-[#5B4F4F] mt-3">
                  Free cancellation any time before cutoff.
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>

      {showCancel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-white rounded-3xl p-5 sm:p-6 shadow-xl">
            <h3 className="text-xl font-bold text-slate-800">
              Cancel this booking?
            </h3>
            <p className="text-sm text-slate-500 mt-1">
              Tell us why. It helps the kitchen plan better.
            </p>

            <div className="mt-4 space-y-2">
              {CANCEL_REASONS.map((r) => (
                <label
                  key={r}
                  className="flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition"
                  style={{
                    borderColor: cancelReason === r ? RED : BORDER,
                    background: cancelReason === r ? "#FFF1EC" : "#fff",
                  }}
                >
                  <input
                    type="radio"
                    name="cancelReason"
                    value={r}
                    checked={cancelReason === r}
                    onChange={() => {
                      setCancelReason(r);
                    }}
                    className="accent-[#C8102E]"
                  />
                  <span className="text-sm font-medium">{r}</span>
                </label>
              ))}

              {cancelReason === "Other" && (
                <textarea
                  value={cancelOther}
                  onChange={(e) => setCancelOther(e.target.value)}
                  placeholder="Write your reason..."
                  rows={3}
                  maxLength={200}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              )}
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 mt-5">
              <button
                onClick={closeCancelModal}
                disabled={bookingLoading}
                className="px-5 py-2 rounded-full border border-slate-300 text-slate-700 hover:bg-slate-50 transition"
              >
                Keep booking
              </button>
              <button
                onClick={handleCancelBooking}
                disabled={bookingLoading}
                className="px-5 py-2 rounded-full text-white font-semibold hover:brightness-110 disabled:opacity-60 transition"
                style={{ background: RED }}
              >
                {bookingLoading ? "Cancelling..." : "Confirm cancel"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white rounded-3xl p-5 sm:p-6 shadow-xl">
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
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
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
                { name: "breakfast", label: "Breakfast", ph: "Idly, Sambar" },
                {
                  name: "lunch",
                  label: "Lunch",
                  ph: "Rice, Sambar, Potato Fry",
                },
                {
                  name: "dinner",
                  label: "Dinner",
                  ph: "Chapati, Vegetable Kurma",
                },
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
                    placeholder={`e.g. ${field.ph}`}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>
              ))}

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="px-5 py-2 rounded-full border border-slate-300 text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || deletingId !== null}
                  className="px-5 py-2 rounded-full text-white font-semibold hover:brightness-110 disabled:opacity-60 transition"
                  style={{ background: RED }}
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

export default BookMeals;
