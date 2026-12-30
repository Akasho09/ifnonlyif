"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  team: { id: number; name: string | null }[];
  kpis: { id: number; name: string; weightage: number }[];
}

export default function AssignKpiForm({ team, kpis }: Props) {
  const router = useRouter();

  const [employees, setEmployees] = useState<number[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const personal = kpis.find(
    (kpi) => kpi.name.toLowerCase() === "personal contribution"
  );

  const companyKpis = kpis.filter(
    (kpi) => kpi.id !== personal?.id
  );

  const selectedKpis = companyKpis.filter(
    (kpi) => selected.includes(kpi.id)
  );

  const total = selectedKpis.reduce(
    (sum, kpi) => sum + kpi.weightage,
    0
  );

  const remaining = 100 - total;

  function toggleEmployee(id: number) {
    setEmployees((old) =>
      old.includes(id)
        ? old.filter((x) => x !== id)
        : [...old, id]
    );
  }

  function toggleKpi(id: number) {
    setSelected((old) =>
      old.includes(id)
        ? old.filter((x) => x !== id)
        : [...old, id]
    );
  }

  async function submit() {
    setMessage("");

    if (!employees.length || !selected.length ) {
      setMessage("Select employees and KPIs. Personal Contribution must exist.");
      return;
    }

    if (total > 100) {
      setMessage("Total KPI weightage cannot exceed 100%.");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch("/api/manager/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeIds: employees,
          assignments: [
            ...selectedKpis.map((kpi) => ({
              kpiId: kpi.id,
              weightage: kpi.weightage,
            }))
          ],
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Assignment failed.");
      }

      setMessage("KPIs assigned successfully.");
      setEmployees([]);
      setSelected([]);
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-7 rounded-xl border bg-white p-6">

      <section>
        <h2 className="mb-3 font-semibold">Select employees</h2>

        <div className="space-y-2">
          {team.map((emp) => (
            <label key={emp.id} className="flex gap-3 text-sm">
              <input
                type="checkbox"
                checked={employees.includes(emp.id)}
                onChange={() => toggleEmployee(emp.id)}
              />
              {emp.name || `Employee #${emp.id}`}
            </label>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-semibold">Select company KPIs</h2>

        {companyKpis.map((kpi) => {
          const isSelected = selected.includes(kpi.id);

          const wouldExceed =
            !isSelected && total + kpi.weightage > 100;

          return (
            <label
              key={kpi.id}
              className="flex items-center justify-between border-b py-3 text-sm"
            >
              <span className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={isSelected}
                  disabled={wouldExceed}
                  onChange={() => toggleKpi(kpi.id)}
                />

                {kpi.name}
              </span>

              <span className={wouldExceed ? "text-red-500" : ""}>
                {kpi.weightage}%
                {wouldExceed && " (Exceeds 100%)"}
              </span>
            </label>
          );
        })}
      </section>

      <section className="rounded-lg bg-slate-50 p-4">
        <h2 className="mb-3 font-semibold">Weightage summary</h2>

        <div className="flex justify-between text-sm">
          <span>Selected KPIs</span>
          <span>{total}%</span>
        </div>

        <div className="mt-2 flex justify-between text-sm">
          <span>Personal Contribution</span>
          <span className={remaining < 0 ? "text-red-500" : ""}>
            {remaining}%
          </span>
        </div>

        <div className="mt-3 flex justify-between border-t pt-3 font-semibold">
          <span>Total</span>
          <span>{total + remaining}%</span>
        </div>
      </section>

      {message && (
        <p role="status" className="text-sm text-indigo-600">
          {message}
        </p>
      )}

      <button
        type="button"
        disabled={ loading || !employees.length || !selected.length || total > 100 }
        onClick={submit}
        className="w-full rounded-lg bg-indigo-600 p-3 text-sm font-semibold text-white disabled:opacity-50 cursor-pointer"
      >
        {loading ? "Assigning..." : "Assign KPIs"}
      </button>
    </div>
  );
}