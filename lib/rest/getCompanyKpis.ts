import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/auth/prisma";

export default async function getCompanyKpis() {
  const session = await auth();

  if (!session?.user?.id || session.user.role !== "Manager") {
    return [];
  }

  return prisma.kPI.findMany({
    orderBy: {
      id: "desc",
    },
    select: {
      id: true,
      name: true,
      weightage: true,
    },
  });
}