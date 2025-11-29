# Hydra Head Management - Manual Testing Guide

## Overview
This guide provides step-by-step instructions for manually testing the Hydra Head Management feature. Complete each test scenario and check off items as you verify them.

## Prerequisites
- [ ] Development server is running (`npm run dev`)
- [ ] You have access to a test machine in the dashboard
- [ ] You have a wallet connected (or can test without one)
- [ ] Browser developer console is open for debugging

## Test Scenarios

### 1. Close Head Workflow (End-to-End)

#### Test 1.1: Successful Close Head Operation
**Requirements: 1.1, 1.2, 4.1, 4.2**

Steps:
1. [ ] Navigate to a machine detail page
2. [ ] Verify the Hydra Head Management card is visible
3. [ ] Verify initial head state is displayed (should be 'idle' or 'open')
4. [ ] Ensure wallet is connected
5. [ ] Click the "Close Head" button
6. [ ] Verify processing indicator appears
7. [ ] Verify buttons are disabled during processing
8. [ ] Wait for operation to complete
9. [ ] Verify success toast notification appears
10. [ ] Verify head state updates to 'closing'
11. [ ] Verify processing indicator disappears
12. [ ] Verify buttons are re-enabled appropriately

Expected Results:
- Processing indicator shows during operation
- Success message displays
- Head state changes from 'idle'/'open' to 'closing'
- Console shows WebSocket connection and message logs

#### Test 1.2: Close Head Without Wallet
**Requirements: 1.5, 3.4, 4.3**

Steps:
1. [ ] Navigate to a machine detail page
2. [ ] Ensure no wallet is connected (or simulate no wallet)
3. [ ] Click the "Close Head" button
4. [ ] Verify error message appears: "Wallet connection required..."
5. [ ] Verify error toast notification appears
6. [ ] Verify head state remains unchanged
7. [ ] Verify no WebSocket connection is made (check console)

Expected Results:
- Error message displayed in UI
- Error toast appears
- Head state unchanged
- No WebSocket activity in console

#### Test 1.3: Close Head from Invalid State
**Requirements: 4.5**

Steps:
1. [ ] Set head state to 'closed' (you may need to complete a close operation first)
2. [ ] Verify "Close Head" button is disabled
3. [ ] Attempt to click the button (should not be clickable)
4. [ ] Verify no operation is triggered

Expected Results:
- Button is visually disabled
- Button is not clickable
- No WebSocket activity

---

### 2. Fanout Head Workflow (End-to-End)

#### Test 2.1: Successful Fanout Operation
**Requirements: 2.1, 2.2, 4.1, 4.2**

Prerequisites:
- Head state must be 'closed' (complete Test 1.1 first)

Steps:
1. [ ] Verify head state is 'closed'
2. [ ] Verify "Fanout Head" button is enabled
3. [ ] Click the "Fanout Head" button
4. [ ] Verify processing indicator appears
5. [ ] Verify buttons are disabled during processing
6. [ ] Wait for operation to complete
7. [ ] Verify success toast notification appears
8. [ ] Verify head state updates to 'fanout'
9. [ ] Verify processing indicator disappears

Expected Results:
- Processing indicator shows during operation
- Success message displays
- Head state changes from 'closed' to 'fanout'
- Console shows WebSocket connection and Fanout message logs

#### Test 2.2: Fanout Without Wallet
**Requirements: 1.5, 3.4, 4.3**

Steps:
1. [ ] Set head state to 'closed'
2. [ ] Ensure no wallet is connected
3. [ ] Click the "Fanout Head" button
4. [ ] Verify error message appears: "Wallet connection required..."
5. [ ] Verify error toast notification appears
6. [ ] Verify head state remains 'closed'
7. [ ] Verify no WebSocket connection is made

Expected Results:
- Error message displayed
- Error toast appears
- Head state unchanged
- No WebSocket activity

#### Test 2.3: Fanout from Invalid State
**Requirements: 2.3, 3.4, 4.3**

Steps:
1. [ ] Ensure head state is NOT 'closed' (e.g., 'idle', 'open')
2. [ ] Verify "Fanout Head" button is disabled
3. [ ] Attempt to click the button (should not be clickable)

Expected Results:
- Button is visually disabled
- Button is not clickable
- No operation triggered

---

### 3. Error Scenarios

#### Test 3.1: WebSocket Connection Failure
**Requirements: 1.3, 2.4, 5.1, 5.3, 5.4**

Note: This test requires simulating a connection failure. You may need to:
- Temporarily modify the WebSocket URL to an invalid address
- Use browser DevTools to block WebSocket connections
- Disconnect from network temporarily

