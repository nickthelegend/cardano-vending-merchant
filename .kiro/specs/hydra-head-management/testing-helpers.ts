/**
 * Testing Helpers for Hydra Head Management
 * 
 * These utilities can be used in the browser console during manual testing
 * to help verify certain behaviors and states.
 */

// Type definitions
type HeadState = 'idle' | 'initializing' | 'open' | 'closing' | 'closed' | 'fanout'

/**
 * Helper to simulate different head states for testing
 * Usage in browser console:
 * - Copy this file's content
 * - Paste into console
 * - Call: simulateHeadState('closed')
 */
export function simulateHeadState(state: HeadState) {
  console.log(`[Test Helper] Simulating head state: ${state}`)
  // Note: This would need to be adapted based on how state is managed
  // For now, it's a placeholder that developers can customize
  return state
}

/**
 * Helper to check if WebSocket message format is correct
 */
export function validateCloseMessage(message: any): boolean {
  const isValid = message && typeof message === 'object' && message.tag === 'Close'
  console.log('[Test Helper] Close message validation:', isValid ? '✓ PASS' : '✗ FAIL')
  if (!isValid) {
    console.error('[Test Helper] Expected: { tag: "Close" }, Got:', message)
  }
  return isValid
}

/**
 * Helper to check if WebSocket message format is correct for Fanout
 */
export function validateFanoutMessage(message: any): boolean {
  const isValid = message && typeof message === 'object' && message.tag === 'Fanout'
  console.log('[Test Helper] Fanout message validation:', isValid ? '✓ PASS' : '✗ FAIL')
  if (!isValid) {
    console.error('[Test Helper] Expected: { tag: "Fanout" }, Got:', message)
  }
  return isValid
}

/**
 * Helper to check button states
 */
export function checkButtonStates() {
  const closeButton = document.querySelector('button:has-text("Close Head")') as HTMLButtonElement
  const fanoutButton = document.querySelector('button:has-text("Fanout Head")') as HTMLButtonElement
  
  console.log('[Test Helper] Button States:')
  console.log('  Close Head button:', closeButton?.disabled ? 'DISABLED' : 'ENABLED')
  console.log('  Fanout Head button:', fanoutButton?.disabled ? 'DISABLED' : 'ENABLED')
  
  return {
    closeDisabled: closeButton?.disabled ?? null,
    fanoutDisabled: fanoutButton?.disabled ?? null
  }
}

/**
 * Helper to check if processing indicator is visible
 */
export function checkProcessingIndicator(): boolean {
  // Look for Loader2 icon with animate-spin class
  const spinner = document.querySelector('.animate-spin')
  const isVisible = spinner !== null
  console.log('[Test Helper] Processing indicator:', isVisible ? 'VISIBLE ✓' : 'NOT VISIBLE')
  return isVisible
}

/**
 * Helper to check if error message is displayed
 */
export function checkErrorDisplay(): { hasError: boolean; message: string | null } {
  // Look for error message container
  const errorContainer = document.querySelector('.bg-red-900\\/20')
  const errorText = errorContainer?.querySelector('p')?.textContent || null
  
  console.log('[Test Helper] Error display:', errorContainer ? 'VISIBLE ✓' : 'NOT VISIBLE')
  if (errorText) {
    console.log('[Test Helper] Error message:', errorText)
  }
  
  return {
    hasError: errorContainer !== null,
    message: errorText
  }
}

/**
 * Helper to check current head state display
 */
export function checkHeadStateDisplay(): string | null {
  // Look for the head state text
  const stateElements = document.querySelectorAll('span')
  let currentState: string | null = null
  
  stateElements.forEach(el => {
    const text = el.textContent?.toLowerCase()
    if (text && ['idle', 'initializing', 'open', 'closing', 'closed', 'fanout'].includes(text)) {
      currentState = text
    }
  })
  
  console.log('[Test Helper] Current head state:', currentState || 'NOT FOUND')
  return currentState
}

/**
 * Helper to verify color coding for states
 */
export function verifyStateColors() {
  const expectedColors = {
    'idle': 'gray',
    'initializing': 'blue',
    'open': 'emerald',
    'closing': 'yellow',
    'closed': 'orange',
    'fanout': 'purple'
  }
  
  console.log('[Test Helper] Expected state colors:')
  Object.entries(expectedColors).forEach(([state, color]) => {
    console.log(`  ${state}: ${color}`)
  })
  
  return expectedColors
}

