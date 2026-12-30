
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/auth/prisma";
import bcrypt from "bcrypt";

// enum Role {
//   "Manager" , "NormalEmp" , "HR"
// }

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // fix types 
      // fix role type and typeof all should be string
      // bcrypt password
    const { name, email, password , role } = body;

    // Validate input => done
    const emailRegex = /^[^\s@#]+@[^\s@#]+\.[^\s@#]+$/;
    const passwordRegex = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[^A-Za-z0-9\s])\S{8,64}$/;
    // const nameReg = /^[a-zA-Z][a-zA-Z0-9_]{2,15}$/;

     if(!emailRegex.test(email) || !passwordRegex.test(password)) {
      return NextResponse.json(
        { message: "Invalid Credentails."},
        { status: 400 }
      );
    }

    const existingUser = await prisma.employee.findUnique({
      where: {
        email: email.trim().toLowerCase(),
      },
    });

    if (existingUser) {
      return NextResponse.json(
        { message: "Email already registered"},
        { status: 400 }
      );
    }

    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(password, salt);

    await prisma.$transaction(async(tx)=>{
    const newUser = await tx.employee.create({
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password: hash,
        role : role
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    if(role=="HR"){
      await tx.hR.create({
      data: {
        id : newUser.id
      },
    });
    }else if(role=="Manager"){
      await tx.manager.create({
      data: {
        id : newUser.id
      },
    }); 
    }
    })

    return NextResponse.json(
      {
        message: "Registration successful",
        status : 200
      },
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
