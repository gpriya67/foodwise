import { useEffect, useState } from "react";

const STATUS_STYLES = {
  booked: "bg-emerald-100 text-emerald-700",
  served: "bg-sky-100 text-sky-700",
  cancelled: "bg-rose-100 text-rose-700",
};

const fmtDateTime = (d) =>
  d
    ? new Date(d).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";

const initial = (name = "") => (name.trim()[0] || "?").toUpperCase();

export function BookingRow({ booking, onOpen, onMarkServed }) {
  const status = (booking.status || "booked").toLowerCase();

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onOpen(booking)}
      onKeyDown={(e) => e.key === "Enter" && onOpen(booking)}
      className="flex cursor-pointer items-center gap-4 px-6 py-5 transition hover:bg-rose-50/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
    >
      <span className="w-20 text-xs text-slate-400">
        #
        {(booking.token || booking._id || "")
          .toString()
          .slice(-6)
          .toUpperCase()}
      </span>

      <div className="flex min-w-[220px] items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 font-semibold text-emerald-700">
          {initial(booking.student?.name)}
        </div>
        <div>
          <p className="font-semibold text-slate-900">
            {booking.student?.name || "Unknown"}
          </p>
          <p className="text-sm text-slate-500">
            {booking.student?.phone || "—"}
          </p>
        </div>
      </div>

      <div className="flex gap-2">
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700">
          {booking.mealType}
        </span>
        <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-medium text-rose-700">
          {booking.plan || "Regular"}
        </span>
      </div>

      <span className="flex-1 text-sm text-slate-300">
        {booking.dishes?.length ? booking.dishes.join(", ") : "No dish details"}
      </span>

      <span
        className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${STATUS_STYLES[status]}`}
      >
        {status}
      </span>

      {status === "booked" && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onMarkServed(booking);
          }}
          className="rounded-full bg-rose-600 px-5 py-2 text-sm font-semibold text-white hover:bg-rose-700"
        >
          Mark Served
        </button>
      )}
    </div>
  );
}

function Field({ label, value }) {
  return (
    <div>
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-0.5 break-words text-sm font-medium text-slate-800">
        {value || "—"}
      </p>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section className="border-t border-rose-100 px-6 py-5">
      <h3 className="mb-3 text-sm font-semibold text-slate-900">{title}</h3>
      <div className="grid grid-cols-2 gap-4">{children}</div>
    </section>
  );
}

export function StudentDetailDrawer({
  booking,
  onClose,
  onMarkServed,
  fetchHistory,
}) {
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!booking) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [booking, onClose]);

  useEffect(() => {
    if (!booking || !fetchHistory) return;
    let cancelled = false;
    setLoadingHistory(true);
    fetchHistory(booking.student?._id)
      .then((rows) => !cancelled && setHistory(rows || []))
      .catch(() => !cancelled && setHistory([]))
      .finally(() => !cancelled && setLoadingHistory(false));
    return () => {
      cancelled = true;
    };
  }, [booking?._id]);

  if (!booking) return null;

  const s = booking.student || {};
  const status = (booking.status || "booked").toLowerCase();
  const cancelledCount = history.filter((h) => h.status === "cancelled").length;
  const servedCount = history.filter((h) => h.status === "served").length;

  const handleServe = async () => {
    setSaving(true);
    try {
      await onMarkServed(booking);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col overflow-y-auto bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Student details"
      >
        <div className="flex items-start justify-between bg-rose-50 px-6 py-6">
          <div className="flex items-center gap-4">
            {s.photo ? (
              <img
                src={s.photo}
                alt={s.name}
                className="h-16 w-16 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-2xl font-bold text-emerald-700">
                {initial(s.name)}
              </div>
            )}
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                {s.name || "Unknown student"}
              </h2>
              <p className="text-sm text-slate-500">{s.phone || "No phone"}</p>
              <span
                className={`mt-2 inline-block rounded-full px-3 py-0.5 text-xs font-medium capitalize ${STATUS_STYLES[status]}`}
              >
                {status}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-2 text-slate-500 hover:bg-white"
          >
            ✕
          </button>
        </div>

        <Section title="Student">
          <Field label="Email" value={s.email} />
          <Field label="Phone" value={s.phone} />
          <Field label="Student ID" value={s.studentId || s.rollNo} />
          <Field
            label="Hostel / Room"
            value={[s.hostel, s.roomNo].filter(Boolean).join(" · ")}
          />
          <Field label="Department" value={s.department} />
          <Field label="Year" value={s.year} />
        </Section>

        <Section title="Booking">
          <Field
            label="Token"
            value={`#${(booking.token || booking._id || "").toString().slice(-6).toUpperCase()}`}
          />
          <Field label="Meal" value={booking.mealType} />
          <Field label="Plan" value={booking.plan || "Regular"} />
          <Field label="Booked at" value={fmtDateTime(booking.createdAt)} />
          {status === "served" && (
            <Field label="Served at" value={fmtDateTime(booking.servedAt)} />
          )}
          {status === "cancelled" && (
            <Field
              label="Cancelled at"
              value={fmtDateTime(booking.cancelledAt)}
            />
          )}
        </Section>

        <section className="border-t border-rose-100 px-6 py-5">
          <h3 className="mb-3 text-sm font-semibold text-slate-900">Dishes</h3>
          {booking.dishes?.length ? (
            <ul className="flex flex-wrap gap-2">
              {booking.dishes.map((d, i) => (
                <li
                  key={i}
                  className="rounded-full bg-amber-50 px-3 py-1 text-sm text-amber-800"
                >
                  {typeof d === "string" ? d : d.name}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-400">No dish details</p>
          )}
        </section>

        {fetchHistory && (
          <section className="border-t border-rose-100 px-6 py-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">
                Recent bookings
              </h3>
              {!loadingHistory && (
                <p className="text-xs text-slate-500">
                  {servedCount} served · {cancelledCount} cancelled
                </p>
              )}
            </div>

            {loadingHistory ? (
              <p className="text-sm text-slate-400">Loading…</p>
            ) : history.length === 0 ? (
              <p className="text-sm text-slate-400">No earlier bookings</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {history.slice(0, 5).map((h) => (
                  <li
                    key={h._id}
                    className="flex items-center justify-between py-2 text-sm"
                  >
                    <span className="text-slate-700">
                      {fmtDateTime(h.date || h.createdAt).split(",")[0]} ·{" "}
                      {h.mealType}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs capitalize ${
                        STATUS_STYLES[(h.status || "booked").toLowerCase()]
                      }`}
                    >
                      {h.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        <div className="sticky bottom-0 mt-auto flex gap-3 border-t border-rose-100 bg-white px-6 py-4">
          <button
            onClick={onClose}
            className="flex-1 rounded-full border border-slate-200 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>
          {status === "booked" && (
            <button
              onClick={handleServe}
              disabled={saving}
              className="flex-1 rounded-full bg-rose-600 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
            >
              {saving ? "Saving…" : "Mark Served"}
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}

export default function BookingsList({ bookings = [], reload }) {
  const [selected, setSelected] = useState(null);

  const markServed = async (b) => {
    await fetch(`/api/bookings/${b._id}/serve`, { method: "PATCH" });
    reload?.();
  };

  const fetchHistory = async (studentId) => {
    if (!studentId) return [];
    const res = await fetch(`/api/bookings/student/${studentId}?limit=5`);
    return res.json();
  };

  return (
    <>
      <div className="divide-y divide-rose-100 rounded-3xl bg-white">
        {bookings.map((b) => (
          <BookingRow
            key={b._id}
            booking={b}
            onOpen={setSelected}
            onMarkServed={markServed}
          />
        ))}
      </div>

      <StudentDetailDrawer
        booking={selected}
        onClose={() => setSelected(null)}
        onMarkServed={markServed}
        fetchHistory={fetchHistory}
      />
    </>
  );
}
