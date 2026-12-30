
"use client";

import { useRouter } from "next/dist/client/components/navigation";
import { useState } from "react";

export default function Hr() {
  const [kpiname, setKPIname] = useState("");
  const [weightage, setWeightage] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const router = useRouter();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading) return;

    setMessage("");
    setSuccess(false);

    const name = kpiname.trim();
    const weight = Number(weightage);

    // Client-side validation
    if (!name || name.length > 100) {
      setMessage("KPI name must contain 1-100 characters.");
      return;
    }

    if (
      !weightage ||
      !Number.isInteger(weight) ||
      weight <= 0 ||
      weight > 100
    ) {
      setMessage("Weightage must be an integer between 1 and 100.");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch("/api/hr/addKpi", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          weight,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to create KPI.");
      }

      setSuccess(true);
      setMessage(data.message || "KPI created successfully!");

      setKPIname("");
      setWeightage("");

      router.refresh(); // Refresh the page to reflect the new KPI
    } catch (error) {
      setSuccess(false);

      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );

    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="bg-slate-50 px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-5xl">

        <div className="max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-7">

            <h2 className="text-xl font-semibold text-slate-900">
              Create a KPI
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Define a new key performance indicator and its weightage.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* KPI Name */}
            <div>
              <label
                htmlFor="kpiname"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                KPI Name
              </label>

              <input
                id="kpiname"
                type="text"
                required
                maxLength={100}
                placeholder="e.g. Project Completion"
                value={kpiname}
                onChange={(e) => setKPIname(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              />

              <p className="mt-1 text-right text-xs text-slate-400">
                {kpiname.length}/100
              </p>
            </div>

            {/* Weightage */}
            <div>
              <label
                htmlFor="weightage"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Weightage
              </label>

              <input
                id="weightage"
                type="number"
                required
                min={1}
                max={100}
                step={1}
                placeholder="Enter weightage (1-100)"
                value={weightage}
                onChange={(e) => setWeightage(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              />

              <p className="mt-1 text-xs text-slate-400">
                Enter a value between 1 and 100.
              </p>
            </div>

            {/* Response Message */}
            {message && (
              <div
                role="status"
                aria-live="polite"
                className={`rounded-lg px-4 py-3 text-sm ${
                  success
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-600"
                }`}
              >
                {message}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating KPI..." : "Create KPI"}
            </button>

          </form>
        </div>
      </div>

    </main>
  );
}
