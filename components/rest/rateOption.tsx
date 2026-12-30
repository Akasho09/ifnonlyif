
"use client";

import { useState } from "react";

interface Props {
  id: number;
  maxWeightage: number;
}

export default function RateKpi({ id, maxWeightage }: Props) {
  const [rating, setRating] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    try {
        console.log("id : " , id)
        console.log("rating : " , rating)

      setLoading(true);

      const res = await fetch("/api/evaluateKpi", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id : Number(id),
          rating: Number(rating),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to save rating.");
      }

      setMessage("Rating saved successfully.");
      window.location.reload();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 border-t border-slate-100 pt-3">
      <label className="mb-2 block text-xs font-medium text-slate-600">
        Evaluate employee (0–{maxWeightage})
      </label>

      <div className="flex flex-wrap items-center gap-2">
        <input
          type="number"
          min={0}
          max={maxWeightage}
          step={1}
          value={rating}
          onChange={(e) => setRating(e.target.value)}
          placeholder="Enter rating"
          className="w-32 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        />

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700 disabled:opacity-50"
        >
          {loading ? "Saving..." : "Save Rating"}
        </button>
      </div>

      {message && (
        <p className="mt-2 text-xs text-slate-600">{message}</p>
      )}
    </form>
  );
}
