import { auth } from "../auth/auth";
import { prisma } from "../auth/prisma";

export default async function getManagerTeam() {
  const session = await auth();

  if (!session?.user?.id || session.user.role !== "Manager") {
    return [];
  }

  return prisma.employee.findMany({
    where: {
      repManagerId: Number(session.user.id),
      role: "NormalEmp",
    },
    select: {
      id: true,
      name: true,
      personal: true,
      personalRating: true,
      kpids: {
        select: {
          id: true,
          answer: true,
          rating: true,
          kpis: {
            select: {
              id: true,
              name: true,
              weightage: true,
            },
          },
        },
      },
    },
  });
}