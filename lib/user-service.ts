import { prisma } from './prisma'
import type { User } from '@supabase/supabase-js'

export async function getUserByEmail(email: string) {
  return await prisma.user.findUnique({
    where: { email }
  })
}

export async function createOrGetUser(supabaseUser: User) {
  try {
    const existingUser = await prisma.user.findUnique({
      where: { email: supabaseUser.email! }
    })

    if (existingUser) {
      return existingUser
    }

    return await prisma.user.create({
      data: {
        email: supabaseUser.email!,
        name: supabaseUser.user_metadata?.full_name || null,
        avatar_url: supabaseUser.user_metadata?.avatar_url || null,
        wallet_address: null
      }
    })
  } catch (error: any) {
    if (error.code === '42P05' || error.code === 'P2002') {
      const existingUser = await prisma.user.findUnique({
        where: { email: supabaseUser.email! }
      })
      if (existingUser) {
        return existingUser
      }
    }
    throw error
  }
}

export async function updateUserWalletAddress(email: string, walletAddress: string) {
  return await prisma.user.update({
    where: { email },
    data: { wallet_address: walletAddress }
  })
}