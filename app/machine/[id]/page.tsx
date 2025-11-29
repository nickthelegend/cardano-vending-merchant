"use client"

import { useEffect, useState, useCallback } from "react"
import { useParams, useRouter } from "next/navigation"
import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Copy, Check, Loader2, AlertCircle, Activity } from "lucide-react"
import { toast } from "sonner"
import algosdk, { getApplicationAddress } from 'algosdk'

type HeadState = 'idle' | 'initializing' | 'open' | 'closing' | 'closed' | 'fanout'

interface Machine {
  id: string
  api_key: string
  machine_contract_address: string
  created_at: string
  owner: {
    id: string
    email: string
    name: string | null
    wallet_address: string
  }
}

export default function MachinePage() {
  const params = useParams()
  const router = useRouter()
  const [machine, setMachine] = useState<Machine | null>(null)
  const [loading, setLoading] = useState(true)
  const [copiedField, setCopiedField] = useState<string | null>(null)
  const [contractBalance, setContractBalance] = useState<number | null>(null)
  const [balanceLoading, setBalanceLoading] = useState(false)
  
  // Hydra head state management
  const [headState, setHeadState] = useState<HeadState>('idle')
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchMachine = async () => {
      try {
        const response = await fetch(`/api/machines/${params.id}`)
        const data = await response.json()
        
        console.log('Machine API response:', data)
        
        if (response.ok && data.machine) {
          console.log('Machine data:', data.machine)
          setMachine(data.machine)
          // Fetch contract balance after machine data is loaded
          await fetchContractBalance(data.machine.machine_contract_address)
        } else {
          console.error('Machine not found or invalid response:', data)
          toast.error("Machine not found")
          router.push("/dashboard")
        }
      } catch (error) {
        console.error('Error fetching machine:', error)
        toast.error("Failed to load machine")
        router.push("/dashboard")
      } finally {
        setLoading(false)
      }
    }

    if (params.id) {
      fetchMachine()
    }
  }, [params.id, router])

  const fetchContractBalance = async (contractAddress: string) => {
    setBalanceLoading(true)
    try {
      // Get the application address from the contract address
      const appAddress = getApplicationAddress(parseInt(contractAddress))
      
      // Fetch balance from Algorand testnet
      const response = await fetch(`https://testnet-api.algonode.cloud/v2/accounts/${appAddress}`)
      
      if (!response.ok) {
        throw new Error('Failed to fetch balance')
      }

      const data = await response.json()
      const balanceInAlgos = data.amount / 1000000 // Convert microAlgos to Algos
      setContractBalance(balanceInAlgos)
    } catch (error) {
      console.error('Error fetching contract balance:', error)
      toast.error('Failed to fetch contract balance')
    } finally {
      setBalanceLoading(false)
    }
  }

  const closeHead = useCallback(async () => {
    // Validate wallet connection
    if (!machine?.owner?.wallet_address) {
      setError('Wallet connection required. Please connect your wallet to close the head.')
      toast.error('Wallet connection required')
      return
    }

    // Clear any previous errors
    setError(null)
    setProcessing(true)

    const HYDRA_NODE_URL = 'ws://209.38.126.165:4001'
    const TIMEOUT_MS = 10000

    let ws: WebSocket | null = null
    let timeoutId: NodeJS.Timeout | null = null

    try {
      // Create WebSocket connection
      ws = new WebSocket(HYDRA_NODE_URL)

      // Set up timeout
      timeoutId = setTimeout(() => {
        if (ws && ws.readyState !== WebSocket.CLOSED) {
          ws.close()
          setError('Operation timed out after 10 seconds')
          toast.error('Operation timed out')
          setProcessing(false)
          console.error('Close head operation timed out')
        }
      }, TIMEOUT_MS)

      // Handle WebSocket open event
      ws.onopen = () => {
        console.log('WebSocket connection established')
        if (ws) {
          // Send Close message
          const closeMessage = { tag: 'Close' }
          ws.send(JSON.stringify(closeMessage))
          console.log('Close message sent:', closeMessage)
          
          // Update head state to 'closing'
          setHeadState('closing')
          toast.success('Close head request sent successfully')
          
          // Clean up
          if (timeoutId) clearTimeout(timeoutId)
          setProcessing(false)
          ws.close()
        }
      }

      // Handle WebSocket error event
      ws.onerror = (event) => {
        console.error('WebSocket error:', event)
        setError('Failed to connect to Hydra node')
        toast.error('Connection failed')
        setProcessing(false)
        if (timeoutId) clearTimeout(timeoutId)
      }

      // Handle WebSocket close event
      ws.onclose = (event) => {
        console.log('WebSocket connection closed:', event.code, event.reason)
        if (timeoutId) clearTimeout(timeoutId)
        
        // Handle unexpected closures
        if (!event.wasClean && processing) {
          console.error('WebSocket closed unexpectedly')
          setError('Connection closed unexpectedly')
          toast.error('Connection closed unexpectedly')
          setProcessing(false)
        }
      }

    } catch (err) {
      console.error('Error during close head operation:', err)
      setError('Failed to close head. Please try again.')
      toast.error('Failed to close head')
      setProcessing(false)
      if (timeoutId) clearTimeout(timeoutId)
      if (ws) ws.close()
    }
  }, [machine?.owner?.wallet_address, processing])

  const fanoutHead = useCallback(async () => {
    // Validate wallet connection
    if (!machine?.owner?.wallet_address) {
      setError('Wallet connection required. Please connect your wallet to fanout the head.')
      toast.error('Wallet connection required')
      return
    }

    // Validate head state is 'closed'
    if (headState !== 'closed') {
      setError('Head must be closed before fanout. Please close the head first.')
      toast.error('Head must be closed first')
      return
    }

    // Clear any previous errors
    setError(null)
    setProcessing(true)

    const HYDRA_NODE_URL = 'ws://209.38.126.165:4001'
    const TIMEOUT_MS = 10000

    let ws: WebSocket | null = null
    let timeoutId: NodeJS.Timeout | null = null

    try {
      // Create WebSocket connection
      ws = new WebSocket(HYDRA_NODE_URL)

      // Set up timeout
      timeoutId = setTimeout(() => {
        if (ws && ws.readyState !== WebSocket.CLOSED) {
          ws.close()
          setError('Operation timed out after 10 seconds')
          toast.error('Operation timed out')
          setProcessing(false)
          console.error('Fanout head operation timed out')
        }
      }, TIMEOUT_MS)

      // Handle WebSocket open event
      ws.onopen = () => {
        console.log('WebSocket connection established')
        if (ws) {
          // Send Fanout message
          const fanoutMessage = { tag: 'Fanout' }
          ws.send(JSON.stringify(fanoutMessage))
          console.log('Fanout message sent:', fanoutMessage)
          
          // Update head state to 'fanout'
          setHeadState('fanout')
          toast.success('Fanout head request sent successfully')
          
          // Clean up
          if (timeoutId) clearTimeout(timeoutId)
          setProcessing(false)
          ws.close()
        }
      }

      // Handle WebSocket error event
      ws.onerror = (event) => {
        console.error('WebSocket error:', event)
        setError('Failed to connect to Hydra node')
        toast.error('Connection failed')
        setProcessing(false)
        if (timeoutId) clearTimeout(timeoutId)
      }

      // Handle WebSocket close event
      ws.onclose = (event) => {
        console.log('WebSocket connection closed:', event.code, event.reason)
        if (timeoutId) clearTimeout(timeoutId)
        
        // Handle unexpected closures
        if (!event.wasClean && processing) {
          console.error('WebSocket closed unexpectedly')
          setError('Connection closed unexpectedly')
          toast.error('Connection closed unexpectedly')
          setProcessing(false)
        }
      }

    } catch (err) {
      console.error('Error during fanout head operation:', err)
      setError('Failed to fanout head. Please try again.')
      toast.error('Failed to fanout head')
      setProcessing(false)
      if (timeoutId) clearTimeout(timeoutId)
      if (ws) ws.close()
    }
  }, [machine?.owner?.wallet_address, headState, processing])

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text)
    setCopiedField(field)
    toast.success(`${field} copied to clipboard`)

    setTimeout(() => {
      setCopiedField(null)
    }, 2000)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-600 via-teal-700 to-emerald-800">
        <Header />
        <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
          <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    )
  }

  if (!machine) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-600 via-teal-700 to-emerald-800">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <Button
              variant="outline"
              size="icon"
              className="border-gray-700 hover:bg-gray-800 bg-transparent"
              onClick={() => router.push("/dashboard")}
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">
                Machine #{machine.id.slice(-8)}
              </h1>
              <p className="text-gray-300">
                Created {new Date(machine.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="grid gap-6">
            <Card className="glass-card border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">Machine Details</CardTitle>
                <CardDescription className="text-gray-400">
                  Configuration and credentials for your vending machine
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <label className="text-gray-400 text-sm font-medium">Machine ID</label>
                  <div className="flex items-center gap-2 mt-1">
                    <code className="flex-1 bg-gray-900/50 px-3 py-2 rounded text-sm text-gray-300 font-mono">
                      {machine.id}
                    </code>
                    <Button
                      variant="outline"
                      size="icon"
                      className="border-gray-700 hover:bg-gray-800 bg-transparent"
                      onClick={() => handleCopy(machine.id, "Machine ID")}
                    >
                      {copiedField === "Machine ID" ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>

                <div>
                  <label className="text-gray-400 text-sm font-medium">API Key</label>
                  <div className="flex items-center gap-2 mt-1">
                    <code className="flex-1 bg-gray-900/50 px-3 py-2 rounded text-sm text-gray-300 font-mono">
                      {machine.api_key}
                    </code>
                    <Button
                      variant="outline"
                      size="icon"
                      className="border-gray-700 hover:bg-gray-800 bg-transparent"
                      onClick={() => handleCopy(machine.api_key, "API Key")}
                    >
                      {copiedField === "API Key" ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>

                <div>
                  <label className="text-gray-400 text-sm font-medium">Contract Address</label>
                  <div className="flex items-center gap-2 mt-1">
                    <code className="flex-1 bg-gray-900/50 px-3 py-2 rounded text-sm text-gray-300 font-mono">
                      {machine.machine_contract_address}
                    </code>
                    <Button
                      variant="outline"
                      size="icon"
                      className="border-gray-700 hover:bg-gray-800 bg-transparent"
                      onClick={() => handleCopy(machine.machine_contract_address, "Contract Address")}
                    >
                      {copiedField === "Contract Address" ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">Contract Balance</CardTitle>
                <CardDescription className="text-gray-400">
                  Amount of ADA stored in the contract
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div>
                  <label className="text-gray-400 text-sm font-medium">Balance</label>
                  <div className="mt-1">
                    {balanceLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
                        <span className="text-gray-300">Loading...</span>
                      </div>
                    ) : (
                      <p className="text-2xl font-bold text-emerald-400">
                        {contractBalance !== null ? `${contractBalance.toFixed(6)} ALGO` : 'Failed to load'}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">Owner Information</CardTitle>
                <CardDescription className="text-gray-400">
                  Details about the machine owner
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-gray-400 text-sm font-medium">Owner</label>
                  <p className="text-white mt-1">{machine.owner?.name || machine.owner?.email || 'Unknown'}</p>
                </div>

                {machine.owner?.wallet_address && (
                  <div>
                    <label className="text-gray-400 text-sm font-medium">Wallet Address</label>
                    <div className="flex items-center gap-2 mt-1">
                      <code className="flex-1 bg-gray-900/50 px-3 py-2 rounded text-sm text-gray-300 font-mono">
                        {machine.owner.wallet_address}
                      </code>
                      <Button
                        variant="outline"
                        size="icon"
                        className="border-gray-700 hover:bg-gray-800 bg-transparent"
                        onClick={() => handleCopy(machine.owner.wallet_address, "Wallet Address")}
                      >
                        {copiedField === "Wallet Address" ? (
                          <Check className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="glass-card border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">Hydra Head Management</CardTitle>
                <CardDescription className="text-gray-400">
                  Manage the lifecycle of your Hydra head. Close the head to initiate settlement, then fanout to distribute the final state back to the Cardano main chain.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Head State Display */}
                <div>
                  <label className="text-gray-400 text-sm font-medium">Head State</label>
                  <div className="flex items-center gap-2 mt-2">
                    <Activity className={`w-5 h-5 ${
                      headState === 'idle' ? 'text-gray-400' :
                      headState === 'initializing' ? 'text-blue-400' :
                      headState === 'open' ? 'text-emerald-400' :
                      headState === 'closing' ? 'text-yellow-400' :
                      headState === 'closed' ? 'text-orange-400' :
                      'text-purple-400'
                    }`} />
                    <span className={`text-lg font-semibold ${
                      headState === 'idle' ? 'text-gray-300' :
                      headState === 'initializing' ? 'text-blue-300' :
                      headState === 'open' ? 'text-emerald-300' :
                      headState === 'closing' ? 'text-yellow-300' :
                      headState === 'closed' ? 'text-orange-300' :
                      'text-purple-300'
                    }`}>
                      {headState.charAt(0).toUpperCase() + headState.slice(1)}
                    </span>
                    {processing && (
                      <Loader2 className="w-4 h-4 text-emerald-400 animate-spin ml-2" />
                    )}
                  </div>
                </div>

                {/* Error Message Display */}
                {error && (
                  <div className="flex items-start gap-2 p-3 bg-red-900/20 border border-red-700 rounded-lg">
                    <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                    <p className="text-red-300 text-sm">{error}</p>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <Button
                    onClick={closeHead}
                    disabled={processing || (headState !== 'idle' && headState !== 'open')}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {processing ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      'Close Head'
                    )}
                  </Button>
                  <Button
                    onClick={fanoutHead}
                    disabled={processing || headState !== 'closed'}
                    className="flex-1 bg-purple-600 hover:bg-purple-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {processing ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      'Fanout Head'
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}