# Bug Fixes Applied

## Issue 1: Contract Balance Fetching Failed

**Problem:** The contract balance was showing "Failed to load" because the code was trying to fetch from Algorand's API instead of Cardano's API.

**Root Cause:** 
- Code was using `getApplicationAddress` from `algosdk` (Algorand SDK)
- Fetching from `https://testnet-api.algonode.cloud` (Algorand testnet)
- This is a Cardano-based system (Hydra is Cardano layer-2)

**Fix Applied:**
1. Removed Algorand SDK import (`algosdk`, `getApplicationAddress`)
2. Added MeshSDK BlockfrostProvider import
3. Updated `fetchContractBalance` to use BlockfrostProvider from MeshSDK
4. Uses `provider.fetchAccountInfo()` to get account balance
5. Updated balance conversion from microAlgos to lovelace (1 ADA = 1,000,000 lovelace)
6. Changed display text from "ALGO" to "ADA"
7. Changed description from "Amount of ALGOs" to "Amount of ADA"
8. Added BLOCKFROST_API_KEY to environment variables (defaults to preprod key)

**Status:** ✅ Fixed

---

## Issue 2: Head State Not Fetched from Hydra Node

**Problem:** The head state was hardcoded to 'idle' and never updated to reflect the actual state from the Hydra node.

**Root Cause:**
- Head state was initialized to 'idle' but never fetched from the Hydra API
- No polling mechanism to keep state updated

**Fix Applied:**
1. Created `fetchHeadState()` function that:
   - Fetches from `http://209.38.126.165:4001/head`
   - Parses the response JSON
   - Maps the `tag` field to our HeadState type
   - Handles unknown states gracefully

2. Updated machine loading useEffect to:
   - Call `fetchHeadState()` after machine data loads
   - Fetch initial head state on page load

3. Added polling mechanism:
   - New useEffect that polls head state every 5 seconds
   - Keeps the UI updated with real-time state changes
   - Cleans up interval on component unmount

4. Updated close and fanout operations:
   - Removed manual state updates (`setHeadState('closing')`, `setHeadState('fanout')`)
   - Added automatic state refresh 1 second after operation completes
   - Allows the Hydra node to determine the actual state

**Status:** ✅ Fixed

---

## Testing Recommendations

### Contract Balance
1. Navigate to a machine detail page
2. Verify the balance loads (or shows "Failed to load" if address is invalid)
3. Check browser console for any Cardano API errors
4. Verify display shows "ADA" not "ALGO"

### Head State
1. Navigate to a machine detail page
2. Verify head state loads from Hydra node (check console for API call)
3. Verify state updates automatically every 5 seconds
4. Perform a close or fanout operation
5. Verify state updates after operation completes
6. Check that state reflects actual Hydra node state (Open, Closed, etc.)

### Console Logs to Watch For
- "Hydra head state response:" - Shows the fetched state
- "WebSocket connection established" - Shows operations are working
- "Close message sent:" / "Fanout message sent:" - Shows messages sent

---

## API Endpoints Used

### Cardano Balance (MeshSDK BlockfrostProvider)
- **Provider:** `BlockfrostProvider` from `@meshsdk/core`
- **Method:** `provider.fetchAccountInfo(address)`
- **API Key:** `NEXT_PUBLIC_BLOCKFROST_API_KEY` (defaults to preprod key)
- **Response:** Account info including balance in lovelace

### Hydra Head State
- **Endpoint:** `http://209.38.126.165:4001/head`
- **Method:** GET
- **Response:** `{ tag: "Open" | "Closed" | "Idle" | ... }`

---

## Notes

1. **Blockfrost API:** Now using MeshSDK's BlockfrostProvider with proper API key:
   - API key stored in `NEXT_PUBLIC_BLOCKFROST_API_KEY` environment variable
   - Currently using preprod network key: `preprodFzYIfO6BdUE1PvHWIiekgYE1ixMa9XF9`
   - For production, update the key to use mainnet
   - The provider automatically handles the correct network based on the API key prefix

2. **Head State Polling:** The 5-second polling interval can be adjusted based on needs:
   - Shorter interval = more real-time but more API calls
   - Longer interval = fewer API calls but less responsive

3. **CORS Considerations:** The Hydra node API at `http://209.38.126.165:4001` must have CORS enabled for browser requests to work. If you encounter CORS errors, you may need to:
   - Proxy the requests through your Next.js API routes
   - Configure the Hydra node to allow CORS

4. **Error Handling:** Both functions handle errors gracefully:
   - Balance fetch shows "Failed to load" on error
   - Head state fetch silently fails and keeps current state


## Issue 3: Head State Showing "Idle" Instead of "Initial"

**Problem:** The Hydra API was returning `"tag": "Initial"` but the UI was showing "Idle" because the state wasn't being mapped correctly.

**Root Cause:**
- HeadState type didn't include "initial" as a valid state
- fetchHeadState function wasn't checking for "initial" tag
- Unknown states were defaulting to "idle"

**Fix Applied:**
1. Updated HeadState type to include 'initial': `type HeadState = 'idle' | 'initial' | 'initializing' | 'open' | 'closing' | 'closed' | 'fanout'`
2. Added "initial" state handling in fetchHeadState function
3. Added color coding for "initial" state (slate/light gray)
4. Updated Close button logic to enable for "initial" state (in addition to "idle" and "open")
5. Updated documentation to reflect the new state

**State Mapping:**
- API returns: `{ "tag": "Initial" }`
- Code maps to: `headState = 'initial'`
- UI displays: "Initial" with slate color

**Status:** ✅ Fixed


## Issue 4: Wallet Connection Validation Not Working

**Problem:** The "Wallet connection required" error was showing even when a wallet was connected in the browser.

**Root Cause:**
- Code was checking `machine?.owner?.wallet_address` from the database
- This checks if the machine owner has a wallet address stored in the database
- It doesn't check if a wallet is actually connected in the browser via wallet extension
- User's wallet can be connected in browser but not stored in database

**Fix Applied:**
1. Added `import { useWallet } from "@meshsdk/react"`
2. Added `const { connected, wallet } = useWallet()` to component
3. Updated closeHead validation from `if (!machine?.owner?.wallet_address)` to `if (!connected || !wallet)`
4. Updated fanoutHead validation from `if (!machine?.owner?.wallet_address)` to `if (!connected || !wallet)`
5. Updated useCallback dependencies to use `connected, wallet` instead of `machine?.owner?.wallet_address`

**How It Works Now:**
- Checks if wallet is actually connected in the browser using MeshSDK's useWallet hook
- `connected` is true when wallet extension is connected
- `wallet` object is available when wallet is connected
- Both must be present to allow operations

**Status:** ✅ Fixed
