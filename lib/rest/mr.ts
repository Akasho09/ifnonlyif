import { prisma } from "@/lib/auth/prisma";

export default async function getAllMrs(){

    const data = await prisma.employee.findMany({
        where: {
            role : "Manager"
        },
        select:{
            name : true,
            id : true
        }
    })
    // find emp by these Id's and return their names
    
    return data
}