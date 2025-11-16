import { prisma } from './prisma'
import { randomBytes } from 'crypto'

export function generateApiKey(): string {
  return 'vm_' + randomBytes(32).toString('hex')
}

export async function createMachine(ownerId: string, price: number = 0.0) {
  const apiKey = generateApiKey()
  
  const user = await prisma.user.findUnique({
    where: { id: ownerId },
    select: { wallet_address: true }
  })

  if (!user || !user.wallet_address) {
    throw new Error('User not found or wallet not connected')
  }

  return await prisma.machine.create({
    data: {
      api_key: apiKey,
      owner_id: ownerId,
      machine_contract_address: user.wallet_address,
      price: price
    }
  })
}

export async function getUserMachines(ownerId: string) {
  return await prisma.machine.findMany({
    where: { owner_id: ownerId },
    orderBy: { created_at: 'desc' }
  })
}