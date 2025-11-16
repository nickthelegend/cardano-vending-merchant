"use client"

import Link from "next/link"
import { ConnectWalletButton } from "./connect-wallet-button"
import { motion } from "framer-motion"
import { usePathname } from "next/navigation"
import { useWallet } from "@meshsdk/react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { CardanoWallet } from "@meshsdk/react"
import { BlockfrostProvider } from "@meshsdk/core"
const provider = new BlockfrostProvider('preprodFzYIfO6BdUE1PvHWIiekgYE1ixMa9XF9')

export function Header() {
  const pathname = usePathname()
  const isPayPage = pathname.startsWith("/pay")
const { connected, wallet } = useWallet()
  const [walletAddress, setWalletAddress] = useState<string | null>(null)

  const getWalletAddress = async () => {
    if (wallet && connected) {
      try {
        const addresses = await wallet.getUsedAddresses()
        if (addresses.length > 0) {
          setWalletAddress(addresses[0])
        }
      } catch (error) {
        console.error('Error getting wallet address:', error)
      }
    }
  }

  if (connected && !walletAddress) {
    getWalletAddress()
  }
  return (
    <motion.nav
      className="flex justify-between items-center p-4 border-b backdrop-blur-sm bg-background/80 sticky top-0 z-50 w-full"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      <Link href="/" className="flex items-center gap-2">
        <div className="relative w-8 h-8 overflow-hidden">
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-primary to-accent rounded-full"
            whileHover={{ scale: 1.2 }}
            transition={{ type: "spring", stiffness: 400, damping: 10 }}
          />
        </div>
        <motion.h1
          className="text-xl font-bold text-white"
          whileHover={{ scale: 1.05 }}
          transition={{ type: "spring", stiffness: 400, damping: 10 }}
        >
          HydrationMerchent
        </motion.h1>
      </Link>

      {!isPayPage && (
        <div className="hidden md:flex items-center gap-6">
          <Link
            href="/"
            className={`text-sm font-medium transition-colors hover:text-primary ${
              pathname === "/" ? "text-primary" : "text-muted-foreground"
            }`}
          >
            Home
          </Link>
          {connected && (
            <>
              <Link
                href="/dashboard"
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  pathname === "/dashboard" ? "text-primary" : "text-muted-foreground"
                }`}
              >
                Machines
              </Link>
              
            </>
          )}
          <Link
            href="/about"
            className={`text-sm font-medium transition-colors hover:text-primary ${
              pathname === "/about" ? "text-primary" : "text-muted-foreground"
            }`}
          >
            About
          </Link>
        </div>
      )}

      <div className="flex items-center" style={{ zIndex: 9999 }}>
        <CardanoWallet 
        persist={true} 
        web3Services={{
          networkId: 0,
          fetcher: provider,
          submitter: provider,
          projectId: "15055c39-31c2-41d4-9c08-17efcd51e948"
        }}
        isDark={true}
        showDownload={false}
      />
      </div>
    </motion.nav>
  )
}