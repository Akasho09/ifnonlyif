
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

    if (session.user.role !== "Manager") {
      return NextResponse.json(
        { message: "Manager access only" },
        { status: 403 }
      );
    }

    const managerId = Number(session.user.id);

    if (!Number.isSafeInteger(managerId) || managerId <= 0) {
      return NextResponse.json(
        { message: "Invalid manager ID." },
        { status: 400 }
      );
    }

    const body = await req.json();
    const { employeeIds, assignments } = body;

    // Validate employees
    if (
      !Array.isArray(employeeIds) ||
      employeeIds.length === 0 ||
      employeeIds.some(
        (id: unknown) =>
          !Number.isSafeInteger(id) || Number(id) <= 0
      ) ||
      new Set(employeeIds).size !== employeeIds.length
    ) {
      return NextResponse.json(
        { message: "Invalid employee selection." },
        { status: 400 }
      );
    }

    // Validate KPI assignments
    if (
      !Array.isArray(assignments) ||
      assignments.length === 0 ||
      assignments.some(
        (a: any) =>
          !Number.isSafeInteger(a?.kpiId) || a.kpiId <= 0
      )
    ) {
      return NextResponse.json(
        { message: "Invalid KPI assignments." },
        { status: 400 }
      );
    }

    const kpiIds = assignments.map(
      (a: { kpiId: number }) => a.kpiId
    );

    if (new Set(kpiIds).size !== kpiIds.length) {
      return NextResponse.json(
        { message: "Duplicate KPIs are not allowed." },
        { status: 400 }
      );
    }

    // Verify that all employees belong to this manager
    const team = await prisma.employee.findMany({
      where: {
        id: { in: employeeIds },
        repManagerId: managerId,
        role: "NormalEmp",
      },
      select: { id: true },
    });

    if (team.length !== employeeIds.length) {
      return NextResponse.json(
        { message: "One or more employees are not in your team." },
        { status: 403 }
      );
    }

    // Verify that all selected KPIs exist
    const companyKpis = await prisma.kPI.findMany({
      where: {
        id: { in: kpiIds },
      },
      select: { id: true },
    });

    if (companyKpis.length !== kpiIds.length) {
      return NextResponse.json(
        { message: "Invalid KPI selection." },
        { status: 400 }
      );
    }

    // Replace previous assignments atomically
    await prisma.$transaction(async (tx) => {
      // Delete previous assignments for selected employees
      await tx.idMap.deleteMany({
        where: {
          empId: { in: employeeIds },
        },
      });

      await tx.employee.updateMany({
        where :{
          id : { in: employeeIds },
        },
        data: {
          personal : "" ,
          personalRating : null
        }
      })

      // Insert the new assignments
      await tx.idMap.createMany({
        data: employeeIds.flatMap((empId: number) =>
          kpiIds.map((kpiId: number) => ({
            empId,
            kpiId,
          }))
        ),
      });
    });

    return NextResponse.json(
      { message: "Previous assignments replaced successfully." },
      { status: 200 }
    );

  } catch (error) {
    console.error("KPI assignment error:", error);

    return NextResponse.json(
      { message: "Unable to replace KPI assignments." },
      { status: 500 }
    );
  }
}
