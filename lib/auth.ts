import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import { connectToDatabase } from '@/lib/mongodb'
import User from '@/models/User'
import type { UserRole } from '@/types'

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Parol', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email va parol kiritilishi shart')
        }

        await connectToDatabase()

        const user = await User.findOne({
          email: credentials.email,
          isActive: true,
        }).select('+password')

        if (!user) {
          throw new Error('Email yoki parol noto\'g\'ri')
        }

        const isPasswordValid = await user.comparePassword(credentials.password as string)
        if (!isPasswordValid) {
          throw new Error('Email yoki parol noto\'g\'ri')
        }

        return {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          role: user.role,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = (user as { role: UserRole }).role
      }
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string
        session.user.role = token.role as UserRole
      }
      return session
    },
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  secret: process.env.NEXTAUTH_SECRET,
})
