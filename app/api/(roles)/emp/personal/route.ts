
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/auth/prisma";

export async function POST(req: Request) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    // if (session.user.role !== "NormalEmp") {
    //   return NextResponse.json(
    //     { message: "Employee access only" },
    //     { status: 403 }
    //   );
    // }

    const { personal } = await req.json();

    if (
      typeof personal !== "string" ||
      !personal.trim() ||
      personal.trim().length > 3000
    ) {
      return NextResponse.json(
        { message: "Invalid personal opinion." },
        { status: 400 }
      );
    }

    await prisma.employee.update({
      where: {
        id: Number(session.user.id),
      },
      data: {
        personal: personal.trim(),
      },
    });

    return NextResponse.json(
      { message: "Personal opinion saved successfully." },
      { status: 200 }
    );

  } catch (error) {
    console.error("Personal opinion error:", error);

    return NextResponse.json(
      { message: "Unable to save personal opinion." },
      { status: 500 }
    );
  }
}
