import "next-auth";

declare module "next-auth" {
  interface User {
    id: string;
    role: string;
  }

  interface Session {
    user: {
      id: string;
      role: string;
    } & Session["user"];
  }
}

// use specific type for role
enum Role{
    "HR" , "Manager" , "Emp"
}

// // declare module "next-auth/jwt" {
// //   interface JWT {
// //     id: string;
// //     role: string;
// //   }
// // }