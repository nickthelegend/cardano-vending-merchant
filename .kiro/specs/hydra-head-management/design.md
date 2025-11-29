# Design Document

## Overview

This feature adds Hydra head lifecycle management to the machine detail page, enabling machine owners to close and fanout their Hydra heads through a WebSocket-based interface. The implementation follows React best practices with hooks for state management and provides clear visual feedback throughout the operation lifecycle.

The design integrates seamlessly with the existing machine page UI, adding a new card component that displays head state and provides action buttons for close and fanout operations. All WebSocket communication is handled asynchronously with proper timeout and error handling.

## Architecture

The feature follows a component-based architecture with clear separation of concerns:

1. **UI Layer**: React components using existing UI primitives (Card, Button) from the shadcn/ui library
2. **State Management**: React hooks (useState, useCallback) for local component state
3. **Communication Layer**: WebSocket client for real-time communication with the Hydra node
4. **Error Handling**: Comprehensive error boundaries with user-friendly error messages

The implementation is self-contained within the machine page component, avoiding the need for global state management or additional API routes.

## Components and Interfaces

### HeadState Type

```typescript
type HeadState = 'idle' | 'initializing' | 'open' | 'closing' | 'closed' | 'fanout'
```

Represents the current state of the Hydra head throughout its lifecycle.

### Component State

The machine page component will manage the following state:

- `headState: HeadState` - Current state of the Hydra head
- `processing: boolean` - Whether an operation is currently in progress
- `error: string | null` - Current error message, if any

### WebSocket Message Format

Messages sent to the Hydra node follow this JSON structure:

```typescript
// Close message
{ tag: 'Close' }

// Fanout message
{ tag: 'Fanout' }
```

### UI Components

**Hydra Head Management Card**: A new Card component added to the machine page that contains:
- Head state display with visual indicator
- Close Head button (enabled when state allows)
- Fanout Head button (enabled only when state is 'closed')
- Error message display area
- Processing indicator

## Data Models

No new database models are required. The feature operates entirely on client-side state and communicates directly with the Hydra node via WebSocket.

The existing Machine model from the database provides the necessary context (machine ID, owner information) for authorization checks.

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Acceptance Criteria Testing Prework

1.1 WHEN a machine owner clicks the close head button THEN the system SHALL send a Close message via WebSocket to the Hydra node
  Thoughts: This is about the behavior that should occur for any close button click. We can test that clicking the button triggers the WebSocket send with the correct message format.
  Testable: yes - property

1.2 WHEN the close request is sent THEN the system SHALL update the head state to 'closing'
  Thoughts: This is a state transition rule that should hold for all close operations. We can verify that after sending a close request, the state is always 'closing'.
  Testable: yes - property

1.3 WHEN the WebSocket connection fails THEN the system SHALL display an error message and maintain the current state
  Thoughts: This is about error handling behavior. We can test that connection failures always result in error display and state preservation.
  Testable: yes - property

1.4 WHEN the close operation times out after 10 seconds THEN the system SHALL close the WebSocket connection and display a timeout error
  Thoughts: This is testing timeout behavior. We can verify that operations exceeding 10 seconds always trigger timeout handling.
  Testable: yes - property

1.5 IF the wallet is not connected WHEN the user attempts to close the head THEN the system SHALL display an error message requesting wallet connection
  Thoughts: This is a precondition check. We can test that attempting operations without a wallet always results in the appropriate error.
  Testable: yes - property

2.1 WHEN a machine owner clicks the fanout button AND the head state is 'closed' THEN the system SHALL send a Fanout message via WebSocket to the Hydra node
  Thoughts: This tests the fanout operation behavior when preconditions are met. We can verify the correct message is sent.
  Testable: yes - property

2.2 WHEN the fanout request is sent successfully THEN the system SHALL update the head state to 'fanout'
  Thoughts: This is a state transition rule for fanout operations. We can verify the state always updates correctly.
  Testable: yes - property

2.3 IF the head state is not 'closed' WHEN the user attempts fanout THEN the system SHALL display an error message indicating the head must be closed first
  Thoughts: This is a precondition validation. We can test that fanout attempts in invalid states always produce the correct error.
  Testable: yes - property

