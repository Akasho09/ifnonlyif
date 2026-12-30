import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/auth/prisma";
import { redirect } from "next/navigation";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req : NextRequest) {
    const data = await req.json();
    const session = await auth()

    if(data.weight < 0 || data.weight > 100){
        return NextResponse.json(
            { message: "Weightage should be between 0 and 100" },
            { status: 400 }
        );
    }

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const hr = await prisma.hR.findFirst({
        where : {
            id : Number(session.user.id)
        }
    })

    if(!hr) return NextResponse.json(
        { message: "Not a HR doin this." },
        { status: 401 }
    ); 

    const existingKPI = await prisma.kPI.findFirst({
        where : {
            name : data.name
        }
    })

    if(existingKPI) return NextResponse.json(
        { message: "KPI with this name already exists." },
        { status: 400 }
    );
    
    try {
        await prisma.kPI.create({
            data: {
                name : data.name ,
                weightage : data.weight ,
                HRid : Number(session.user.id)
            }
        })
    }catch(e){
        return NextResponse.json({
            message : "Failed" ,
            status : 400
        })
    }

    return NextResponse.json({
        messaage : 'Added kPI' , 
        status : 200
    })
}