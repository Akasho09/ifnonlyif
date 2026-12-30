import { prisma } from "@/lib/auth/prisma";
import { auth } from "@/lib/auth/auth";
import { NextRequest, NextResponse } from "next/server";

export async function PUT(req: NextRequest) {
  try {
    // 1. Authenticate
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    // 2. Check Manager role
    if (session.user.role !== "Manager") {
      return NextResponse.json(
        { message: "Manager access only" },
        { status: 403 }
      );
    }

    const managerId = Number(session.user.id);

    if (!Number.isSafeInteger(managerId) || managerId <= 0) {
      return NextResponse.json(
        { message: "Invalid manager ID" },
        { status: 400 }
      );
    }

    // 3. Validate request body
    const data = await req.json();

    const id = Number(data.id);
    const rating = data.rating;

    if (
      !Number.isSafeInteger(id) ||
      id <= 0 ||
      !Number.isInteger(rating) ||
      rating < 0
    ) {
      return NextResponse.json(
        { message: "Invalid assignment ID or rating" },
        { status: 400 }
      );
    }

    // 4. Find assignment and verify manager ownership
    const assignment = await prisma.idMap.findFirst({
      where: {
        id,
        emp: {
          repManagerId: managerId,
          role: "NormalEmp",
        },
      },
      select: {
        id: true,
        answer: true,
        rating: true,
        kpis: {
          select: {
            weightage: true,
          },
        },
      },
    });

    if (!assignment) {
      return NextResponse.json(
        { message: "Assignment not found or access denied" },
        { status: 404 }
      );
    }

    // 5. Ensure employee submitted an answer
    if (!assignment.answer?.trim()) {
      return NextResponse.json(
        { message: "Employee has not submitted an answer" },
        { status: 400 }
      );
    }

    // 6. Prevent changing an existing rating
    if (assignment.rating !== null) {
      return NextResponse.json(
        { message: "This KPI has already been rated" },
        { status: 409 }
      );
    }

    // 7. Validate rating against KPI weightage
    if (rating > assignment.kpis.weightage) {
      return NextResponse.json(
        { message: `Rating cannot exceed ${assignment.kpis.weightage}` },
        { status: 400 }
      );
    }

    // 8. Save rating
    // It ensures that the rating is still null at the moment of updating. This helps prevent two simultaneous requests from overwriting each other's ratings.
    const result = await prisma.idMap.updateMany({
      where: {
        id,
        rating: null,
        emp: {
          repManagerId: managerId,
          role: "NormalEmp",
        },
      },
      data: {
        rating,
      },
    });

    if (result.count === 0) {
      return NextResponse.json(
        { message: "Rating was already submitted" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { message: "Rating submitted successfully" },
      { status: 200 }
    );

  } catch (error) {
    console.error("Rating error:", error);

    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 }
    );
  }
}