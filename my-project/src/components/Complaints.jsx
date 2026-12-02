import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Loader2, ArrowRight } from "lucide-react";
import { createComplaint, getMyComplaints } from "../api/complaint.api";

const CATEGORIES = [
  ["water", "Water"],
  ["electricity", "Electricity"],
  ["cleaning", "Cleaning"],
  ["food", "Food"],
  ["wifi", "Wi-Fi"],
  ["other", "Other"],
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

const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "";

const ticketId = (id) =>
  id ? `#CMP-${String(id).slice(-4).toUpperCase()}` : "";

const Complaints = () => {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  const [category, setCategory] = useState("other");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    try {
      const result = await getMyComplaints();
      if (result.success) setList(result.data || []);
      else toast.error(result.message || "Could not load complaints");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not load complaints");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const submit = async (e) => {
    e.preventDefault();

    if (!title.trim() || !description.trim()) {
      toast.error("Please enter a title and a description");
      return;
    }

    setSending(true);
    try {
      const result = await createComplaint({ category, title, description });
      if (result.success) {
        toast.success("Complaint submitted. We will update the status here.");
        setTitle("");
        setDescription("");
        setCategory("other");
        load();
      } else {
        toast.error(result.message || "Could not submit complaint");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not submit complaint");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="  min-h-screen px-4 sm:px-6 lg:px-8 pt-6 pb-10 mt-24">
      <div className="max-w-8xl mx-auto space-y-5">
        <div>
          <h1 className="text-3xl font-bold text-white">
            Complaints &amp; Support
          </h1>
          <p className="text-xs sm:text-sm text-white mt-1">
            Report a meal, booking, or hostel facility issue directly to Kitchen
            &amp; PG Ops.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.45fr_1fr] items-start bg-transparent ">
          <form
            onSubmit={submit}
            className=" border border-rose-100 rounded-3xl p-5 sm:p-7 space-y-5"
          >
            <div>
              <h2 className="text-lg font-bold text-white">Report a problem</h2>
              <p className="text-[11px] sm:text-xs text-white mt-0.5">
                Pick a category so your ticket routes to the right team
                immediately.
              </p>
            </div>

            <div>
              <label className="text-xs font-semibold text-white">
                Category
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {CATEGORIES.map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setCategory(value)}
                    className={`px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold border transition-colors ${
                      category === value
                        ? "bg-[#b3001b] border-[#b3001b] text-white"
                        : "bg-rose-50/60 border-rose-100 text-slate-600 hover:bg-rose-100"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-white">Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={100}
                placeholder="Example: No water in room 204"
                className="mt-1.5 w-full border border-rose-100 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#b3001b] bg-white"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-white">
                  Details
                </label>
                <span className="text-[11px] text-slate-400">
                  {description.length} / 500
                </span>
              </div>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={500}
                rows={5}
                placeholder="Tell us what happened and since when..."
                className="mt-1.5 w-full border border-rose-100 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#b3001b] resize-none bg-white"
              />
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
              <p className="text-[11px] text-white">
                Track the status of your ticket under My complaints.
              </p>
              <button
                type="submit"
                disabled={sending}
                className="bg-[#b3001b] hover:bg-[#98001a] text-white text-xs sm:text-sm font-semibold px-6 py-2.5 rounded-full disabled:opacity-60 cursor-pointer inline-flex items-center justify-center gap-2 transition-colors"
              >
                {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                Submit Complaint
                {!sending && <ArrowRight size={14} />}
              </button>
            </div>
          </form>

          <div className="bg-[#1F2020] border border-rose-100 rounded-3xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-white">My complaints</h2>
              <span className="text-[11px] text-white  rounded-full px-2.5 py-0.5">
                {list.length} ticket{list.length === 1 ? "" : "s"}
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {loading ? (
                <div className="flex justify-center p-8">
                  <Loader2 className="w-6 h-6 animate-spin text-[#b3001b]" />
                </div>
              ) : list.length === 0 ? (
                <p className="bg-rose-50/60 border border-rose-100 rounded-2xl p-4 text-sm text-white">
                  You have not submitted any complaints.
                </p>
              ) : (
                list.map((c) => (
                  <div
                    key={c._id}
                    className=" border border-rose-100 rounded-2xl p-4 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-[11px] text-slate-500 capitalize min-w-0 truncate">
                        {ticketId(c._id)} · {c.category}
                      </p>
                      <span
                        className={`shrink-0 px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                          STATUS_STYLE[c.status] || STATUS_STYLE.open
                        }`}
                      >
                        {STATUS_LABEL[c.status] || "Open"}
                      </span>
                    </div>

                    <p className="text-sm font-bold text-white break-words">
                      {c.title}
                    </p>

                    <p className="text-xs text-white break-words">
                      {c.description}
                    </p>

                    <p className="text-[11px] text-white">
                      Submitted {fmtDate(c.createdAt)}
                    </p>

                    {c.adminNote && (
                      <p className="text-xs bg-white text-white rounded-xl px-3 py-2 border border-rose-100">
                        <span className="font-semibold">Owner reply: </span>
                        {c.adminNote}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Complaints;
