import { prisma } from "@/lib/auth/prisma"
import { NextRequest, NextResponse } from "next/server"

interface Props {
    id : number ,
    rating :  number
}
export async function PUT(req : NextRequest){
    const data = await req.json()
    try {
        await prisma.idMap.update({
            where : {
                id : Number(data.id) 
            } , 
            data : {
                rating : data.rating
            }
        })
    } catch(e){
        return NextResponse.json({
        message : "Koi error aagya" ,
        status : 400
        })

    }
    return NextResponse.json({
        message : "Done" ,
        status : 200
    })
}