Steps:
1. [ ] Set up connection failure scenario
2. [ ] Click "Close Head" button
3. [ ] Verify error message appears: "Failed to connect to Hydra node"
4. [ ] Verify error toast notification appears
5. [ ] Verify head state remains unchanged
6. [ ] Verify processing state is reset (buttons become enabled again)
7. [ ] Check console for error logs
8. [ ] Verify you can retry the operation

Expected Results:
- Error message displayed
- Error toast appears
- Head state preserved
- Processing state reset
- Error logged to console
- Retry is possible

#### Test 3.2: Operation Timeout
**Requirements: 1.4, 2.5, 5.2, 5.4**

Note: This test requires the WebSocket connection to not respond within 10 seconds.

Steps:
1. [ ] Click "Close Head" or "Fanout Head" button
2. [ ] Wait for 10 seconds
3. [ ] Verify timeout error message appears: "Operation timed out after 10 seconds"
4. [ ] Verify error toast notification appears
5. [ ] Verify WebSocket connection is closed (check console)
6. [ ] Verify processing state is reset
7. [ ] Verify you can retry the operation

Expected Results:
- Timeout occurs after exactly 10 seconds
- Error message displayed
- Error toast appears
- WebSocket closed
- Processing state reset
- Retry is possible

#### Test 3.3: Unexpected WebSocket Closure
**Requirements: 5.5**

Note: This test requires simulating an unexpected closure. You may need to:
- Use browser DevTools to close the WebSocket connection manually
- Temporarily interrupt network connection during operation

Steps:
1. [ ] Start a close or fanout operation
2. [ ] Simulate unexpected WebSocket closure
3. [ ] Verify error message appears: "Connection closed unexpectedly"
4. [ ] Verify error toast notification appears
5. [ ] Verify application continues functioning (no crash)
6. [ ] Verify processing state is reset
7. [ ] Verify you can retry the operation

Expected Results:
- Error message displayed
- Error toast appears
- Application remains stable
- Processing state reset
- Retry is possible

---

### 4. Visual Feedback and Animations

#### Test 4.1: State Display Visual Indicators
**Requirements: 3.1, 3.2**

Steps:
1. [ ] Verify head state label is visible
2. [ ] Verify state icon (Activity icon) is displayed
3. [ ] Verify state color coding:
   - 'idle': gray
   - 'initializing': blue
   - 'open': emerald/green
   - 'closing': yellow
   - 'closed': orange
   - 'fanout': purple
4. [ ] Trigger state changes and verify colors update immediately
5. [ ] Verify state text is capitalized properly

Expected Results:
- State is clearly visible
- Colors match the state appropriately
- Updates are immediate and smooth

#### Test 4.2: Processing Indicator
**Requirements: 3.3, 4.1**

Steps:
1. [ ] Start a close or fanout operation
2. [ ] Verify spinning loader icon appears next to head state
3. [ ] Verify button shows "Processing..." text with spinning icon
4. [ ] Verify animation is smooth
5. [ ] Verify indicator disappears when operation completes

Expected Results:
- Loader appears immediately when operation starts
- Animation is smooth and continuous
- Loader disappears when operation completes

#### Test 4.3: Error Message Display
**Requirements: 3.4, 4.3**

Steps:
1. [ ] Trigger an error (e.g., no wallet, wrong state)
2. [ ] Verify error message box appears with:
   - Red background
   - Alert icon
   - Clear error text
3. [ ] Verify error is visually distinct
4. [ ] Start a new operation
5. [ ] Verify previous error message is cleared

Expected Results:
- Error messages are clearly visible
- Red styling makes errors obvious
- Errors clear when new operations start

#### Test 4.4: Button States
**Requirements: 3.5, 4.4, 4.5**

Steps:
1. [ ] Verify button styling in enabled state (colored, clickable)
2. [ ] Verify button styling in disabled state (grayed out, not clickable)
3. [ ] Verify hover effects work on enabled buttons
4. [ ] Verify no hover effects on disabled buttons
5. [ ] Test button states for different head states:
   - 'idle': Close enabled, Fanout disabled
   - 'open': Close enabled, Fanout disabled
   - 'closing': Both disabled
   - 'closed': Close disabled, Fanout enabled
   - 'fanout': Both disabled
6. [ ] Verify buttons disable during processing

Expected Results:
- Button states are visually clear
- Disabled buttons cannot be clicked
- Hover effects work appropriately
- Button enablement follows state rules

---

### 5. Responsive Design (Different Screen Sizes)

#### Test 5.1: Desktop View (1920x1080)
Steps:
1. [ ] Set browser to 1920x1080 resolution
2. [ ] Verify Hydra Head Management card displays properly
3. [ ] Verify all elements are readable
4. [ ] Verify buttons are appropriately sized
5. [ ] Verify spacing and layout look good

#### Test 5.2: Laptop View (1366x768)
Steps:
1. [ ] Set browser to 1366x768 resolution
2. [ ] Verify card layout adapts appropriately
3. [ ] Verify no horizontal scrolling required
4. [ ] Verify all text is readable
5. [ ] Verify buttons remain accessible

