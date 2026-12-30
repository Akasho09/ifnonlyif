
import { Suspense } from "react";
import Link from "next/link";
import getManagerTeam from "@/lib/rest/manager";
import TeamList from "@/components/rest/TeamList";
import { auth } from "@/lib/auth/auth";

async function ManagerDashboard() {
  const team = await getManagerTeam();
  const session = await auth();

  if(!session || session.user.role!="Manager"){
    return <div>You wish You were a Manager</div>;
  }

  const totalKpis = team.reduce(
    (total, employee) => total + employee.kpids.length,
    0
  );

  return (
    <>
      <div className="w-4xl mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">
            Manager Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your team's performance.
          </p>
        </div>

        <Link
          href="/manager/assign"
          className="m-8 rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white"
        >
          Assign KPIs
        </Link>
      </div>

      <div className="mb-8 flex gap-12 border-b pb-6">
        <div>
          <p className="text-sm text-slate-500">Team Members</p>
          <p className="text-2xl font-semibold">{team.length}</p>
        </div>

        <div>
          <p className="text-sm text-slate-500">KPI Assignments</p>
          <p className="text-2xl font-semibold">{totalKpis}</p>
        </div>
      </div>

      <TeamList team={team} />
    </>
  );
}

export default function ManagerPage() {
  return (
    <main className="w-4xl mx-auto min-h-screen px-5 py-10">
      <Suspense
        fallback={
          <div className="py-10 text-center text-sm text-slate-500">
            Loading manager dashboard...
          </div>
        }
      >
        <ManagerDashboard />
      </Suspense>
    </main>
  );
}
