import AssignKpiForm from "@/components/rest/AssignKpiForm";
import getCompanyKpis from "@/lib/rest/getCompanyKpis";
import getManagerTeam from "@/lib/rest/manager";
import { Suspense } from "react";

async function Page() {
  const [team, kpis] = await Promise.all([
    getManagerTeam(),
    getCompanyKpis(),
  ]);

  return ( <>
      <h1 className="mb-2 text-2xl font-semibold">
        Assign KPIs
      </h1>

      <p className="mb-8 text-sm text-slate-500">
        Select company KPIs and distribute their weightage.
      </p>

      <AssignKpiForm
        team={team.map(({ id, name }) => ({ id, name }))}
        kpis={kpis}
      />
  </>
  );
}

export default function AssignPage() {
  return (
    <main className="mx-auto min-h-screen w-4xl px-5 py-10">
      <Suspense
        fallback={
          <div className="py-10 text-center text-sm text-slate-500">
            Loading Page...
          </div>
        }
      >
        <Page />
      </Suspense>
    </main>
  );
}
