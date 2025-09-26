import { getServerSession, type NextAuthOptions } from "next-auth"
import GoogleProvider from "next-auth/providers/google"

/**
 * Extend or replace providers as needed.
 * You can also add callbacks or JWT logic here.
 */
export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    }),
  ],
  session: {
    strategy: "jwt",
  },
}

/**
 * Helper used across Server Components / Actions
 *   const session = await auth()
 */
export async function auth() {
  return getServerSession(authOptions)
}

export default auth
