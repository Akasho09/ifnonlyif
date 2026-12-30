
import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";

async function DashboardContent() {
  await connection();
  const session = await auth();
  if (!session) redirect("/login");

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-5xl px-6 py-12">
        <h1> HOME PAGE : </h1>
        <div className="rounded-xl border border-gray-200 bg-white p-6">

          <div className="space-y-5">
            <div>
              <p className="text-sm text-gray-500">Full Name</p>
              <p className="mt-1 font-medium text-gray-900">
                {session.user?.name || "Not available"}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Email Address</p>
              <p className="mt-1 font-medium text-gray-900">
                {session.user?.email || "Not available"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function Dashboard() {
  return (
    <Suspense fallback={<div className="p-8 text-gray-500">Loading...</div>}>
      <DashboardContent />
    </Suspense>
  );
}
