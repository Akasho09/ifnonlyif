import { prisma } from "@/lib/auth/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req : NextRequest){
    const data = await req.json();

    try{
    await prisma.idMap.create({
        data : {
            id : data.id ,
            empId : data.empId , 
            kpiId : data.kpiId , 
        }
    })
    }catch(e){
        return NextResponse.json({
            message : "Eroor assigning Kpi" , 
            status : 400
        })
    }

    return NextResponse.json({
            message : "assigned Kpi" , 
            status : 200
    }) 
}