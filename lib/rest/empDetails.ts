import { auth } from "../auth/auth";
import { prisma } from "../auth/prisma";
import { redirect } from "next/navigation";

export default async function getEmpDetails(){
    const session = await auth();
    
    if (!session?.user?.id) redirect("/login");

    // fix this string comin from client

    // fix this 
        // repHRID ISNT NEEDED NOW
    const data = await prisma.employee.findFirst({
        where : {
            id : Number(session?.user.id)
        },
        select : {
            id : true ,
            repHRid : true ,
            repManagerId : true ,
            name: true,
            email : true , 
            role : true ,
            repManager : {
                select : {
                    employee : {
                        select : {
                            name : true
                        }
                    }
                }
            },
            repHR : {
                select : {
                    employee : {
                        select : {
                            name : true
                        }
                    }
                }
            }
        }
    })

    return data
}

export async function getEmpAssements() {
  const session = await auth();

  if (!session?.user?.id) return [];

  const data = await prisma.idMap.findMany({
    where: {
      empId: Number(session.user.id),
    },
    select: {
      id: true,
      kpiId: true,
      answer: true,
      rating: true,
      kpis: {
        select: {
          id: true,
          name: true,
          weightage: true,
        },
      },
    },
  });

  return data;
}