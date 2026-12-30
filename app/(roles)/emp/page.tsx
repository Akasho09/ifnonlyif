import { getEmpAssements } from "@/lib/rest/empDetails";
import { Suspense } from "react";
import AssessmentList from "@/components/rest/AssessmentList";
import getOpinion from "@/lib/rest/getPersonalOpinio";

async function F1() {
  const [exams, opinion] = await Promise.all([
    getEmpAssements(),
    getOpinion(),
  ]);

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-12">
      <div className="mx-auto max-w-4xl">

        {/* Keep your existing employee header and details sections here */}

        <section className="mt-8">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                My Assessments
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Submit your self-assessment for each assigned KPI.
              </p>
            </div>

            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              {exams.length} Records
            </span>
          </div>

          {exams.length === 0 && (
            <p className="mb-5 rounded-xl border bg-white p-8 text-center text-slate-500">
              No assessments assigned yet.
            </p>
          )}

          <AssessmentList
            exams={exams}
            personal={opinion?.personal ?? null}
            personalRating={opinion?.personalRating ?? null}
          />
        </section>

      </div>
    </main>
  );
}

export default function EmployeePage() {
  return (
    <Suspense fallback={<div className="p-8 text-slate-500">Loading dashboard...</div>}>
      <F1 />
    </Suspense>
  );
}