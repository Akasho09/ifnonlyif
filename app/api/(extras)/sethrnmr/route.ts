import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/auth/prisma";
import { NextRequest , NextResponse} from "next/server";
export async function PUT (req : NextRequest){

    return NextResponse.json(
            { message: "Disabled This Function For Now." },
            { status: 401 }
    );

    const data = await req.json();
    const session = await auth();
    if(!session?.user?.id){
        return NextResponse.json(
            { message: "Unauthorized" },
            { status: 401 }
        );
    }



    const currUser = await prisma.employee.findFirst({
                where : {
                    id : Number(session?.user.id)
                },
                select : {
                    repHRid : true , 
                    repManagerId : true
                }
    })
    if(currUser?.repHRid==data.hr && currUser?.repManagerId==data.mr){
        return NextResponse.json(
                    { message: "sameHRandMR , No updation done."},
                    { status: 400 }
        );  
    }
    try{
        if(data.hr){
            const user = await prisma.employee.findFirst({
                where : {
                    id : Number(data.hr) ,
                    role: "HR"
                }
            })
            if(!user) {
                return NextResponse.json(
                    { message: "Invalid HR Provided"},
                    { status: 400 }
                    );
            }

            else {
                await prisma.employee.update({
                    where : {
                        id : Number(session?.user.id)
                    },
                    data: {
                        repHRid : Number(data.hr), 
                    }
                })
            }
        }
        if(data.mr){
            const user = await prisma.employee.findFirst({
                where : {
                    id : Number(data.mr) ,
                    role: "Manager"
                }
            })
            if(!user) {
                return NextResponse.json(
                    { message: "Invalid Manager Provided"},
                    { status: 400 }
                    );
            }
            else {
            await prisma.employee.update({
                    where : {
                        id : Number(session?.user.id)
                    },
                    data: {
                        repManagerId : Number(data.mr)
                    }
                })
            }
        }
    }catch(e){
      return NextResponse.json(
        { message: "Update Failed" , e},
        { status: 400 }
      );
    }
    return  NextResponse.json(
        { message: "Update Done" ,},
        { status: 200 }
      );
}