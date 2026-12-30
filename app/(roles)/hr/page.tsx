import HrContent from "@/components/rest/HrContent";
import { Suspense } from "react";

export default function HrPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-slate-500">
          Loading HR Dashboard...
        </div>
      }
    >
      <HrContent />
    </Suspense>
  );
}