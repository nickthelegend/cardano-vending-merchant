# Quick Test Reference Card

## How to Start Testing

1. **Start the development server:**
   ```bash
   npm run dev
   ```

2. **Open the application:**
   - Navigate to http://localhost:3000
   - Log in and go to Dashboard
   - Click on a machine to open the machine detail page

3. **Open Browser DevTools:**
   - Press F12 or Ctrl+Shift+I (Windows/Linux)
   - Press Cmd+Option+I (Mac)
   - Go to Console tab to see logs

4. **Load Testing Helpers (Optional):**
   - Copy content from `testing-helpers.ts`
   - Paste into browser console
   - Run: `window.hydraTestHelpers.runQuickCheck()`

---

## Critical Test Paths

### Path 1: Happy Path - Close then Fanout
1. ✓ Verify head state is 'idle' or 'open'
2. ✓ Click "Close Head"
3. ✓ Verify success message and state changes to 'closing'
4. ✓ Manually change state to 'closed' (or wait for actual state change)
5. ✓ Click "Fanout Head"
6. ✓ Verify success message and state changes to 'fanout'

### Path 2: Error Path - No Wallet
1. ✓ Ensure no wallet connected
2. ✓ Click "Close Head"
3. ✓ Verify error: "Wallet connection required..."
4. ✓ Verify state unchanged

### Path 3: Error Path - Wrong State
1. ✓ Set head state to 'idle'
2. ✓ Verify "Fanout Head" button is disabled
3. ✓ Verify cannot click disabled button

### Path 4: Error Path - Connection Failure
1. ✓ Disconnect network or modify WebSocket URL
2. ✓ Click "Close Head"
3. ✓ Verify error: "Failed to connect to Hydra node"
4. ✓ Verify can retry

### Path 5: Error Path - Timeout
1. ✓ Click "Close Head" (with slow/no response)
2. ✓ Wait 10 seconds
3. ✓ Verify timeout error appears
4. ✓ Verify can retry

---

## Visual Checks

### State Colors
- **Idle**: Gray
- **Initial**: Slate (light gray)
- **Initializing**: Blue
- **Open**: Green/Emerald
- **Closing**: Yellow
- **Closed**: Orange
- **Fanout**: Purple

### Processing Indicator
- Spinning loader icon next to state
- Button shows "Processing..." with spinner
- Appears immediately when operation starts
- Disappears when operation completes

### Error Display
- Red background box
- Alert icon
- Clear error text
- Clears when new operation starts

### Button States
| Head State   | Close Button | Fanout Button |
|--------------|--------------|---------------|
| idle         | Enabled      | Disabled      |
| initial      | Enabled      | Disabled      |
| initializing | Disabled     | Disabled      |
| open         | Enabled      | Disabled      |
| closing      | Disabled     | Disabled      |
| closed       | Disabled     | Enabled       |
| fanout       | Disabled     | Disabled      |
| Processing   | Disabled     | Disabled      |

---

## Accessibility Quick Checks

### Keyboard Navigation
1. Press Tab to navigate to buttons
2. Press Enter or Space to activate
3. Verify focus indicator is visible
4. Verify logical tab order

### Screen Reader (Quick Test)
1. Enable screen reader (NVDA/JAWS/VoiceOver)
2. Navigate to Hydra Head Management card
3. Verify all content is announced
4. Verify button states are announced

---

## Console Commands (with Testing Helpers)

```javascript
// Run quick automated check
window.hydraTestHelpers.runQuickCheck()

// Check current state
window.hydraTestHelpers.checkHeadStateDisplay()

// Check button states
window.hydraTestHelpers.checkButtonStates()

// Check for errors
window.hydraTestHelpers.checkErrorDisplay()

// Monitor WebSocket connections
window.hydraTestHelpers.monitorWebSocket()

// Check accessibility
window.hydraTestHelpers.checkAccessibility()
```

---

## Common Issues to Watch For

- [ ] Buttons not disabling during processing
- [ ] State not updating after operations
- [ ] Error messages not clearing
- [ ] Processing indicator not appearing/disappearing
- [ ] WebSocket connections not closing properly
- [ ] Timeout not triggering after 10 seconds
- [ ] Success toasts not appearing
- [ ] Button enablement not following state rules
- [ ] Focus lost during operations
- [ ] Screen reader not announcing changes

---

## Responsive Testing Shortcuts

### Chrome DevTools Device Toolbar
1. Press Ctrl+Shift+M (Windows/Linux) or Cmd+Shift+M (Mac)
2. Select device or enter custom dimensions
3. Test common sizes:
   - Desktop: 1920x1080
   - Laptop: 1366x768
   - Tablet: 768x1024
   - Mobile: 375x667

---

## Sign-off Checklist

- [ ] All critical paths tested
- [ ] All error scenarios tested
- [ ] Visual feedback verified
- [ ] Responsive design verified
- [ ] Keyboard navigation works
- [ ] Screen reader tested
- [ ] No console errors
- [ ] Ready for production

---

## Notes Section

Use this space for quick notes during testing:

```
Issue 1: 

Issue 2: 

Issue 3: 
```
