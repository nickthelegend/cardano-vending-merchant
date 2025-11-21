import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { data: machine, error } = await supabase
      .from('machines')
      .select(`
        *,
        users!machines_owner_id_fkey (
          id,
          email,
          name,
          wallet_address
        )
      `)
      .eq('id', params.id)
      .single()

    if (error || !machine) {
      return NextResponse.json({ error: 'Machine not found' }, { status: 404 })
    }

    return NextResponse.json({ machine })
  } catch (error) {
    console.error('Machine fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch machine' }, { status: 500 })
  }
}