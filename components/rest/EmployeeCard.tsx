"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  employee: {
    id: number;
    name: string | null;
    personal: string | null;
    personalRating: number | null;
    kpids: {
      id: number;
      answer: string | null;
      rating: number | null;
      kpis: {
        id: number;
        name: string;
        weightage: number;
      };
    }[];
  };
}

type Key = number | "personal";
type Status = "rated" | "pending" | "waiting";

interface Row {
  key: Key;
  title: string;
  max: number;
  answer: string | null;
  rating: number | null;
  status: Status;
}

const statusOf = (answer: string | null, rating: number | null): Status =>
  rating !== null ? "rated" : answer?.trim() ? "pending" : "waiting";

const barColor: Record<Status, string> = {
  rated: "bg-emerald-500",
  pending: "bg-amber-400",
  waiting: "bg-slate-200",
};

export default function EmployeeCard({ employee }: Props) {
  const router = useRouter();

  const [drafts, setDrafts] = useState<Partial<Record<Key, string>>>({});
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({});
  const [saving, setSaving] = useState<Key | null>(null);
  const [notice, setNotice] = useState("");

  const totalWeightage = employee.kpids.reduce(
    (sum, item) => sum + item.kpis.weightage,
    0
  );
  const remaining = Math.max(0, 100 - totalWeightage);

  const rows: Row[] = employee.kpids.map((item) => ({
    key: item.id,
    title: item.kpis.name,
    max: item.kpis.weightage,
    answer: item.answer,
    rating: item.rating,
    status: statusOf(item.answer, item.rating),
  }));

  if (remaining > 0) {
    rows.push({
      key: "personal",
      title: "Personal opinion",
      max: remaining,
      answer: employee.personal,
      rating: employee.personalRating,
      status: statusOf(employee.personal, employee.personalRating),
    });
  }

  const score = rows.reduce((sum, row) => sum + (row.rating ?? 0), 0);
  const pending = rows.filter((row) => row.status === "pending").length;
  const rated = rows.filter((row) => row.status === "rated").length;

  const displayName = employee.name || `Employee #${employee.id}`;

  async function submit({ key, max }: Row) {
    if (saving !== null) return;

    const value = drafts[key]?.trim() ?? "";
    const rating = Number(value);

    if (value === "" || !Number.isInteger(rating) || rating < 0 || rating > max) {
      setErrors((prev) => ({
        ...prev,
        [key]: `Enter a whole number from 0 to ${max}.`,
      }));
      return;
    }

    try {
      setSaving(key);
      setNotice("");
      setErrors((prev) => ({ ...prev, [key]: "" }));

      const isPersonal = key === "personal";
      const res = await fetch(
        isPersonal
          ? "/api/manager/evaluatePersonal"
          : "/api/manager/evaluateKpi",
        {
          method: isPersonal ? "POST" : "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            isPersonal
              ? { employeeId: employee.id, rating }
              : { id: key, rating }
          ),
        }
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setNotice("Rating saved.");
      router.refresh();
    } catch (error) {
      setErrors((prev) => ({
        ...prev,
        [key]:
          error instanceof Error && error.message
            ? error.message
            : "Couldn't save the rating. Try again.",
      }));
    } finally {
      setSaving(null);
    }
  }

  return (
    <details className="group my-3 rounded-2xl border border-slate-200 bg-white open:border-slate-300">
      <summary className="cursor-pointer list-none rounded-2xl p-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 sm:p-5 [&::-webkit-details-marker]:hidden">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 font-semibold text-indigo-700">
            {displayName.charAt(0).toUpperCase()}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold text-slate-900">
              {displayName}
            </p>
            <p className="text-xs text-slate-500">
              ID {employee.id}, {rated} of {rows.length} rated
            </p>
          </div>

          {pending > 0 && (
            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
              {pending} to review
            </span>
          )}

          <p className="text-right text-lg font-semibold tabular-nums text-slate-900">
            {score}
            <span className="text-sm font-normal text-slate-400">/100</span>
          </p>

          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="h-5 w-5 shrink-0 text-slate-400 transition-transform group-open:rotate-180 motion-reduce:transition-none"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="m5 7.5 5 5 5-5" />
          </svg>
        </div>

        {/* Each segment is as wide as its weightage and coloured by status */}
        <div aria-hidden="true" className="mt-4 flex h-1.5 gap-1">
          {rows.map((row) => (
            <div
              key={row.key}
              title={`${row.title}: ${row.max}%`}
              style={{ flexGrow: row.max, flexBasis: 0 }}
              className={`rounded-full ${barColor[row.status]}`}
            />
          ))}
        </div>
      </summary>

      <ul className="divide-y divide-slate-100 border-t border-slate-200">
        {rows.map((row) => (
          <li key={row.key} className="p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-medium text-slate-900">{row.title}</p>
                <p className="text-xs text-slate-500">Weightage {row.max}%</p>
              </div>

              {row.status === "rated" && (
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold tabular-nums text-emerald-700">
                  {row.rating}/{row.max}
                </span>
              )}
              {row.status === "waiting" && (
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-500">
                  Awaiting answer
                </span>
              )}
            </div>

            {row.answer?.trim() && (
              <p className="mt-3 whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-3 text-sm leading-6 text-slate-700">
                {row.answer}
              </p>
            )}

            {row.status === "pending" && (
              <div className="mt-3">
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={row.max}
                    step={1}
                    value={drafts[row.key] ?? ""}
                    onChange={(e) => {
                      setDrafts((prev) => ({
                        ...prev,
                        [row.key]: e.target.value,
                      }));
                      setErrors((prev) => ({ ...prev, [row.key]: "" }));
                    }}
                    onKeyDown={(e) => e.key === "Enter" && submit(row)}
                    aria-label={`Rating for ${row.title}, 0 to ${row.max}`}
                    aria-invalid={Boolean(errors[row.key])}
                    placeholder={`0–${row.max}`}
                    className="w-24 rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 aria-[invalid=true]:border-red-500"
                  />

                  <button
                    type="button"
                    onClick={() => submit(row)}
                    disabled={!drafts[row.key] || saving !== null}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {saving === row.key ? "Saving..." : "Save rating"}
                  </button>
                </div>

                {errors[row.key] && (
                  <p role="alert" className="mt-2 text-sm text-red-600">
                    {errors[row.key]}
                  </p>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>

      <p role="status" className="px-5 text-sm text-emerald-700 [&:not(:empty)]:pb-4">
        {notice}
      </p>
    </details>
  );
}