2.4 WHEN the WebSocket connection fails during fanout THEN the system SHALL display an error message and maintain the current state
  Thoughts: This is error handling for fanout operations. Similar to close error handling.
  Testable: yes - property

2.5 WHEN the fanout operation times out after 10 seconds THEN the system SHALL close the WebSocket connection and display a timeout error
  Thoughts: This is timeout handling for fanout. We can verify timeout behavior is consistent.
  Testable: yes - property

3.1 WHEN the machine page loads THEN the system SHALL display the current head state
  Thoughts: This is about initial rendering. We can test that the component always displays state on mount.
  Testable: yes - example

3.2 WHEN the head state changes THEN the system SHALL update the displayed state immediately
  Thoughts: This is about UI reactivity. We can test that state changes always trigger UI updates.
  Testable: yes - property

3.3 WHEN an operation is in progress THEN the system SHALL display a processing indicator
  Thoughts: This is about UI feedback during operations. We can verify processing indicators appear for all operations.
  Testable: yes - property

3.4 WHEN an error occurs THEN the system SHALL display the error message to the user
  Thoughts: This is about error display behavior. We can test that errors always result in visible messages.
  Testable: yes - property

3.5 WHILE an operation is processing THEN the system SHALL disable action buttons to prevent concurrent operations
  Thoughts: This is about preventing race conditions. We can verify buttons are always disabled during processing.
  Testable: yes - property

4.1 WHEN a close or fanout operation starts THEN the system SHALL display a processing indicator
  Thoughts: This is redundant with 3.3 - both test that operations show processing indicators.
  Testable: yes - property (redundant)

4.2 WHEN an operation completes successfully THEN the system SHALL display a success message
  Thoughts: This is about success feedback. We can test that successful operations always show success messages.
  Testable: yes - property

4.3 WHEN an operation fails THEN the system SHALL display a descriptive error message
  Thoughts: This is redundant with 3.4 - both test error message display.
  Testable: yes - property (redundant)

4.4 WHILE processing is active THEN the system SHALL disable the action buttons
  Thoughts: This is redundant with 3.5 - both test button disabling during processing.
  Testable: yes - property (redundant)

4.5 WHEN the head state is 'idle' or 'open' THEN the system SHALL enable the close button
  Thoughts: This is about button enablement based on state. We can test that close button is enabled in specific states.
  Testable: yes - property

5.1 WHEN a WebSocket connection fails to establish THEN the system SHALL display an error message indicating connection failure
  Thoughts: This is redundant with 1.3 and 2.4 - all test connection failure error display.
  Testable: yes - property (redundant)

5.2 WHEN a WebSocket operation times out THEN the system SHALL close the connection and display a timeout error
  Thoughts: This is redundant with 1.4 and 2.5 - all test timeout handling.
  Testable: yes - property (redundant)

5.3 WHEN a WebSocket error occurs THEN the system SHALL log the error details to the console for debugging
  Thoughts: This is about logging behavior. We can verify errors are always logged.
  Testable: yes - property

5.4 WHEN an operation fails THEN the system SHALL reset the processing state to allow retry
  Thoughts: This is about state cleanup after failures. We can test that processing state is always reset.
  Testable: yes - property

5.5 WHEN the WebSocket closes unexpectedly THEN the system SHALL handle the closure gracefully without crashing the application
  Thoughts: This is about application stability. We can test that unexpected closures don't crash the app.
  Testable: yes - property

### Property Reflection

After reviewing all testable properties, the following redundancies were identified:

- Properties 4.1, 4.3, and 4.4 are redundant with 3.3, 3.4, and 3.5 respectively
- Properties 5.1 and 5.2 are redundant with earlier connection and timeout error handling properties

These redundant properties will be consolidated into comprehensive properties that cover all scenarios.

### Correctness Properties

Property 1: Close operation sends correct WebSocket message
*For any* close button click with a connected wallet, the system should send a WebSocket message with tag 'Close' to the Hydra node
**Validates: Requirements 1.1**

Property 2: Close operation updates state correctly
*For any* successful close request, the head state should transition to 'closing'
**Validates: Requirements 1.2**

