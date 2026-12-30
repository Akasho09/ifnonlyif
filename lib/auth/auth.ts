import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "./prisma";
import bcrypt from "bcrypt";

export const { handlers, signIn, signOut, auth } = NextAuth({
  session: {
    strategy: "jwt",
  },

  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },

      // fix types 
      async authorize(credentials) : Promise<any> {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await prisma.employee.findUnique({
          where: {
            email: String(credentials.email),
          }
        });
        if (!user) return null;

        await bcrypt.compare(String(credentials.password), user.password ?? "");

        // if (user.password !== String(credentials.password)) return null;

        /// add if error redirect to login page 

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],

  callbacks: {

    async jwt ({user, token}){
    if (user) {
      token.role = user.role;
      token.id = user.id;
    }
    return token;
    },

    async session ({session ,  token }) {
      session.user.role = token.role
      session.user.id = token.id
      return session
    }
  }
});