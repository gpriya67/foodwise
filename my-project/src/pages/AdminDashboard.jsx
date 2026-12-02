import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Radio,
  ClipboardList,
  Leaf,
  Loader2,
  Search,
  Printer,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  LogOut,
  MessageSquare,
  X,
  Users,
  CheckCircle2,
  Ban,
  Utensils,
  Clock,
  Menu,
} from "lucide-react";
import { getAdminBookings, updateBookingStatus } from "../api/admin.api";

const MEALS = [
  {
    key: "breakfast",
    label: "Breakfast",
    bar: "bg-amber-500",
    tag: "bg-amber-50 text-amber-700 border-amber-200",
  },
  {
    key: "lunch",
    label: "Lunch",
    bar: "bg-emerald-500",
    tag: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    key: "dinner",
    label: "Dinner",
    bar: "bg-blue-500",
    tag: "bg-blue-50 text-blue-700 border-blue-200",
  },
];

const STATUS_STYLE = {
  booked: "bg-blue-50 text-blue-700",
  served: "bg-emerald-50 text-emerald-700",
  cancelled: "bg-red-50 text-red-600",
};

const AVATAR_COLORS = [
  "bg-rose-100 text-rose-700",
  "bg-amber-100 text-amber-700",
  "bg-emerald-100 text-emerald-700",
  "bg-sky-100 text-sky-700",
  "bg-purple-100 text-purple-700",
];

const REFRESH_MS = 15000;

const toDateStr = (d) => d.toLocaleDateString("en-CA");
const todayStr = () => toDateStr(new Date());

const shiftDate = (str, days) => {
  const d = new Date(`${str}T00:00:00`);
  d.setDate(d.getDate() + days);
  return toDateStr(d);
};

const getStudent = (b) =>
  (b.studentId && typeof b.studentId === "object" && b.studentId) ||
  (b.student && typeof b.student === "object" && b.student) ||
  (b.user && typeof b.user === "object" && b.user) ||
  {};

const mealKey = (b) => String(b.mealType || "").toLowerCase();
const statusOf = (b) => b.status || "booked";
const isLight = (b) => /light/i.test(b.portionSize || "");

const dishesOf = (b) =>
  Array.isArray(b.selectedDishes)
    ? b.selectedDishes
        .map((d) => (typeof d === "string" ? d : d?.name))
        .filter(Boolean)
    : [];

const initials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("") || "?";

const avatarColor = (name = "") =>
  AVATAR_COLORS[
    [...name].reduce((s, c) => s + c.charCodeAt(0), 0) % AVATAR_COLORS.length
  ];

const fmtLongDate = (d) =>
  d
    ? new Date(`${d}T00:00:00Z`).toLocaleDateString("en-IN", {
        weekday: "long",
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      })
    : "All dates";

const fmtDateTime = (d) =>
  d
    ? new Date(d).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

const currentMealKey = () => {
  const h = new Date().getHours();
  if (h < 11) return "breakfast";
  if (h < 17) return "lunch";
  return "dinner";
};

const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
};

const extractBookings = (result) => {
  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.bookings)) return result.bookings;
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.data?.bookings)) return result.data.bookings;
  return [];
};

const isFailure = (result) =>
  result && !Array.isArray(result) && result.success === false;

const STUDENT_FIELDS = [
  ["Phone", "phoneNumber", "phone", "mobile"],
  ["Email", "email"],
  ["Roll / Register No", "rollNumber", "rollNo", "registerNumber", "regNo"],
  ["Department", "department", "dept", "course"],
  ["Year", "year"],
  ["Hostel", "hostel", "hostelName"],
  ["Room No", "roomNumber", "roomNo", "room"],
  ["Gender", "gender"],
  ["Address", "address"],
];

const pickField = (obj, names) => {
  for (const n of names) {
    if (obj?.[n] !== undefined && obj?.[n] !== null && obj?.[n] !== "")
      return String(obj[n]);
  }
  return "";
};

