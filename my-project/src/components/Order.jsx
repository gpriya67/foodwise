import React, { useState, useEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";
import { getActiveMenu, getAllMenus, createBooking } from "../services/api";
import { useAuth } from "../context/AuthContext";

const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

const todayStr = () => {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
};

const Order = () => {
  const location = useLocation();
  const { isLoggedIn, token } = useAuth();


  const preset = location.state || {};

  const [form, setForm] = useState({
    studentName: localStorage.getItem("fw_studentName") || "",
    email: localStorage.getItem("fw_email") || "",
    date: todayStr(),
    mealType: preset.mealType || "lunch",
  });

  const [menu, setMenu] = useState(null);
  const [menuLoading, setMenuLoading] = useState(true);
  const [selectedItems, setSelectedItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);


  useEffect(() => {
    const load = async () => {
      try {
        setMenu(await getActiveMenu());
      } catch {
        try {
          const all = await getAllMenus();
          if (all.length) setMenu(all[0]);
        } catch {
          setError("Could not load menu.");
        }
      } finally {
        setMenuLoading(false);
      }
    };
    load();
  }, []);


  const availableItems = useMemo(() => {
    if (!menu || !form.date) return [];
    const dayName = DAYS[new Date(`${form.date}T00:00:00`).getDay()];
    return menu[dayName]?.[form.mealType]?.items || [];
  }, [menu, form.date, form.mealType]);


  useEffect(() => {
    setSelectedItems(availableItems);
  }, [availableItems]);

  const handleChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
    setError("");
  };

  const toggleItem = (item) => {
    setError("");
    setSelectedItems((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isLoggedIn || !token) {
      setError("Please log in before booking a meal.");
      return;
    }

    if (!selectedItems.length) {
      setError("Please select at least one food item.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      localStorage.setItem("fw_studentName", form.studentName);
      localStorage.setItem("fw_email", form.email);

      const bookingData = {
        studentName: form.studentName,
        email: form.email,
        mealType: form.mealType,
        date: new Date(`${form.date}T00:00:00`).toISOString(),
        items: selectedItems,
      };

      await createBooking(bookingData, token);
      setSuccess(true);
    } catch (err) {
      console.error("Booking error:", err);
      setError(
        err.response?.data?.message ||
        err.message ||
        "Booking failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="mt-32 text-center">
        <h2 className="text-2xl font-bold text-green-600">Booking confirmed! 🎉</h2>
        <button
          onClick={() => setSuccess(false)}
          className="mt-4 bg-secondary text-white px-5 py-2 rounded-xl"
        >
          Book another meal
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex justify-center pt-32 pb-10 px-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl shadow-lg p-6 w-full max-w-md space-y-4"
      >
        <h2 className="text-xl font-bold">Book Your Meal</h2>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-xs px-3 py-2 rounded-lg">
            {error}
          </div>
        )}

        <div>
          <label className="text-xs font-semibold">Full Name</label>
          <input
            name="studentName"
            value={form.studentName}
            onChange={handleChange}
            required
            className="w-full border rounded-lg px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="text-xs font-semibold">Email Address</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            required
            className="w-full border rounded-lg px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="text-xs font-semibold">Select Date</label>
          <input
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
            required
            className="w-full border rounded-lg px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="text-xs font-semibold">Meal Type</label>
          <select
            name="mealType"
            value={form.mealType}
            onChange={handleChange}
            className="w-full border rounded-lg px-3 py-2 text-sm"
          >
            <option value="breakfast">🥞 Breakfast</option>
            <option value="lunch">🍛 Lunch</option>
            <option value="dinner">🍽️ Dinner</option>
          </select>
        </div>

        <div>
          <label className="text-xs font-bold">Available Food Items</label>
          <div className="mt-2 bg-orange-50 rounded-lg p-3 space-y-2">
            {menuLoading ? (
              <p className="text-xs text-slate-400">Loading items...</p>
            ) : availableItems.length === 0 ? (
              <p className="text-xs text-slate-400">
                No food items available for this meal.
              </p>
            ) : (
              availableItems.map((item) => (
                <label
                  key={item}
                  className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedItems.includes(item)}
                    onChange={() => toggleItem(item)}
                  />
                  {item}
                </label>
              ))
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || menuLoading || availableItems.length === 0}
          className="w-full bg-red-700 text-white font-semibold py-2 rounded-xl disabled:opacity-60"
        >
          {loading ? "Booking..." : "Confirm Booking"}
        </button>
      </form>
    </div>
  );
};

export default Order;