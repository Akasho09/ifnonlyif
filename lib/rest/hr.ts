import { prisma } from "@/lib/auth/prisma";

export default async function getAllHrs(){
    // const data = await prisma.hR.findMany();

    const data = await prisma.employee.findMany({
        where: {
            role : 'HR'
        },
        select : {
            name : true,
            id : true
        }
    })
    // find emp by these Id's and return their names

    return data
}