#### Test 5.3: Tablet View (768x1024)
Steps:
1. [ ] Set browser to tablet size (768x1024)
2. [ ] Verify card stacks vertically if needed
3. [ ] Verify buttons remain full-width and accessible
4. [ ] Verify text doesn't overflow
5. [ ] Verify touch targets are large enough

#### Test 5.4: Mobile View (375x667)
Steps:
1. [ ] Set browser to mobile size (375x667)
2. [ ] Verify card displays in single column
3. [ ] Verify buttons stack or remain side-by-side appropriately
4. [ ] Verify all text is readable without zooming
5. [ ] Verify no horizontal scrolling
6. [ ] Verify touch targets are at least 44x44px

Expected Results (All Sizes):
- Layout adapts to screen size
- No content is cut off or requires scrolling
- All interactive elements are accessible
- Text remains readable

---

### 6. Accessibility Testing

#### Test 6.1: Keyboard Navigation
**Requirements: All (accessibility is implicit)**

Steps:
1. [ ] Use Tab key to navigate to Hydra Head Management card
2. [ ] Verify focus indicator is visible on buttons
3. [ ] Tab through all interactive elements in order:
   - Close Head button
   - Fanout Head button
4. [ ] Use Enter or Space to activate focused buttons
5. [ ] Verify operations trigger correctly via keyboard
6. [ ] Use Shift+Tab to navigate backwards
7. [ ] Verify focus order is logical

Expected Results:
- All interactive elements are keyboard accessible
- Focus indicators are clearly visible
- Tab order is logical
- Enter/Space keys activate buttons
- No keyboard traps

#### Test 6.2: Screen Reader Testing
**Requirements: All (accessibility is implicit)**

Note: Use NVDA (Windows), JAWS (Windows), or VoiceOver (Mac)

Steps:
1. [ ] Enable screen reader
2. [ ] Navigate to Hydra Head Management card
3. [ ] Verify card title is announced
4. [ ] Verify card description is announced
5. [ ] Verify head state label and value are announced
6. [ ] Verify button labels are announced clearly:
   - "Close Head" button
   - "Fanout Head" button
7. [ ] Verify button states are announced (enabled/disabled)
8. [ ] Trigger an operation
9. [ ] Verify processing state is announced
10. [ ] Verify success/error messages are announced
11. [ ] Verify error messages are announced with appropriate urgency

Expected Results:
- All content is announced by screen reader
- Button states are clear
- Error messages are announced
- Success messages are announced
- No confusing or missing labels

#### Test 6.3: Color Contrast
Steps:
1. [ ] Use browser DevTools or contrast checker tool
2. [ ] Verify text contrast ratios meet WCAG AA standards (4.5:1 for normal text)
3. [ ] Check contrast for:
   - Head state text on background
   - Button text on button background
   - Error text on error background
   - Disabled button text
4. [ ] Verify state colors are distinguishable for colorblind users

Expected Results:
- All text meets WCAG AA contrast requirements
- Colors are distinguishable without relying solely on color

#### Test 6.4: Focus Management
Steps:
1. [ ] Click "Close Head" button
2. [ ] Verify focus remains on button or moves logically
3. [ ] Verify focus is not lost during processing
4. [ ] Verify focus is visible after operation completes
5. [ ] Test with error scenarios
6. [ ] Verify focus management is consistent

Expected Results:
- Focus is always visible
- Focus is not lost during operations
- Focus management is predictable

---

## Testing Checklist Summary

### Functional Tests
- [ ] Close head workflow works end-to-end
- [ ] Fanout workflow works end-to-end
- [ ] Wallet validation works correctly
- [ ] State validation works correctly
- [ ] WebSocket connection errors are handled
- [ ] Operation timeouts are handled
- [ ] Unexpected closures are handled gracefully

### Visual Tests
- [ ] State display updates correctly
- [ ] Processing indicators appear and disappear
- [ ] Error messages display clearly
- [ ] Success messages display
- [ ] Button states are visually correct
- [ ] Colors and icons are appropriate

### Responsive Tests
- [ ] Desktop view (1920x1080) works
- [ ] Laptop view (1366x768) works
- [ ] Tablet view (768x1024) works
- [ ] Mobile view (375x667) works

### Accessibility Tests
- [ ] Keyboard navigation works
- [ ] Screen reader announces all content
- [ ] Color contrast meets standards
- [ ] Focus management is correct

---

## Known Issues / Notes

Use this section to document any issues found during testing:

1. 
2. 
3. 

---

## Sign-off

- [ ] All critical tests passed
- [ ] All accessibility tests passed
- [ ] All responsive tests passed
- [ ] Ready for production

Tested by: _______________
Date: _______________
