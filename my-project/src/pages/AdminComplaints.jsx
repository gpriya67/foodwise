import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowLeft, Loader2, Send, Inbox } from "lucide-react";
import { getAllComplaints, updateComplaint } from "../api/complaint.api";

const TABS = [
  ["all", "All"],
  ["open", "Open"],
  ["in-progress", "In Progress"],
  ["resolved", "Resolved"],
];

const STATUS_STYLE = {
  open: "bg-amber-100 text-amber-700",
  "in-progress": "bg-sky-100 text-sky-700",
  resolved: "bg-emerald-100 text-emerald-700",
};

const STATUS_LABEL = {
  open: "Open",
  "in-progress": "In Progress",
  resolved: "Resolved",
};

const QUICK_REPLIES = [
  "We are looking into this",
  "Assigned to the maintenance team",
  "Issue fixed. Please confirm",
];

const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

const fmtShort = (d) =>
  d
    ? new Date(d).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

const initials = (name) =>
  (name || "?")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("");

const studentOf = (c) =>
  c?.studentId && typeof c.studentId === "object" ? c.studentId : {};

const AdminComplaints = () => {
  const navigate = useNavigate();

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("all");
  const [busyId, setBusyId] = useState(null);
  const [notes, setNotes] = useState({});
  const [selectedId, setSelectedId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getAllComplaints();
      if (result.success) {
        const rows = result.data || [];
        setComplaints(rows);
        setNotes(
          Object.fromEntries(rows.map((c) => [c._id, c.adminNote || ""])),
        );
      } else {
        toast.error(result.message || "Could not load complaints");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not load complaints");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const counts = useMemo(
    () => ({
      all: complaints.length,
      open: complaints.filter((c) => c.status === "open").length,
      "in-progress": complaints.filter((c) => c.status === "in-progress")
        .length,
      resolved: complaints.filter((c) => c.status === "resolved").length,
    }),
    [complaints],
  );

  const shown =
    tab === "all" ? complaints : complaints.filter((c) => c.status === tab);

  const selected = shown.find((c) => c._id === selectedId) || shown[0] || null;

  const save = async (c, status) => {
    setBusyId(c._id);
    try {
      const result = await updateComplaint(c._id, {
        status: status || c.status,
        adminNote: notes[c._id] ?? "",
      });
      if (result.success) {
        setComplaints((prev) =>
          prev.map((x) =>
            x._id === c._id
              ? { ...x, ...result.data, studentId: x.studentId }
              : x,
          ),
        );
        toast.success("Complaint updated");
      } else {
        toast.error(result.message || "Could not update complaint");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not update complaint");
    } finally {
      setBusyId(null);
    }
  };

  const addQuickReply = (id, text) =>
    setNotes((n) => {
      const current = n[id] ?? "";
      const next = current.trim() ? `${current.trim()} ${text}.` : `${text}.`;
      return { ...n, [id]: next.slice(0, 300) };
    });

  const s = studentOf(selected);
  const busy = selected ? busyId === selected._id : false;

  return (
    <div className="bg-[#1f2020] min-h-screen px-4 sm:px-6 lg:px-8 pt-6 pb-10 mt-24">
      <div className="max-w-8xl mx-auto space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/admin-dashboard")}
              aria-label="Back to dashboard"
              className="w-10 h-10 shrink-0 rounded-full border border-rose-200 bg-white flex items-center justify-center hover:bg-rose-50 cursor-pointer"
            >
              <ArrowLeft size={16} />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-white">
                Student Complaints
              </h1>
              <p className="text-xs sm:text-sm text-gray-200">
                Triage room, water, and meal issues in one focused workspace.
              </p>
            </div>
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            {TABS.map(([key, label]) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition border ${
                  tab === key
                    ? "bg-[#b3001b] border-white text-white"
                    : "bg-white border-white text-slate-600 hover:bg-rose-50"
                }`}
              >
                {label} ({counts[key]})
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center p-10">
            <Loader2 className="w-6 h-6 animate-spin text-[#b3001b]" />
          </div>
        ) : shown.length === 0 ? (
          <div className="bg-white border border-rose-100 rounded-3xl p-10 text-center">
            <div className="w-12 h-12 mx-auto rounded-full bg-rose-50 text-[#b3001b] flex items-center justify-center mb-3">
              <Inbox size={20} />
            </div>
            <p className="font-semibold text-slate-900">No complaints here</p>
            <p className="text-sm text-slate-500 mt-1">
              New complaints from students will show up in this list.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] items-start">
            <div className="space-y-3 lg:max-h-[70vh] lg:overflow-y-auto lg:pr-1">
              {shown.map((c) => {
                const st = studentOf(c);
                const active = selected?._id === c._id;
                return (
                  <button
                    key={c._id}
                    type="button"
                    onClick={() => setSelectedId(c._id)}
                    className={`w-full text-left bg-white rounded-2xl p-4 border-2 transition cursor-pointer hover:shadow-md ${
                      active ? "border-white" : "border-rose-100"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2 min-w-0">
                        <p className="font-bold text-slate-900 text-sm sm:text-base break-words">
                          {c.title}
                        </p>
                        <span className="text-[10px] font-medium capitalize bg-sky-50 text-sky-700 rounded-full px-2 py-0.5">
                          {c.category}
                        </span>
                      </div>
                      <span
                        className={`shrink-0 px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                          STATUS_STYLE[c.status] || STATUS_STYLE.open
                        }`}
                      >
                        {STATUS_LABEL[c.status] || c.status}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-700 mt-2 line-clamp-2 break-words">
                      {c.description}
                    </p>

                    <div className="flex items-center justify-between gap-3 border-t border-rose-100 mt-3 pt-2 text-[11px] text-slate-500">
                      <span className="truncate">
                        {st.name || "Unknown"}
                        {st.phoneNumber ? ` · ${st.phoneNumber}` : ""}
                      </span>
                      <span className="shrink-0">{fmtShort(c.createdAt)}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {selected && (
              <div className="bg-white border border-rose-100 rounded-2xl overflow-hidden lg:sticky lg:top-28">
                <div className="bg-rose-50/70 px-4 sm:px-5 py-4 flex items-start justify-between gap-3 border-b border-rose-100">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
                    <h2 className="text-lg font-bold text-slate-900 break-words">
                      {selected.title}
                    </h2>
                    <span className="text-[11px] font-medium capitalize bg-sky-50 text-sky-700 rounded-full px-2 py-0.5">
                      {selected.category}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {fmtDate(selected.createdAt)}
                    </span>
                  </div>
                  <span
                    className={`shrink-0 px-3 py-1 rounded-full text-xs font-semibold ${
                      STATUS_STYLE[selected.status] || STATUS_STYLE.open
                    }`}
                  >
                    {STATUS_LABEL[selected.status] || selected.status}
                  </span>
                </div>

                <div className="p-4 sm:p-5 space-y-5">
                  <div className="flex items-center gap-3 bg-rose-50/70 border border-rose-100 rounded-xl px-4 py-3">
                    <div className="w-10 h-10 shrink-0 rounded-full bg-rose-100 text-[#b3001b] text-sm font-bold flex items-center justify-center">
                      {initials(s.name)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {s.name || "Unknown"}
                      </p>
                      <p className="text-[11px] sm:text-xs text-slate-500 break-all">
                        {s.phoneNumber || ""}
                        {s.phoneNumber && s.email ? " · " : ""}
                        {s.email || ""}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-[11px] text-slate-500 mb-1.5">
                      Complaint details
                    </p>
                    <div className="border border-rose-100 rounded-xl px-4 py-3 text-sm text-slate-800 break-words">
                      {selected.description}
                    </div>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <label className="text-xs font-bold text-slate-900">
                        Reply to student
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {QUICK_REPLIES.map((text) => (
                          <button
                            key={text}
                            type="button"
                            onClick={() => addQuickReply(selected._id, text)}
                            className="text-[10px] font-medium bg-rose-50 border border-rose-100 text-slate-600 hover:bg-rose-100 rounded-full px-2.5 py-1 cursor-pointer"
                          >
                            {text}
                          </button>
                        ))}
                      </div>
                    </div>
                    <textarea
                      value={notes[selected._id] ?? ""}
                      onChange={(e) =>
                        setNotes((n) => ({
                          ...n,
                          [selected._id]: e.target.value,
                        }))
                      }
                      maxLength={300}
                      rows={3}
                      placeholder="Write a short update for the resident (optional)..."
                      className="w-full border border-rose-100 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#b3001b] resize-none bg-white"
                    />
                    <p className="text-[11px] text-slate-400 text-right">
                      {(notes[selected._id] ?? "").length}/300
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 border-t border-rose-100 pt-4">
                    {selected.status !== "in-progress" && (
                      <button
                        onClick={() => save(selected, "in-progress")}
                        disabled={busy}
                        className="px-4 py-1.5 rounded-full text-xs font-semibold bg-sky-100 text-sky-700 hover:bg-sky-200 disabled:opacity-60 cursor-pointer"
                      >
                        Mark In Progress
                      </button>
                    )}
                    {selected.status !== "resolved" && (
                      <button
                        onClick={() => save(selected, "resolved")}
                        disabled={busy}
                        className="px-4 py-1.5 rounded-full text-xs font-semibold bg-emerald-200 text-emerald-800 hover:bg-emerald-300 disabled:opacity-60 cursor-pointer"
                      >
                        Mark Resolved
                      </button>
                    )}
                    {selected.status !== "open" && (
                      <button
                        onClick={() => save(selected, "open")}
                        disabled={busy}
                        className="px-4 py-1.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-700 hover:bg-amber-200 disabled:opacity-60 cursor-pointer"
                      >
                        Reopen
                      </button>
                    )}
                    <button
                      onClick={() => save(selected)}
                      disabled={busy}
                      className="sm:ml-auto px-5 py-2 rounded-full text-xs font-semibold bg-[#b3001b] text-white hover:bg-[#98001a] disabled:opacity-60 cursor-pointer inline-flex items-center gap-1.5"
                    >
                      {busy ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Send size={12} />
                      )}
                      Save Reply
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminComplaints;
