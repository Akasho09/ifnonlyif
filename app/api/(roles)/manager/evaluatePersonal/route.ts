import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/auth/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    // 1. Authentication
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    // 2. Manager authorization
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

    // 3. Request validation
    const body = await req.json();

    const { employeeId, rating } = body;

    if (
      !Number.isSafeInteger(employeeId) ||
      employeeId <= 0 ||
      !Number.isInteger(rating) ||
      rating < 0
    ) {
      return NextResponse.json(
        { message: "Invalid employee ID or rating" },
        { status: 400 }
      );
    }

    // 4. Find employee and verify ownership
    const employee = await prisma.employee.findFirst({
      where: {
        id: employeeId,
        repManagerId: managerId,
        // role: "NormalEmp",
      },
      select: {
        id: true,
        personal: true,
        personalRating: true,
        kpids: {
          select: {
            kpis: {
              select: {
                weightage: true,
              },
            },
          },
        },
      },
    });

    if (!employee) {
      return NextResponse.json(
        { message: "Employee not found or access denied" },
        { status: 404 }
      );
    }

    // 5. Check personal opinion submission
    if (!employee.personal?.trim()) {
      return NextResponse.json(
        { message: "Employee has not submitted a personal opinion" },
        { status: 400 }
      );
    }

    // 6. Prevent duplicate evaluation
    if (employee.personalRating !== null) {
      return NextResponse.json(
        { message: "Personal opinion has already been evaluated" },
        { status: 409 }
      );
    }

    // 7. Calculate remaining weightage
    const totalWeightage = employee.kpids.reduce(
      (sum, item) => sum + item.kpis.weightage,
      0
    );

    const remainingWeightage = 100 - totalWeightage;

    if (remainingWeightage <= 0) {
      return NextResponse.json(
        { message: "No weightage available for personal opinion" },
        { status: 400 }
      );
    }

    // 8. Validate rating
    if (rating > remainingWeightage) {
      return NextResponse.json(
        {
          message: `Rating cannot exceed ${remainingWeightage}`,
        },
        { status: 400 }
      );
    }

    // 9. Update rating only if still null
    const result = await prisma.employee.updateMany({
      where: {
        id: employeeId,
        repManagerId: managerId,
        role: "NormalEmp",
        personalRating: null,
      },
      data: {
        personalRating: rating,
      },
    });

    if (result.count === 0) {
      return NextResponse.json(
        { message: "Personal opinion was already evaluated" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { message: "Personal opinion evaluated successfully" },
      { status: 200 }
    );

  } catch (error) {
    console.error("Personal evaluation error:", error);

    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 }
    );
  }
}