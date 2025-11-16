import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const email = searchParams.get('email')
    
    if (!email) {
      return NextResponse.json({ error: 'Email required' }, { status: 400 })
    }

    const { data: user } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single()
    
    return NextResponse.json({ user })
  } catch (error) {
    console.error('User fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch user' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { user: userData } = await request.json()
    
    if (!userData) {
      return NextResponse.json({ error: 'User data required' }, { status: 400 })
    }

    const { data: user, error } = await supabase
      .from('users')
      .upsert({
        email: userData.email,
        name: userData.user_metadata?.full_name || null,
        avatar_url: userData.user_metadata?.avatar_url || null,
        wallet_address: userData.user_metadata?.wallet_address || null
      })
      .select()
      .single()

    if (error) throw error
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

    const { data: user, error } = await supabase
      .from('users')
      .upsert({
        email,
        wallet_address: walletAddress
      })
      .select()
      .single()

    if (error) throw error
    return NextResponse.json({ user })
  } catch (error) {
    console.error('Wallet update error:', error)
    return NextResponse.json({ error: 'Failed to update wallet address' }, { status: 500 })
  }
}