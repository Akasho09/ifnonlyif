import Hr from "@/components/rest/hrPage";
import KPIList from "@/components/rest/KPIList";
import { auth } from "@/lib/auth/auth";
import { Suspense } from "react";

export default async function HrContent() {
  const session = await auth();

  if (!session?.user?.id || session.user.role !== "HR") {
    return <div>You wish You were a HR</div>;
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-5xl space-y-8">
        <Hr />

        <Suspense
          fallback={
            <div className="rounded-xl bg-white p-6 text-center text-slate-500">
              Loading KPIs...
            </div>
          }
        >
          <KPIList />
        </Suspense>
      </div>
    </main>
  );
}