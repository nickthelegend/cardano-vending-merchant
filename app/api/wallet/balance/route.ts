import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl
    const address = searchParams.get('address')
    
    if (!address) {
      return NextResponse.json({ error: 'Address required' }, { status: 400 })
    }

    const response = await fetch(`https://cardano-preprod.blockfrost.io/api/v0/addresses/${address}`, {
      headers: {
        'project_id': 'preprodFzYIfO6BdUE1PvHWIiekgYE1ixMa9XF9'
      }
    })
    
    if (!response.ok) {
      return NextResponse.json({ error: 'Failed to fetch balance' }, { status: 500 })
    }

    const data = await response.json()
    const balanceInAda = parseInt(data.amount[0]?.quantity || '0') / 1000000 // Convert lovelace to ADA
    
    return NextResponse.json({ 
      address: data.address,
      balance: balanceInAda,
      lovelace: data.amount[0]?.quantity || '0'
    })
  } catch (error) {
    console.error('Balance fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch balance' }, { status: 500 })
  }
}