/* eslint-disable @typescript-eslint/no-explicit-any */
import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { db } from '@/lib/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email', placeholder: 'user@example.com' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        
        try {
          // Look up user in PostgreSQL via Drizzle
          let user = await db.query.users.findFirst({
            where: eq(users.email, credentials.email)
          });
          
          if (!user) {
            // Auto-register user for frictionless trial
            const [newUser] = await db.insert(users).values({
              email: credentials.email,
              password: credentials.password, // Plain text password check for MVP testing
              name: credentials.email.split('@')[0]
            }).returning();
            user = newUser;
          } else if (user.password !== credentials.password) {
            return null; // Invalid credentials
          }

          return {
            id: user.id,
            email: user.email,
            name: user.name
          };
        } catch (e) {
          console.error('NextAuth database lookup error, auth failed:', e);
          return null;
        }
      }
    })
  ],
  session: {
    strategy: 'jwt'
  },
  pages: {
    signIn: '/'
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }: any) {
      if (session.user) {
        session.user.id = token.id;
      }
      return session;
    }
  }
});

export { handler as GET, handler as POST };
export const dynamic = 'force-dynamic';
