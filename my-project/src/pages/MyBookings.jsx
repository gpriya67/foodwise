import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  Loader2,
  Phone,
  Mail,
  User,
  CalendarDays,
  Leaf,
  Utensils,
  ArrowRight,
  Clock,
  X,
} from "lucide-react";

import { getMyBookings, cancelBooking } from "../api/booking.api";

const BOOK_MEAL_PATH = "/book";

const KG_PER_MEAL = 0.3;

const STATUS_STYLE = {
  booked: "bg-emerald-100 text-emerald-700",
  served: "bg-slate-100 text-slate-500",
  cancelled: "bg-red-100 text-red-600",
};

const STATUS_LABEL = {
  booked: "Confirmed",
  served: "Served",
  cancelled: "Cancelled",
};

const getLoggedUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "null") || {};
  } catch {
    return {};
  }
};

const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-IN", {
        weekday: "long",
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      })
    : "-";

const Detail = ({ icon: Icon, label, value }) => (
  <div className="flex items-center gap-3 min-w-0">
    <div className="w-10 h-10 shrink-0 rounded-full bg-rose-50 text-[#b3001b] flex items-center justify-center">
      <Icon size={16} />
    </div>
    <div className="min-w-0">
      <p className="text-[11px] text-slate-400 leading-none mb-1">{label}</p>
      <p className="text-sm font-semibold text-slate-900 truncate">
        {value || "-"}
      </p>
    </div>
  </div>
);

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("upcoming");

  const [cancelTarget, setCancelTarget] = useState(null);
  const [reason, setReason] = useState("");
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await getMyBookings();
        const payload = res?.data?.data ?? res?.data ?? res;
        setBookings(Array.isArray(payload) ? payload : payload?.data || []);
      } catch (err) {
        toast.error(
          err.response?.data?.message || "Could not load your bookings",
        );
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const openCancel = (booking) => {
    setCancelTarget(booking);
    setReason("");
  };

  const closeCancel = () => {
    if (cancelling) return;
    setCancelTarget(null);
    setReason("");
  };

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await cancelBooking(
        cancelTarget._id,
        reason.trim() || "Cancelled by student",
      );
      setBookings((prev) =>
        prev.map((b) =>
          b._id === cancelTarget._id ? { ...b, status: "cancelled" } : b,
        ),
      );
      toast.success("Booking cancelled.");
      setCancelTarget(null);
      setReason("");
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Could not cancel this booking",
      );
    } finally {
      setCancelling(false);
    }
  };

  const fromBooking =
    bookings[0]?.studentId && typeof bookings[0].studentId === "object"
      ? bookings[0].studentId
      : {};
  const logged = getLoggedUser();
  const student = {
    name: fromBooking.name || logged.name,
    phoneNumber: fromBooking.phoneNumber || logged.phoneNumber,
    email: fromBooking.email || logged.email,
  };

  const upcoming = bookings.filter((b) => (b.status || "booked") === "booked");
  const past = bookings.filter((b) => (b.status || "booked") !== "booked");
  const visible = tab === "upcoming" ? upcoming : tab === "past" ? past : [];

  const wasteSaved = (upcoming.length * KG_PER_MEAL).toFixed(1);

  const tabs = [
    { key: "upcoming", label: `Upcoming (${upcoming.length})` },
    { key: "past", label: `Past & Cancelled (${past.length})` },
    { key: "empty", label: "Empty State" },
  ];

  return (
    <div className="bg-[#1f2020] min-h-screen px-4 sm:px-6 lg:px-8 pt-6 pb-10 mt-24">
      <div className="max-w-8xl mx-auto space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-white">My Bookings</h1>
            <p className="text-xs sm:text-sm text-white mt-1">
              View your pickup tokens, customize upcoming trays, or cancel
              before cutoff.
            </p>
          </div>
          <a
            href={BOOK_MEAL_PATH}
            className="self-start inline-flex items-center gap-1.5 bg-[#b3001b] hover:bg-[#98001a] text-white text-sm font-semibold rounded-full px-4 py-2 transition-colors"
          >
            Book a Meal <ArrowRight size={13} />
          </a>
        </div>

        <div className="bg-white border border-rose-100 rounded-2xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1.1fr] gap-4 items-center">
          <Detail icon={User} label="Name" value={student.name} />
          <Detail icon={Phone} label="Phone" value={student.phoneNumber} />
          <Detail icon={Mail} label="Email" value={student.email} />
          <div className="flex items-center gap-3 bg-emerald-300/80 text-emerald-950 rounded-xl px-4 py-3">
            <Leaf size={16} className="shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-semibold leading-tight">
                {wasteSaved} kg waste saved
              </p>
              <p className="text-[11px] opacity-80">
                {upcoming.length} pre-booked meal
                {upcoming.length === 1 ? "" : "s"}
              </p>
            </div>
          </div>
        </div>

        <div className="inline-flex max-w-full overflow-x-auto bg-white border border-rose-100 rounded-full p-1 gap-1">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                tab === t.key
                  ? "bg-[#b3001b] text-white"
                  : "text-slate-600 hover:bg-rose-50"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center p-10">
            <Loader2 className="w-6 h-6 animate-spin text-[#b3001b]" />
          </div>
        ) : visible.length === 0 ? (
          <div className="bg-white border border-rose-100 rounded-2xl p-8 text-center">
            <div className="w-12 h-12 mx-auto rounded-full bg-rose-50 text-[#b3001b] flex items-center justify-center mb-3">
              <Utensils size={20} />
            </div>
            <p className="font-semibold text-slate-900">
              {tab === "past"
                ? "No past bookings yet"
                : "You have no upcoming bookings"}
            </p>
            <p className="text-sm text-slate-500 mt-1">
              {tab === "past"
                ? "Served and cancelled meals will show up here."
                : "Reserve a meal to get your pickup token."}
            </p>
            <a
              href={BOOK_MEAL_PATH}
              className="inline-flex items-center gap-1.5 mt-4 bg-[#b3001b] hover:bg-[#98001a] text-white text-xs font-semibold rounded-full px-4 py-2 transition-colors"
            >
              Book Today&apos;s Meal <ArrowRight size={13} />
            </a>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {visible.map((b) => {
              const status = b.status || "booked";
              const meta = [b.timeSlot, b.serviceType]
                .filter(Boolean)
                .join(" · ");
              return (
                <div
                  key={b._id}
                  className="bg-white border border-rose-100 rounded-2xl p-4 flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      {b.image ? (
                        <img
                          src={b.image}
                          alt={b.mealType}
                          className="w-11 h-11 sm:w-12 sm:h-12 rounded-lg object-cover shrink-0"
                        />
                      ) : (
                        <div className="w-11 h-11 sm:w-12 sm:h-12 shrink-0 rounded-lg bg-gradient-to-br from-amber-100 to-rose-100 text-[#b3001b] flex items-center justify-center">
                          <Utensils size={20} />
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="text-sm font-bold text-slate-900 capitalize">
                            {b.mealType}
                          </p>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                              STATUS_STYLE[status] || STATUS_STYLE.booked
                            }`}
                          >
                            {STATUS_LABEL[status] || status}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-1">
                          <CalendarDays size={12} /> {fmtDate(b.bookingDate)}
                        </p>
                        {meta && (
                          <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                            <Clock size={11} /> {meta}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-[10px] text-slate-400 leading-none mb-1">
                        TOKEN
                      </p>
                      <span className="font-mono text-sm font-bold text-[#b3001b]">
                        {b.token}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 bg-rose-50/70 rounded-lg px-3 py-2 text-[11px] sm:text-xs">
                    <p className="text-slate-600 min-w-0 truncate">
                      {b.menu ? `${b.menu} · ` : ""}
                      {b.portionSize || "Regular"}
                    </p>
                    {b.price != null && (
                      <p className="font-semibold text-slate-900 shrink-0">
                        ₹{b.price}
                      </p>
                    )}
                  </div>

                  {status === "booked" && (
                    <div className="flex items-center justify-between gap-3 border-t border-rose-100 pt-3">
                      <p className="text-[11px] text-slate-500">
                        {b.cancelBefore
                          ? `Free cancel before ${b.cancelBefore}`
                          : "Free cancel before kitchen cutoff"}
                      </p>
                      <button
                        type="button"
                        onClick={() => openCancel(b)}
                        className="shrink-0 text-[11px] font-medium text-[#b3001b] border border-[#b3001b]/40 hover:bg-rose-50 rounded-full px-3 py-1 transition-colors"
                      >
                        Cancel Booking
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {cancelTarget && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4"
          onClick={closeCancel}
        >
          <div
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Cancel this booking?
                </h3>
                <p className="text-sm text-slate-500 mt-1 capitalize">
                  {cancelTarget.mealType} · {fmtDate(cancelTarget.bookingDate)}
                </p>
              </div>
              <button
                type="button"
                onClick={closeCancel}
                disabled={cancelling}
                className="p-1.5 rounded-full text-slate-400 hover:bg-slate-100"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <label className="block text-xs font-medium text-slate-600 mt-4 mb-1.5">
              Reason (optional)
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Tell us why you are cancelling"
              className="w-full border border-rose-100 rounded-xl px-3 py-2 text-sm text-slate-800 outline-none focus:border-[#b3001b] resize-none"
            />

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 mt-5">
              <button
                type="button"
                onClick={closeCancel}
                disabled={cancelling}
                className="px-4 py-2 rounded-full text-sm font-medium text-slate-600 border border-slate-200 hover:bg-slate-50"
              >
                Keep booking
              </button>
              <button
                type="button"
                onClick={confirmCancel}
                disabled={cancelling}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-white bg-[#b3001b] hover:bg-[#98001a] disabled:opacity-60"
              >
                {cancelling && <Loader2 size={14} className="animate-spin" />}
                {cancelling ? "Cancelling..." : "Yes, cancel booking"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyBookings;
