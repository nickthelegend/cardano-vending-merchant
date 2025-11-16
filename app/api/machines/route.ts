import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { randomBytes } from 'crypto'

function generateApiKey(): string {
  return 'vm_' + randomBytes(32).toString('hex')
}

export async function POST(request: NextRequest) {
  try {
    const { walletAddress, price } = await request.json()
    
    if (!walletAddress) {
      return NextResponse.json({ error: 'Wallet address required' }, { status: 400 })
    }

    // Find or create user
    const { data: user } = await supabase
      .from('users')
      .upsert({
        email: walletAddress,
        wallet_address: walletAddress
      })
      .select()
      .single()

    const apiKey = generateApiKey()

    const { data: machine, error } = await supabase
      .from('machines')
      .insert({
        api_key: apiKey,
        owner_id: user.id,
        machine_contract_address: walletAddress,
        price: price || 0.0
      })
      .select()
      .single()

    if (error) throw error
    return NextResponse.json({ machine })
  } catch (error) {
    console.error('Machine creation error:', error)
    return NextResponse.json({ error: 'Failed to create machine' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const ownerId = searchParams.get('ownerId')
    
    if (!ownerId) {
      return NextResponse.json({ error: 'Owner ID required' }, { status: 400 })
    }

    const { data: machines } = await supabase
      .from('machines')
      .select('*')
      .eq('owner_id', ownerId)
      .order('created_at', { ascending: false })

    return NextResponse.json({ machines: machines || [], count: machines?.length || 0 })
  } catch (error) {
    console.error('Fetch machines error:', error)
    return NextResponse.json({ error: 'Failed to fetch machines' }, { status: 500 })
  }
}