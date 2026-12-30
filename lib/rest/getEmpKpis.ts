import { prisma } from "../auth/prisma";

export default async function getEmpKpis(id : number){

    // should return kpi name , answer , rating , weightage 

    const data = await prisma.idMap.findMany({
        where : {
            empId : Number(id)
        },
        select: {
            id : true ,
            answer : true ,
            rating : true ,
            kpis : {
                select: {
                    name: true , 
                    weightage : true
                }
        },
        }
    })

    return data
}
