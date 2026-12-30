import { auth } from "../auth/auth";
import { prisma } from "../auth/prisma";

export default async function getOpinion() {
    const session = await auth();

    if (!session?.user?.id) return null;

    const data = await prisma.employee.findUnique({
        where: {
            id: Number(session.user.id),
        },
        select: {
            personal: true,
            personalRating : true
        },
    });

    return data;
}