
import { auth } from "@/lib/auth/auth";
import { getAllKpis } from "@/lib/rest/kpis";

export default async function KPIList() {
  const session = await auth();

  if (!session?.user?.id || session.user.role !== "HR") {
    return null;
  }

  const response = await getAllKpis();

  if (!response.ok) {
    return null;
  }

  const result = await response.json();

  if (!("kpis" in result)) {
    return null;
  }

  const kpis = result.kpis;


  return (
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            My KPIs
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage the performance indicators you've created.
          </p>
        </div>

        <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700">
          {kpis.length} KPIs
        </span>
      </div>

      {kpis.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 py-12 text-center">
          <p className="font-medium text-slate-700">
            No KPIs created yet
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Create your first KPI to get started.
          </p>
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {kpis.map((kpi: { id: number; name: string; weightage: number }, index: number) => (
              <div
                key={kpi.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 p-4 transition hover:border-indigo-200 hover:bg-slate-50"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 font-semibold text-indigo-600">
                    {index + 1}
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate font-medium text-slate-900">
                      {kpi.name}
                    </h3>
                    <p className="text-xs text-slate-500">
                      KPI ID: #{kpi.id}
                    </p>
                  </div>
                </div>

                <span className="shrink-0 rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700">
                  {kpi.weightage}%
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
