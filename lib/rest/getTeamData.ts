import { auth } from "../auth/auth";
import { prisma } from "../auth/prisma";

export default async function getTeamData(){
    const session = await auth()
    // get manager id 

    // find all emp's with rep Manger = id
    const data = await prisma.employee.findMany({
        where : {
            repManagerId : Number(session?.user.id)
        },
        select:{
            id : true
        }
    })

    return data

    // 
}
