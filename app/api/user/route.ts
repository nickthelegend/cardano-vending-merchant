import { NextRequest, NextResponse } from 'next/server'
import { createOrGetUser, getUserByEmail, updateUserWalletAddress } from '@/lib/user-service'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const email = searchParams.get('email')
    
    if (!email) {
      return NextResponse.json({ error: 'Email required' }, { status: 400 })
    }

    const user = await getUserByEmail(email)
    if (!user) {
      return NextResponse.json({ user: null })
    }
    
    return NextResponse.json({ user })
  } catch (error) {
    console.error('User fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch user' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { user: supabaseUser } = await request.json()
    
    if (!supabaseUser) {
      return NextResponse.json({ error: 'User data required' }, { status: 400 })
    }

    const user = await createOrGetUser(supabaseUser)
    return NextResponse.json({ user })
  } catch (error) {
    console.error('User creation error:', error)
    return NextResponse.json({ error: 'Failed to create user' }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { email, walletAddress } = await request.json()
    
    if (!email || !walletAddress) {
      return NextResponse.json({ error: 'Email and wallet address required' }, { status: 400 })
    }

    const user = await updateUserWalletAddress(email, walletAddress)
    return NextResponse.json({ user })
  } catch (error) {
    console.error('Wallet update error:', error)
    return NextResponse.json({ error: 'Failed to update wallet address' }, { status: 500 })
  }
}