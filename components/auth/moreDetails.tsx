
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";
import { Suspense } from "react";

import getAllHrs from "@/lib/rest/hr";
import getAllMrs from "@/lib/rest/mr";
import getEmpDetails from "@/lib/rest/empDetails";

import Form from "../rest/hrNmr";

async function Content() {
  // 1. Authentication
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  // 2. Fetch required data concurrently
  const [empDetails, hrs, mrs] = await Promise.all([
    getEmpDetails(),
    getAllHrs(),
    getAllMrs(),
  ]);

  if (!empDetails) {
    redirect("/login");
  }

  // 3. Find current reporting HR and Manager
  const currentHR = hrs.find(
    (h) => h.id === empDetails.repHRid
  );

  const currentManager = mrs.find(
    (m) => m.id === empDetails.repManagerId
  );

  const role = session.user.role;

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10 sm:py-14">
      <div className="mx-auto max-w-3xl">

        {/* Page Header */}
        <div className="mb-8">
          <p className="text-sm font-medium text-blue-600">
            ACCOUNT SETTINGS
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            My Profile
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage your account and reporting relationships.
          </p>
        </div>

        {/* Profile Card */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="flex flex-wrap items-center gap-4">

            {/* Avatar */}
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-blue-100 text-2xl font-bold text-blue-700">
              {session.user.name?.charAt(0).toUpperCase() ?? "U"}
            </div>

            {/* User Details */}
            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-semibold text-slate-900">
                {session.user.name ?? "User"}
              </h2>

              <p className="break-all text-sm text-slate-500">
                {session.user.email}
              </p>
            </div>

            {/* Role */}
            <span className="rounded-full bg-blue-50 px-4 py-1.5 text-xs font-semibold text-blue-700">
              {role}
            </span>

          </div>

          {/* Reporting Information */}
          <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">

            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Reporting HR
              </p>

              <p className="mt-2 font-semibold text-slate-900">
                {currentHR?.name ?? "Not Assigned"}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Reporting Manager
              </p>

              <p className="mt-2 font-semibold text-slate-900">
                {currentManager?.name ?? "Not Assigned"}
              </p>
            </div>

          </div>
        </section>

        {/* Reporting Structure */}
          <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <div className="mb-6">
              <h2 className="text-lg font-semibold text-slate-900">
                Reporting Structure
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                View or update your reporting relationships.
              </p>
            </div>

            {/* // allow only HR to update this */}
            <Form
              hrs={hrs}
              mrs={mrs}
              role={role}
              id={Number(session.user.id)}
              currenHR={currentHR?.id ?? -1}
              currenMR={currentManager?.id ?? -1}
            />

          </section>

      </div>
    </main>
  );
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen p-8 text-center text-slate-500">
          Loading profile...
        </div>
      }
    >
      <Content />
    </Suspense>
  );
}
