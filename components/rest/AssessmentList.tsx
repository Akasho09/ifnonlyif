
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Assessment {
  id: number;
  kpiId: number;
  answer: string | null;
  rating: number | null;
  kpis: {
    name: string;
    weightage: number;
  };
}

interface Props {
  exams: Assessment[];
  personal: string | null; 
  personalRating: number | null;
}

export default function AssessmentList({ exams, personal , personalRating }: Props) {
  const router = useRouter();

  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [opinion, setOpinion] = useState(personal ?? "");
  const [loading, setLoading] = useState<number | null>(null);
  const [savingOpinion, setSavingOpinion] = useState(false);
  const [message, setMessage] = useState("");

  // KPI calculations
  const totalWeightage = exams.reduce(
    (sum, e) => sum + e.kpis.weightage,
    0
  );

const remaining = Math.max(0, 100 - totalWeightage);

const evaluated = exams.filter(e => e.rating !== null);
const pending = exams.filter(e => e.rating === null);

const evaluatedWeightage = evaluated.reduce(
  (sum, e) => sum + e.kpis.weightage,
  0
);

const pendingWeightage = pending.reduce(
  (sum, e) => sum + e.kpis.weightage,
  0
);

const kpiRating = evaluated.reduce(
  (sum, e) => sum + (e.rating ?? 0),
  0
);

const opinionSubmitted = !!personal?.trim();
const opinionEvaluated = remaining === 0 || personalRating !== null;

const finalRating = kpiRating + (personalRating ?? 0);

const finalWeightage =
  evaluatedWeightage +
  (personalRating !== null ? remaining : 0);

const totalPendingWeightage =
  pendingWeightage + (opinionEvaluated ? 0 : remaining);

const allRated = pending.length === 0 && opinionEvaluated;

const totalEvaluatedItems =
  evaluated.length + (opinionEvaluated && remaining > 0 ? 1 : 0);

const totalItems = exams.length + (remaining > 0 ? 1 : 0);

const progress =
  totalWeightage + remaining > 0
    ? (finalWeightage / (totalWeightage + remaining)) * 100
    : 0;

  async function submitAnswer(id: number) {
    const answer = answers[id]?.trim();

    if (!answer) {
      setMessage("Please enter your answer.");
      return;
    }

    try {
      setLoading(id);
      setMessage("");

      const res = await fetch("/api/emp/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, answer }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      setMessage("Answer submitted successfully.");
      setAnswers((old) => ({ ...old, [id]: "" }));

      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setLoading(null);
    }
  }

  async function submitOpinion() {
    if (!opinion.trim()) {
      setMessage("Please enter your personal opinion.");
      return;
    }

    try {
      setSavingOpinion(true);
      setMessage("");

      const res = await fetch("/api/emp/personal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ personal: opinion }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      setMessage("Personal opinion saved successfully.");
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setSavingOpinion(false);
    }
  }

  return (
    <div>
      {message && (
        <p role="status" className="mb-4 text-sm text-indigo-600">
          {message}
        </p>
      )}
  
      {/* Appraisal Summary */}
     <section className="mb-6 rounded-xl border bg-white p-5">
  <h3 className="text-lg font-bold">Appraisal Summary</h3>

  <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
    <div>
      <p className="text-xs text-slate-500">Final Rating</p>
      <p className="text-xl font-bold text-green-600">
        {finalRating} / 100
      </p>
    </div>

    <div>
      <p className="text-xs text-slate-500">Evaluated Weightage</p>
      <p className="text-xl font-bold">{finalWeightage}%</p>
    </div>

    <div>
      <p className="text-xs text-slate-500">Pending Weightage</p>
      <p className="text-xl font-bold text-amber-600">
        {totalPendingWeightage}%
      </p>
    </div>

    <div>
      <p className="text-xs text-slate-500">Evaluated Items</p>
      <p className="text-xl font-bold">
        {totalEvaluatedItems}/{totalItems}
      </p>
    </div>
  </div>

  <div className="mt-5">
    <div className="mb-2 flex justify-between text-sm">
      <span>Evaluation Progress</span>
      <span>{Math.round(progress)}%</span>
    </div>

    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
      <div
        className="h-full rounded-full bg-indigo-600"
        style={{ width: `${progress}%` }}
      />
    </div>
  </div>

  <p className="mt-3 text-sm text-slate-500">
    {allRated ? "Appraisal completed" : "Appraisal pending"}
  </p>
</section>

      {/* Assigned KPIs */}
      <div className="grid gap-4 sm:grid-cols-2">
        {exams.map((item) => (
          <div
            key={item.id}
            className="mb-4 rounded-xl border bg-white p-5"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-slate-900">
                {item.kpis.name}
              </h3>

              <span className="text-sm text-slate-500">
                {item.kpis.weightage}%
              </span>
            </div>

            {/* CASE 1: Manager rated */}
            {item.rating !== null ? (
              <div className="mt-4 space-y-3">
                <div>
                  <p className="text-sm font-medium text-slate-600">
                    Your Answer
                  </p>
                  <p className="mt-1 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-slate-800">
                    {item.answer || "No answer submitted"}
                  </p>
                </div>

                <div>
                  <p className="text-sm font-medium text-slate-600">
                    Manager Rating
                  </p>
                  <p className="mt-1 font-bold text-green-600">
                    {item.rating} / {item.kpis.weightage}
                  </p>
                </div>
              </div>
            ) : item.answer?.trim() ? (

              /* CASE 2: Answer submitted, awaiting rating */
              <div className="mt-4">
                <p className="text-sm font-medium text-slate-600">
                  Your Submitted Answer
                </p>

                <p className="mt-1 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-slate-800">
                  {item.answer}
                </p>

                <p className="mt-3 text-sm font-medium text-amber-600">
                  Waiting for manager rating
                </p>
              </div>

            ) : (

              /* CASE 3: No answer submitted */
              <div className="mt-4">
                <textarea
                  value={answers[item.id] ?? ""}
                  onChange={(e) =>
                    setAnswers((prev) => ({
                      ...prev,
                      [item.id]: e.target.value,
                    }))
                  }
                  placeholder="Write your self-assessment..."
                  className="w-full rounded-lg border p-3"
                  rows={4}
                />

                <button
                  onClick={() => submitAnswer(item.id)}
                  disabled={
                    !answers[item.id]?.trim() || loading === item.id
                  }
                  className="mt-3 rounded-lg bg-indigo-600 px-4 py-2 text-white disabled:opacity-50"
                >
                  {loading === item.id ? "Submitting..." : "Submit Answer"}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Personal Opinion */}
     {remaining > 0 && (
  <section className="mt-6 rounded-xl border bg-white p-5">
    <div className="flex justify-between">
      <h3 className="font-bold">Personal Opinion</h3>
      <span className="text-sm text-indigo-600">{remaining}%</span>
    </div>

    {!opinionSubmitted ? (
      <>
        <textarea
          value={opinion}
          onChange={(e) => setOpinion(e.target.value)}
          placeholder="Write your personal contribution..."
          rows={4}
          className="mt-4 w-full rounded-lg border p-3"
        />

        <button
          onClick={submitOpinion}
          disabled={!opinion.trim() || savingOpinion}
          className="mt-3 rounded-lg bg-indigo-600 px-4 py-2 text-white disabled:opacity-50"
        >
          {savingOpinion ? "Submitting..." : "Submit Opinion"}
        </button>
      </>
    ) : (
      <>
        <p className="mt-4 whitespace-pre-wrap rounded-lg bg-slate-50 p-3">
          {personal}
        </p>

        {personalRating !== null ? (
          <p className="mt-3 font-semibold text-green-600">
            Manager Rating: {personalRating} / {remaining}
          </p>
        ) : (
          <p className="mt-3 text-sm font-medium text-amber-600">
            Waiting for manager rating
          </p>
        )}
      </>
    )}
  </section>
)}

    </div>
  );
}