Property 3: Fanout operation sends correct WebSocket message
*For any* fanout button click when head state is 'closed', the system should send a WebSocket message with tag 'Fanout' to the Hydra node
**Validates: Requirements 2.1**

Property 4: Fanout operation updates state correctly
*For any* successful fanout request, the head state should transition to 'fanout'
**Validates: Requirements 2.2**

Property 5: WebSocket connection failures display errors and preserve state
*For any* WebSocket connection failure during close or fanout operations, the system should display an error message and the head state should remain unchanged
**Validates: Requirements 1.3, 2.4**

Property 6: Operation timeouts are handled correctly
*For any* operation that exceeds 10 seconds, the WebSocket connection should be closed and a timeout error should be displayed
**Validates: Requirements 1.4, 2.5**

Property 7: Wallet connection is required for operations
*For any* attempt to close or fanout without a connected wallet, the system should display an error requesting wallet connection and not send any WebSocket messages
**Validates: Requirements 1.5**

Property 8: Fanout requires closed state
*For any* fanout attempt when head state is not 'closed', the system should display an error message and not send a WebSocket message
**Validates: Requirements 2.3**

Property 9: State changes trigger UI updates
*For any* head state change, the displayed state in the UI should update to reflect the new state
**Validates: Requirements 3.2**

Property 10: Processing state disables buttons
*For any* operation in progress, all action buttons should be disabled
**Validates: Requirements 3.5, 4.4**

Property 11: Errors are displayed to users
*For any* error that occurs during operations, an error message should be displayed in the UI
**Validates: Requirements 3.4, 4.3**

Property 12: Processing indicators are shown during operations
*For any* close or fanout operation in progress, a processing indicator should be visible
**Validates: Requirements 3.3, 4.1**

Property 13: Success messages are displayed
*For any* successfully completed operation, a success message should be displayed
**Validates: Requirements 4.2**

Property 14: Close button enablement follows state rules
*For any* head state of 'idle' or 'open', the close button should be enabled (when not processing)
**Validates: Requirements 4.5**

Property 15: Errors are logged for debugging
*For any* WebSocket error, error details should be logged to the console
**Validates: Requirements 5.3**

Property 16: Failed operations reset processing state
*For any* operation failure, the processing state should be reset to false to allow retry
**Validates: Requirements 5.4**

Property 17: Unexpected WebSocket closures are handled gracefully
*For any* unexpected WebSocket closure, the application should continue functioning without crashing
**Validates: Requirements 5.5**

## Error Handling

The feature implements comprehensive error handling at multiple levels:

### WebSocket Connection Errors
- Connection failures are caught and displayed to users with descriptive messages
- Timeout mechanism (10 seconds) prevents indefinite waiting
- All WebSocket errors are logged to console for debugging

### Validation Errors
- Wallet connection is validated before operations
- Head state is validated before fanout operations
- Clear error messages guide users to correct actions

### State Management Errors
- Processing flag prevents concurrent operations
- Error state is cleared when starting new operations
- Failed operations reset processing state to allow retry

### Error Recovery
- Users can retry operations after failures
- Application state remains consistent after errors
- No data loss occurs from failed operations

## Testing Strategy

### Unit Testing

Unit tests will cover:
- State management logic (state transitions, error handling)
- Button enablement logic based on state and processing flags
- Error message formatting and display
- Wallet connection validation

### Property-Based Testing

Property-based tests will be implemented using **fast-check** (a property-based testing library for TypeScript/JavaScript). Each test will run a minimum of 100 iterations to ensure robust validation.

Property-based tests will verify:
- WebSocket message format correctness across all operations
- State transitions are always valid
- Error handling is consistent across all failure scenarios
- UI updates always reflect current state
- Button states are always correct based on head state and processing flag

Each property-based test will be tagged with a comment explicitly referencing the correctness property from this design document using the format: **Feature: hydra-head-management, Property {number}: {property_text}**

### Integration Testing

Integration tests will verify:
- End-to-end close head workflow
- End-to-end fanout workflow
- Error recovery scenarios
- WebSocket communication with mock Hydra node

### Manual Testing

Manual testing will validate:
- Visual feedback and animations
- User experience during operations
- Error message clarity
- Accessibility compliance
