import EmployeeCard from "./EmployeeCard";

interface Props {
  team: {
    id: number;
    name: string | null;
    personal: string | null;
    personalRating: number | null;
    kpids: {
      id: number;
      answer: string | null;
      rating: number | null;
      kpis: {
        id: number;
        name: string;
        weightage: number;
      };
    }[];
  }[];
}

export default function TeamList({ team }: Props) {
  return (
    <div className="divide-y border-y">
      {team.length === 0 ? (
        <p className="py-10 text-center text-sm text-slate-500">
          No team members found.
        </p>
      ) : (
        team.map((employee) => (
          <EmployeeCard key={employee.id} employee={employee} />
        ))
      )}
    </div>
  );
}