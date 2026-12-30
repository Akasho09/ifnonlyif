
import { prisma } from "@/lib/auth/prisma";
import { auth } from "@/lib/auth/auth";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();

    console.log("4")

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    if (session.user.role !== "NormalEmp") {
      return NextResponse.json(
        { message: "Employee access only" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { id, answer } = body;

      console.log("5")

    if (
      !Number.isSafeInteger(id) ||
      id <= 0 ||
      typeof answer !== "string" ||
      answer.trim().length === 0 ||
      answer.trim().length > 2000
    ) {
      return NextResponse.json(
        { message: "Invalid answer or assignment ID." },
        { status: 400 }
      );
    }

    const assignment = await prisma.idMap.findFirst({
      where: {
        id,
        empId: Number(session.user.id),
      },
      select: {
        id: true,
        rating: true,
      },
    });
      console.log("6")


    if (!assignment) {
      return NextResponse.json(
        { message: "Assignment not found." },
        { status: 404 }
      );
    }

    if (assignment.rating !== null) {
      return NextResponse.json(
        { message: "This KPI has already been evaluated." },
        { status: 400 }
      );
    }

      console.log("7")

    await prisma.idMap.update({
      where: {
        id: assignment.id,
      },
      data: {
        answer: answer.trim(),
      },
    });

      console.log("8")

    return NextResponse.json(
      { message: "Self-assessment submitted successfully." },
      { status: 200 }
    );

  } catch (error) {
    console.error("Answer submission error:", error);

    return NextResponse.json(
      { message: "Unable to submit answer." },
      { status: 500 }
    );
  }
}
