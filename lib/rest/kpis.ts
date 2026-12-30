import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/auth/prisma";

export async function getAllKpis() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    if (session.user.role !== "HR") {
      return NextResponse.json(
        { message: "Forbidden: HR access only" },
        { status: 403 }
      );
    }

    const kpis = await prisma.kPI.findMany({
      where: {
        HRid: Number(session.user.id),
      },
      orderBy: {
        id: "desc",
      },
      select: {
        id: true,
        name: true,
        weightage: true,
      },
    });

    return NextResponse.json(
      { kpis },
      { status: 200 }
    );

  } catch (error) {
    console.error("Error fetching KPIs:", error);

    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}