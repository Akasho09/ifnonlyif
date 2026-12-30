
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Person {
  name: string | null;
  id: number;
}

interface Props {
  role: string;
  hrs: Person[];
  mrs: Person[];
  id: number;
  currenHR: number | null;
  currenMR: number | null;
}

export default function Form({
  role,
  hrs,
  mrs,
  id,
  currenHR,
  currenMR,
}: Props) {
  const router = useRouter();

  // const showHR = role === "NormalEmp" || role === "Manager";
  // const showManager = role === "NormalEmp" || role === "HR";
  const showHR = true
  const showManager = true

  const [hr, sethr] = useState<number>(currenHR ?? -1);
  const [mr, setmr] = useState<number>(currenMR ?? -1);

  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleclick() {
    setMessage("");

    if (showHR && hr === null) {
      setMessage("Please select an HR");
      setError(true);
      return;
    }

    if (showManager && mr === null) {
      setMessage("Please select a Manager");
      setError(true);
      return;
    }

    if (
      (!showHR || hr === currenHR) &&
      (!showManager || mr === currenMR)
    ) {
      setMessage("No changes detected in reporting structure.");
      setError(true);
      return;
    }

    try {
      setLoading(true);

      const body: { id: number; hr?: number; mr?: number } = { id };

      if (showHR) body.hr = hr!;
      if (showManager) body.mr = mr!;

      const res = await fetch("/api/sethrnmr", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Update failed");
      }

      setMessage(data.message);
      setError(false);

      // Refresh server component data
      router.refresh();

    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : "Something went wrong"
      );
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="space-y-5">

        {showHR && (
          <div>
            <label
              htmlFor="reportingHR"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Reporting HR
            </label>

            <select
              id="reportingHR"
              value={hr ?? ""}
              onChange={(e) =>
                sethr(e.target.value === "" ? -1 : Number(e.target.value))
              }
              disabled={loading}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value={-1} disabled>
                Select HR
              </option>

              {hrs.map((h) => (
                <option value={h.id} key={h.id}>
                  {h.name} (ID: {h.id})
                </option>
              ))}
            </select>
          </div>
        )}

        {showManager && (
          <div>
            <label
              htmlFor="reportingManager"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Reporting Manager
            </label>

            <select
              id="reportingManager"
              value={mr ?? ""}
              onChange={(e) =>
                setmr(e.target.value === "" ? -1 : Number(e.target.value))
              }
              disabled={loading}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value={-1} disabled>
                Select Manager
              </option>

              {mrs.map((m) => (
                <option value={m.id} key={m.id}>
                  {m.name} (ID: {m.id})
                </option>
              ))}
            </select>
          </div>
        )}

      </div>

      {message && (
        <p
          role="status"
          className={`mt-4 rounded-lg p-3 text-sm ${
            error
              ? "bg-red-50 text-red-700"
              : "bg-green-50 text-green-700"
          }`}
        >
          {message}
        </p>
      )}

      <div className="mt-7 flex justify-end">
        <button
          type="button"
          onClick={handleclick}
          disabled={loading}
          className="rounded-xl bg-slate-900 px-6 py-3 text-sm font-medium text-white transition hover:bg-slate-700 disabled:opacity-50"
        >
          {loading ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </>
  );
}