/**
 * Helper to check accessibility attributes
 */
export function checkAccessibility() {
  const closeButton = document.querySelector('button:has-text("Close Head")') as HTMLButtonElement
  const fanoutButton = document.querySelector('button:has-text("Fanout Head")') as HTMLButtonElement
  
  console.log('[Test Helper] Accessibility Check:')
  
  // Check for aria attributes
  console.log('  Close button aria-disabled:', closeButton?.getAttribute('aria-disabled'))
  console.log('  Fanout button aria-disabled:', fanoutButton?.getAttribute('aria-disabled'))
  
  // Check for proper button roles
  console.log('  Close button role:', closeButton?.getAttribute('role') || 'button (implicit)')
  console.log('  Fanout button role:', fanoutButton?.getAttribute('role') || 'button (implicit)')
  
  return {
    closeButton: {
      disabled: closeButton?.disabled,
      ariaDisabled: closeButton?.getAttribute('aria-disabled')
    },
    fanoutButton: {
      disabled: fanoutButton?.disabled,
      ariaDisabled: fanoutButton?.getAttribute('aria-disabled')
    }
  }
}

/**
 * Helper to monitor WebSocket connections
 */
export function monitorWebSocket() {
  console.log('[Test Helper] WebSocket Monitor Active')
  console.log('  Watching for WebSocket connections to: ws://209.38.126.165:4001')
  
  // Override WebSocket constructor to log connections
  const OriginalWebSocket = window.WebSocket
  let connectionCount = 0
  
  window.WebSocket = function(url: string | URL, protocols?: string | string[]) {
    connectionCount++
    console.log(`[Test Helper] WebSocket Connection #${connectionCount}:`, url)
    
    const ws = new OriginalWebSocket(url, protocols as any)
    
    // Log all events
    ws.addEventListener('open', () => {
      console.log(`[Test Helper] WebSocket #${connectionCount} OPENED`)
    })
    
    ws.addEventListener('message', (event) => {
      console.log(`[Test Helper] WebSocket #${connectionCount} MESSAGE:`, event.data)
    })
    
    ws.addEventListener('error', (event) => {
      console.error(`[Test Helper] WebSocket #${connectionCount} ERROR:`, event)
    })
    
    ws.addEventListener('close', (event) => {
      console.log(`[Test Helper] WebSocket #${connectionCount} CLOSED:`, {
        code: event.code,
        reason: event.reason,
        wasClean: event.wasClean
      })
    })
    
    // Intercept send to log messages
    const originalSend = ws.send.bind(ws)
    ws.send = function(data: string | ArrayBufferLike | Blob | ArrayBufferView) {
      console.log(`[Test Helper] WebSocket #${connectionCount} SENDING:`, data)
      try {
        const parsed = JSON.parse(data as string)
        if (parsed.tag === 'Close') {
          validateCloseMessage(parsed)
        } else if (parsed.tag === 'Fanout') {
          validateFanoutMessage(parsed)
        }
      } catch (e) {
        // Not JSON, that's okay
      }
      return originalSend(data)
    }
    
    return ws
  } as any
  
  console.log('[Test Helper] WebSocket monitoring enabled. All connections will be logged.')
}

/**
 * Helper to run a quick automated check
 */
export function runQuickCheck() {
  console.log('='.repeat(60))
  console.log('[Test Helper] Running Quick Check...')
  console.log('='.repeat(60))
  
  checkHeadStateDisplay()
  checkButtonStates()
  checkProcessingIndicator()
  checkErrorDisplay()
  checkAccessibility()
  
  console.log('='.repeat(60))
  console.log('[Test Helper] Quick Check Complete')
  console.log('='.repeat(60))
}

// Export all helpers
export const testHelpers = {
  simulateHeadState,
  validateCloseMessage,
  validateFanoutMessage,
  checkButtonStates,
  checkProcessingIndicator,
  checkErrorDisplay,
  checkHeadStateDisplay,
  verifyStateColors,
  checkAccessibility,
  monitorWebSocket,
  runQuickCheck
}

// Make available globally in browser console
if (typeof window !== 'undefined') {
  (window as any).hydraTestHelpers = testHelpers
  console.log('[Test Helper] Helpers loaded! Access via: window.hydraTestHelpers')
  console.log('[Test Helper] Available functions:', Object.keys(testHelpers))
}