const SideItem = ({ icon: Icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium whitespace-nowrap cursor-pointer transition w-full text-left ${
      active
        ? "bg-white/10 text-white"
        : "text-slate-400 hover:bg-white/5 hover:text-white"
    }`}
  >
    <Icon size={16} />
    {label}
  </button>
);

const MiniStat = ({ label, value, className = "bg-slate-50" }) => (
  <div className={`rounded-lg px-3 py-2.5 ${className}`}>
    <p className="text-[11px] text-slate-500">{label}</p>
    <p className="text-lg font-bold text-slate-800">{value}</p>
  </div>
);

const StatCard = ({ icon: Icon, label, value, sub, pct, tone }) => {
  const tones = {
    emerald: ["bg-emerald-50 text-emerald-600", "bg-emerald-500"],
    blue: ["bg-blue-50 text-blue-600", "bg-blue-500"],
    amber: ["bg-amber-50 text-amber-600", "bg-amber-500"],
    red: ["bg-red-50 text-red-600", "bg-red-500"],
    purple: ["bg-purple-50 text-purple-600", "bg-purple-500"],
    sky: ["bg-sky-50 text-sky-600", "bg-sky-500"],
  };
  const [tile, bar] = tones[tone] || tones.emerald;
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <div
          className={`w-11 h-11 shrink-0 rounded-lg flex items-center justify-center ${tile}`}
        >
          <Icon size={18} />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-medium tracking-wide text-slate-500 uppercase">
            {label}
          </p>
          <p className="text-2xl font-bold text-slate-900 leading-tight">
            {value}
          </p>
          <p className="text-[11px] text-slate-400 truncate">{sub}</p>
        </div>
      </div>
      <div className="h-1 rounded-full bg-slate-100 overflow-hidden mt-4">
        <div
          className={`h-full rounded-full transition-all duration-500 ${bar}`}
          style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
        />
      </div>
    </div>
  );
};

const BookingRow = ({ booking, busy, onStatus, onOpen }) => {
  const s = getStudent(booking);
  const status = statusOf(booking);
  const meal = MEALS.find((m) => m.key === mealKey(booking));
  const token =
    booking.token || `#${String(booking._id).slice(-6).toUpperCase()}`;
  const dishes = dishesOf(booking);

  return (
    <div
      onClick={() => onOpen(booking)}
      className="px-4 sm:px-5 py-4 border-t border-slate-100 flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-4 hover:bg-slate-50 transition cursor-pointer"
    >
      <span className="font-mono text-[11px] text-slate-400 lg:w-20 shrink-0">
        {token}
      </span>

      <div className="flex items-center gap-3 lg:w-56 min-w-0 shrink-0">
        <div
          className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center font-semibold text-xs ${avatarColor(s.name)}`}
        >
          {initials(s.name)}
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-sm text-slate-800 truncate">
            {s.name || "Unknown student"}
          </p>
          <p className="text-[11px] text-slate-500 truncate">
            {s.phoneNumber || s.email || "-"}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 lg:w-44 shrink-0">
        <span
          className={`px-2 py-0.5 rounded-full border text-[11px] font-medium capitalize ${
            meal?.tag || "bg-slate-50 text-slate-600 border-slate-200"
          }`}
        >
          {booking.mealType || "-"}
        </span>
        <span
          className={`px-2 py-0.5 rounded-full border text-[11px] font-medium ${
            isLight(booking)
              ? "bg-orange-50 text-orange-700 border-orange-200"
              : "bg-slate-50 text-slate-600 border-slate-200"
          }`}
        >
          {booking.portionSize || "Regular"}
        </span>
        {booking.date && (
          <span className="px-2 py-0.5 rounded-full border border-slate-200 bg-white text-[11px] text-slate-500">
            {String(booking.date).slice(0, 10)}
          </span>
        )}
      </div>

      <p className="flex-1 min-w-0 text-xs text-slate-600 lg:truncate">
        {dishes.length ? (
          dishes.join(", ")
        ) : (
          <span className="text-slate-300">No dish details</span>
        )}
      </p>

      <div
        onClick={(e) => e.stopPropagation()}
        className="flex items-center justify-between lg:justify-end gap-3 lg:w-60 shrink-0 print:hidden"
      >
        <span
          className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium capitalize ${
            STATUS_STYLE[status] || STATUS_STYLE.booked
          }`}
        >
          {status}
        </span>

        <div className="w-28 flex justify-end">
          {status === "booked" && (
            <button
              onClick={() => onStatus(booking._id, "served")}
              disabled={busy}
              className="bg-emerald-500 text-white text-xs font-semibold px-4 py-1.5 rounded-md hover:bg-emerald-600 disabled:opacity-60 cursor-pointer inline-flex items-center gap-1.5 shadow-sm"
            >
              {busy && <Loader2 className="w-3 h-3 animate-spin" />}
              Mark Served
            </button>
          )}

          {status === "served" && (
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-md bg-white border border-slate-200 text-xs text-slate-500">
                Completed
              </span>
              <button
                onClick={() => onStatus(booking._id, "booked")}
                disabled={busy}
                className="text-[11px] text-emerald-600 hover:underline disabled:opacity-60 cursor-pointer"
              >
                Undo
              </button>
            </div>
          )}

          {status === "cancelled" && (
            <span className="px-3 py-1 rounded-md bg-slate-50 border border-slate-200 text-xs text-slate-400">
              Released
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

const Info = ({ label, value }) => (
  <div className="min-w-0">
    <p className="text-[11px] text-slate-400">{label}</p>
    <p className="text-sm font-medium text-slate-800 break-words">
      {value || "-"}
    </p>
  </div>
);

const StudentDrawer = ({ booking, busy, onClose, onStatus }) => {
  useEffect(() => {
    if (!booking) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [booking, onClose]);

  if (!booking) return null;

  const s = getStudent(booking);
  const status = statusOf(booking);
  const dishes = dishesOf(booking);
  const token =
    booking.token || `#${String(booking._id).slice(-6).toUpperCase()}`;

  const studentRows = STUDENT_FIELDS.map(([label, ...names]) => [
    label,
    pickField(s, names),
  ]).filter(([, v]) => v);

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/40 flex justify-end print:hidden"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-md h-full bg-white shadow-2xl flex flex-col overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#0f1b2d] px-6 py-6 flex items-start justify-between gap-3">
          <div className="flex items-center gap-4 min-w-0">
            <div
              className={`w-16 h-16 shrink-0 rounded-full flex items-center justify-center text-xl font-bold ${avatarColor(
                s.name,
              )}`}
            >
              {initials(s.name)}
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-white truncate">
                {s.name || "Unknown student"}
              </h2>
              <p className="text-sm text-slate-400 truncate">
                {s.phoneNumber || s.email || "-"}
              </p>
              <span
                className={`inline-block mt-2 px-2.5 py-0.5 rounded-full text-[11px] font-medium capitalize ${
                  STATUS_STYLE[status] || STATUS_STYLE.booked
                }`}
              >
                {status}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-full text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <section className="px-6 py-5 border-t border-slate-100">
          <h3 className="text-sm font-semibold text-slate-900 mb-3">
            Student details
          </h3>
          {studentRows.length ? (
            <div className="grid grid-cols-2 gap-4">
              {studentRows.map(([label, value]) => (
                <Info key={label} label={label} value={value} />
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400">
              No more student details available.
            </p>
          )}
        </section>

        <section className="px-6 py-5 border-t border-slate-100">
          <h3 className="text-sm font-semibold text-slate-900 mb-3">
            Booking details
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <Info label="Token" value={token} />
            <Info label="Meal" value={booking.mealType} />
            <Info label="Portion" value={booking.portionSize || "Regular"} />
            <Info
              label="Meal date"
              value={
                booking.date
                  ? fmtLongDate(String(booking.date).slice(0, 10))
                  : ""
              }
            />
            <Info label="Booked at" value={fmtDateTime(booking.createdAt)} />
            {status === "served" && (
              <Info
                label="Last updated"
                value={fmtDateTime(booking.servedAt || booking.updatedAt)}
              />
            )}
            {status === "cancelled" && (
              <Info
                label="Cancelled at"
                value={fmtDateTime(booking.cancelledAt || booking.updatedAt)}
              />
            )}
          </div>
        </section>

        <section className="px-6 py-5 border-t border-slate-100">
          <h3 className="text-sm font-semibold text-slate-900 mb-3">
            Selected dishes
          </h3>
          {dishes.length ? (
            <div className="flex flex-wrap gap-2">
              {dishes.map((d, i) => (
                <span
                  key={i}
                  className="px-3 py-1 rounded-full bg-secondary/20 text-secondary text-sm"
                >
                  {d}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400">No dish details</p>
          )}
        </section>

        <div className="mt-auto sticky bottom-0 bg-white border-t border-slate-100 px-6 py-4 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-md border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Close
          </button>

          {status === "booked" && (
            <button
              onClick={() => onStatus(booking._id, "served")}
              disabled={busy}
              className="flex-1 py-2.5 rounded-md bg-secondary text-white text-sm font-semibold hover:bg-secondary/80 disabled:opacity-60 cursor-pointer inline-flex items-center justify-center gap-2"
            >
              {busy && <Loader2 className="w-4 h-4 animate-spin" />}
              Mark Served
            </button>
          )}

          {status === "served" && (
            <button
              onClick={() => onStatus(booking._id, "booked")}
              disabled={busy}
              className="flex-1 py-2.5 rounded-md border border-secondary text-secondary text-sm font-semibold hover:bg-secondary/20 disabled:opacity-60 cursor-pointer"
            >
              Undo served
            </button>
          )}
        </div>
      </aside>
    </div>
  );
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const user = getUser();

  const [view, setView] = useState("dispatch");
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [date, setDate] = useState("");
  const [tab, setTab] = useState("all");
  const [mealFilter, setMealFilter] = useState("");
  const [search, setSearch] = useState("");

  const loadData = useCallback(
    async (silent = false) => {
      if (!silent) {
        setLoading(true);
      }
      try {
        const result = await getAdminBookings(date ? { date } : {});
        if (isFailure(result)) {
          if (!silent) toast.error(result.message || "Unable to load bookings");
        } else {
          const list = extractBookings(result);
          list.sort(
            (a, b) =>
              new Date(b.createdAt || 0).getTime() -
              new Date(a.createdAt || 0).getTime(),
          );
          setBookings(list);
        }
      } catch (err) {
        console.error("Admin booking error:", err);
        const code = err.response?.status;
        if (code === 401 || code === 403) {
          toast.error(
            "Not authorized. Please log in again with an admin account.",
          );
        } else if (!silent) {
          toast.error(
            err.response?.data?.message || "Failed to fetch admin bookings",
          );
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [date],
  );

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const id = setInterval(() => loadData(true), REFRESH_MS);
    const onFocus = () => loadData(true);
    window.addEventListener("focus", onFocus);
    return () => {
      clearInterval(id);
      window.removeEventListener("focus", onFocus);
    };
  }, [loadData]);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const summary = useMemo(() => {
    const active = bookings.filter((b) => statusOf(b) !== "cancelled");
    const meals = {};
    MEALS.forEach(
      (m) => (meals[m.key] = { total: 0, served: 0, light: 0, regular: 0 }),
    );

    active.forEach((b) => {
      const m = meals[mealKey(b)];
      if (!m) return;
      m.total += 1;
      if (isLight(b)) m.light += 1;
      else m.regular += 1;
      if (statusOf(b) === "served") m.served += 1;
    });

    const served = active.filter((b) => statusOf(b) === "served").length;

    return {
      totalTrays: active.length,
      served,
      students: new Set(
        active.map((b) => String(getStudent(b)._id || b.studentId)),
      ).size,
      cancelled: bookings.length - active.length,
      accuracy: active.length
        ? Math.round((served / active.length) * 1000) / 10
        : 0,
      meals,
    };
  }, [bookings]);

  const counts = useMemo(
    () => ({
      all: bookings.length,
      booked: bookings.filter((b) => statusOf(b) === "booked").length,
      served: bookings.filter((b) => statusOf(b) === "served").length,
      cancelled: bookings.filter((b) => statusOf(b) === "cancelled").length,
    }),
    [bookings],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      if (tab !== "all" && statusOf(b) !== tab) return false;
      if (mealFilter && mealKey(b) !== mealFilter) return false;
      if (!q) return true;
      const s = getStudent(b);
      return [s.name, s.email, s.phoneNumber, b.token]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [bookings, tab, mealFilter, search]);

  const handleStatus = async (id, status) => {
    setBusyId(id);
    try {
      const result = await updateBookingStatus(id, status);
      if (result?.success !== false) {
        setBookings((prev) =>
          prev.map((b) => (b._id === id ? { ...b, status } : b)),
        );
        toast.success(
          status === "served" ? "Marked as served" : "Reverted to booked",
        );
      } else {
        toast.error(result.message || "Could not update status");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not update status");
    } finally {
      setBusyId(null);
    }
  };

  const selectedBooking = useMemo(
    () => bookings.find((b) => b._id === selectedId) || null,
    [bookings, selectedId],
  );
  const closeDrawer = useCallback(() => setSelectedId(null), []);

  const shiftKey = currentMealKey();
  const shift = summary.meals[shiftKey];
  const shiftLabel = MEALS.find((m) => m.key === shiftKey)?.label;
  const isToday = date === todayStr();

  const TABS = [
    ["all", "All", counts.all],
    ["booked", "Booked", counts.booked],
    ["served", "Served", counts.served],
    ["cancelled", "Cancelled", counts.cancelled],
  ];

  const pending = summary.totalTrays - summary.served;
  const pctOf = (n) =>
    summary.totalTrays ? Math.round((n / summary.totalTrays) * 100) : 0;

  return (
    <div className="min-h-screen bg-slate-100">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/50 lg:hidden print:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#1f2020] text-slate-300 flex flex-col overflow-y-auto transition-transform duration-300 print:hidden ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="flex items-center justify-between gap-3 px-5 h-16 shrink-0 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-secondary text-white font-bold text-sm flex items-center justify-center">
              FW
            </div>
            <p className="font-bold text-white text-lg leading-tight">
              Food<span className="text-secondary">Wise</span>
              <span className="ml-1.5 text-[11px] font-normal text-white">
                Kitchen
              </span>
            </p>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
            className="lg:hidden text-slate-400 hover:text-white cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-3 flex-1 flex flex-col gap-4">
          <div>
            <p className="px-3 mb-2 text-[10px] tracking-wider text-white uppercase">
              General
            </p>
            <nav className="flex flex-col gap-1">
              <SideItem
                icon={Radio}
                label="Live Dispatch"
                active={view === "dispatch"}
                onClick={() => {
                  setView("dispatch");
                  setSidebarOpen(false);
                }}
              />
              <SideItem
                icon={ClipboardList}
                label="Prep Sheet"
                active={view === "prep"}
                onClick={() => {
                  setView("prep");
                  setSidebarOpen(false);
                }}
              />
              <SideItem
                icon={MessageSquare}
                label="Complaints"
                onClick={() => navigate("/admin-complaints")}
              />
            </nav>
          </div>

          <div className="rounded-lg border border-white/10 bg-white/5 p-3.5">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] tracking-wider text-slate-400 uppercase">
                Active shift
              </span>
              {isToday && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-secondary/20 text-secondary">
                  Live
                </span>
              )}
            </div>
            <p className="font-semibold text-white">{shiftLabel} Service</p>
            <p className="text-[11px] text-slate-400 mt-1">
              {shift.served} / {shift.total} trays served · {shift.light} light
            </p>
          </div>

          <div className="mt-auto flex items-center justify-between gap-2 pt-3 border-t border-white/10">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">
                {user?.name || "FoodWise Admin"}
              </p>
              <p className="text-[11px] text-slate-500">Main Campus Canteen</p>
            </div>
            <button
              onClick={logout}
              title="Logout"
              className="w-8 h-8 shrink-0 rounded-md border border-secondary/10 text-secondary flex items-center justify-center hover:bg-secondary/10 cursor-pointer"
            >
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </aside>

      <div className="min-w-0 min-h-screen flex flex-col lg:pl-64 print:pl-0">
        <header className="sticky top-0 z-20 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 print:hidden">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-1.5 -ml-1.5 rounded-md text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <Menu size={20} />
            </button>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative hidden sm:block w-64">
              <Search
                size={13}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search #FW token or student..."
                className="w-full pl-8 pr-3 py-2 border border-slate-200 bg-slate-50 rounded-md outline-none focus:border-secondary text-xs"
              />
            </div>
            <div className="w-9 h-9 rounded-full bg-secondary text-white text-sm font-semibold flex items-center justify-center">
              {initials(user?.name || "Admin")}
            </div>
          </div>
        </header>

        <main className="flex-1 min-w-0 p-4 sm:p-6">
          <div className="flex flex-col xl:flex-row xl:items-end xl:justify-between gap-4 mb-5">
            <div>
              <p className="text-[11px] tracking-wider text-slate-500 uppercase">
                Overview
              </p>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                Kitchen &amp; Bookings Overview
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                {fmtLongDate(date)} · Real-time tray dispatch &amp; surplus
                control
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 print:hidden">
              <div className="flex items-center bg-white border border-slate-200 rounded-md">
                <button
                  onClick={() => setDate((d) => shiftDate(d || todayStr(), -1))}
                  className="p-2 hover:text-secondary cursor-pointer"
                  aria-label="Previous day"
                >
                  <ChevronLeft size={14} />
                </button>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="text-xs font-medium text-slate-700 bg-transparent outline-none w-[112px]"
                />
                <button
                  onClick={() => setDate((d) => shiftDate(d || todayStr(), 1))}
                  className="p-2 hover:text-secondary cursor-pointer"
                  aria-label="Next day"
                >
                  <ChevronRight size={14} />
                </button>
              </div>

              <button
                onClick={() => setDate(todayStr())}
                className={`border text-xs font-medium px-3.5 py-2 rounded-md cursor-pointer ${
                  isToday
                    ? "bg-secondary text-white border-secondary"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                Today
              </button>
              <button
                onClick={() => setDate("")}
                className={`border text-xs font-medium px-3.5 py-2 rounded-md cursor-pointer ${
                  !date
                    ? "bg-secondary text-white border-secondary"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                All dates
              </button>

              <button
                onClick={() => loadData()}
                className="inline-flex items-center gap-1.5 border border-slate-200 bg-white text-slate-700 text-xs font-medium px-3.5 py-2 rounded-md hover:bg-slate-50 cursor-pointer"
              >
                <RefreshCw
                  size={12}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 bg-secondary text-white text-xs font-semibold px-3.5 py-2 rounded-md hover:bg-secondary/80 cursor-pointer shadow-sm"
              >
                <Printer size={12} /> Kitchen Prep Sheet
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mb-5">
            <StatCard
              icon={Utensils}
              tone="emerald"
              label="Total trays"
              value={summary.totalTrays}
              sub={`${summary.cancelled} cancelled`}
              pct={100}
            />
            <StatCard
              icon={CheckCircle2}
              tone="blue"
              label="Served"
              value={summary.served}
              sub={`${pctOf(summary.served)}% of active trays`}
              pct={pctOf(summary.served)}
            />
            <StatCard
              icon={Clock}
              tone="amber"
              label="Pending"
              value={pending}
              sub="Waiting to be served"
              pct={pctOf(pending)}
            />
            <StatCard
              icon={Users}
              tone="sky"
              label="Students"
              value={summary.students}
              sub="Unique students booked"
              pct={100}
            />
            <StatCard
              icon={Ban}
              tone="red"
              label="Cancelled"
              value={summary.cancelled}
              sub="Trays released"
              pct={
                bookings.length
                  ? Math.round((summary.cancelled / bookings.length) * 100)
                  : 0
              }
            />
            <StatCard
              icon={Leaf}
              tone="purple"
              label="Zero-waste accuracy"
              value={`${summary.accuracy}%`}
              sub="Served vs booked"
              pct={summary.accuracy}
            />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-[1.6fr_1fr] gap-4 mb-5">
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm">
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                <h3 className="font-bold text-slate-900">Meal Prep Progress</h3>
                <span className="text-[11px] text-slate-400">
                  {summary.totalTrays} total trays
                </span>
              </div>

              <div className="space-y-4 p-5">
                {MEALS.map((m) => {
                  const d = summary.meals[m.key];
                  const pct = d.total
                    ? Math.round((d.served / d.total) * 100)
                    : 0;
                  const live = isToday && m.key === shiftKey;
                  return (
                    <div key={m.key}>
                      <div className="flex items-center justify-between gap-2 mb-1.5 text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`px-2 py-0.5 rounded-full border text-[10px] font-medium ${m.tag}`}
                          >
                            {m.label}
                            {live ? " · Active" : ""}
                          </span>
                          <span className="text-slate-500 truncate">
                            {d.light} light portions
                          </span>
                        </div>
                        <span className="font-semibold text-slate-800 whitespace-nowrap">
                          {d.served} / {d.total} served
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${m.bar}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl shadow-sm">
              <div className="px-5 py-4 border-b border-slate-100">
                <h3 className="font-bold text-slate-900">
                  Zero-Waste Accuracy
                </h3>
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between">
                  <p className="text-4xl font-bold text-secondary">
                    {summary.accuracy}%
                  </p>
                  <div className="w-10 h-10 rounded-lg bg-secondary text-white flex items-center justify-center">
                    <Leaf size={18} />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 mt-4">
                  <MiniStat label="Students" value={summary.students} />
                  <MiniStat label="Cancelled" value={summary.cancelled} />
                  <MiniStat
                    label="Served"
                    value={summary.served}
                    className="bg-secondary/20"
                  />
                </div>
              </div>
            </div>
          </div>

          {view === "dispatch" && (
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
              <div className="p-3 sm:p-4 flex flex-col lg:flex-row lg:items-center gap-3 print:hidden">
                <div className="flex gap-1.5 overflow-x-auto">
                  {TABS.map(([key, label, n]) => (
                    <button
                      key={key}
                      onClick={() => setTab(key)}
                      className={`px-3.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap cursor-pointer transition ${
                        tab === key
                          ? "bg-secondary text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {label} ({n})
                    </button>
                  ))}
                </div>

                <div className="flex flex-1 flex-col sm:flex-row gap-2 lg:justify-end">
                  <div className="relative">
                    <select
                      value={mealFilter}
                      onChange={(e) => setMealFilter(e.target.value)}
                      className="appearance-none w-full sm:w-auto pl-3.5 pr-8 py-2 border border-slate-200 rounded-md outline-none focus:border-secondary bg-white text-xs text-slate-700 cursor-pointer"
                    >
                      <option value="">All Meals</option>
                      {MEALS.map((m) => (
                        <option key={m.key} value={m.key}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={12}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                    />
                  </div>

                  <div className="relative sm:hidden">
                    <Search
                      size={13}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search #FW token or student..."
                      className="w-full pl-8 pr-3 py-2 border border-slate-200 rounded-md outline-none focus:border-secondary text-xs"
                    />
                  </div>
                </div>
              </div>

              {loading ? (
                <div className="p-10 flex justify-center border-t border-slate-100">
                  <Loader2 className="w-6 h-6 animate-spin text-secondary" />
                </div>
              ) : filtered.length === 0 ? (
                <p className="p-6 text-slate-500 text-sm border-t border-slate-100">
                  No bookings found{date ? " for this date" : ""}.
                </p>
              ) : (
                filtered.map((b) => (
                  <BookingRow
                    key={b._id}
                    booking={b}
                    busy={busyId === b._id}
                    onStatus={handleStatus}
                    onOpen={(bk) => setSelectedId(bk._id)}
                  />
                ))
              )}
            </div>
          )}

          {view === "prep" && (
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-x-auto">
              <div className="px-4 sm:px-5 py-4 flex items-center justify-between border-b border-slate-100">
                <h3 className="font-bold text-slate-900">
                  Kitchen Prep Sheet · {fmtLongDate(date)}
                </h3>
              </div>
              <table className="w-full text-sm text-left min-w-[480px]">
                <thead className="bg-slate-50 text-slate-600 text-xs">
                  <tr>
                    {[
                      "Meal",
                      "Regular trays",
                      "Light trays",
                      "Total",
                      "Served",
                      "Pending",
                    ].map((h) => (
                      <th
                        key={h}
                        className="px-4 py-3 font-semibold whitespace-nowrap"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {MEALS.map((m) => {
                    const d = summary.meals[m.key];
                    return (
                      <tr key={m.key} className="border-t border-slate-100">
                        <td className="px-4 py-3 font-semibold text-slate-800">
                          {m.label}
                        </td>
                        <td className="px-4 py-3">{d.regular}</td>
                        <td className="px-4 py-3">{d.light}</td>
                        <td className="px-4 py-3 font-semibold">{d.total}</td>
                        <td className="px-4 py-3 text-secondary">{d.served}</td>
                        <td className="px-4 py-3 text-amber-600">
                          {d.total - d.served}
                        </td>
                      </tr>
                    );
                  })}
                  <tr className="border-t border-slate-200 bg-slate-50 font-semibold">
                    <td className="px-4 py-3">Total</td>
                    <td className="px-4 py-3">
                      {MEALS.reduce(
                        (s, m) => s + summary.meals[m.key].regular,
                        0,
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {MEALS.reduce(
                        (s, m) => s + summary.meals[m.key].light,
                        0,
                      )}
                    </td>
                    <td className="px-4 py-3">{summary.totalTrays}</td>
                    <td className="px-4 py-3">{summary.served}</td>
                    <td className="px-4 py-3">
                      {summary.totalTrays - summary.served}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>

      <StudentDrawer
        booking={selectedBooking}
        busy={busyId === selectedBooking?._id}
        onClose={closeDrawer}
        onStatus={handleStatus}
      />
    </div>
  );
};

export default AdminDashboard;
