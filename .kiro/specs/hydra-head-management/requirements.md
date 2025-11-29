# Requirements Document

## Introduction

This feature adds Hydra head lifecycle management capabilities to the machine detail page, allowing users to close and fanout Hydra heads via WebSocket connections. The Hydra protocol is a layer-2 scaling solution for Cardano that enables fast, low-cost transactions through state channels. This feature enables machine owners to properly manage the lifecycle of their Hydra heads, ensuring proper settlement of transactions back to the main chain.

## Glossary

- **Hydra Head**: A state channel on the Cardano blockchain that enables off-chain transaction processing with instant finality
- **Close Head**: The operation that initiates the closing process of a Hydra head, preventing new transactions and preparing for final settlement
- **Fanout**: The final operation that distributes the final state of a closed Hydra head back to the Cardano main chain
- **WebSocket**: A communication protocol providing full-duplex communication channels over a single TCP connection
- **Machine Owner**: The authenticated user who owns and manages a vending machine
- **Head State**: The current status of a Hydra head (idle, initializing, open, closing, closed, fanout)
- **Hydra Node**: The server endpoint that manages Hydra head operations at ws://209.38.126.165:4001

## Requirements

### Requirement 1

**User Story:** As a machine owner, I want to close my Hydra head, so that I can initiate the settlement process and prevent new transactions.

#### Acceptance Criteria

1. WHEN a machine owner clicks the close head button THEN the system SHALL send a Close message via WebSocket to the Hydra node
2. WHEN the close request is sent THEN the system SHALL update the head state to 'closing'
3. WHEN the WebSocket connection fails THEN the system SHALL display an error message and maintain the current state
4. WHEN the close operation times out after 10 seconds THEN the system SHALL close the WebSocket connection and display a timeout error
5. IF the wallet is not connected WHEN the user attempts to close the head THEN the system SHALL display an error message requesting wallet connection

### Requirement 2

**User Story:** As a machine owner, I want to fanout my closed Hydra head, so that I can distribute the final state back to the Cardano main chain.

#### Acceptance Criteria

1. WHEN a machine owner clicks the fanout button AND the head state is 'closed' THEN the system SHALL send a Fanout message via WebSocket to the Hydra node
2. WHEN the fanout request is sent successfully THEN the system SHALL update the head state to 'fanout'
3. IF the head state is not 'closed' WHEN the user attempts fanout THEN the system SHALL display an error message indicating the head must be closed first
4. WHEN the WebSocket connection fails during fanout THEN the system SHALL display an error message and maintain the current state
5. WHEN the fanout operation times out after 10 seconds THEN the system SHALL close the WebSocket connection and display a timeout error

### Requirement 3

**User Story:** As a machine owner, I want to see the current state of my Hydra head, so that I can understand what operations are available.

#### Acceptance Criteria

1. WHEN the machine page loads THEN the system SHALL display the current head state
2. WHEN the head state changes THEN the system SHALL update the displayed state immediately
3. WHEN an operation is in progress THEN the system SHALL display a processing indicator
4. WHEN an error occurs THEN the system SHALL display the error message to the user
5. WHILE an operation is processing THEN the system SHALL disable action buttons to prevent concurrent operations

### Requirement 4

**User Story:** As a machine owner, I want clear visual feedback during head operations, so that I understand what is happening with my Hydra head.

#### Acceptance Criteria

1. WHEN a close or fanout operation starts THEN the system SHALL display a processing indicator
2. WHEN an operation completes successfully THEN the system SHALL display a success message
3. WHEN an operation fails THEN the system SHALL display a descriptive error message
4. WHILE processing is active THEN the system SHALL disable the action buttons
5. WHEN the head state is 'idle' or 'open' THEN the system SHALL enable the close button

### Requirement 5

**User Story:** As a machine owner, I want the system to handle WebSocket connection errors gracefully, so that I receive clear feedback when operations fail.

#### Acceptance Criteria

1. WHEN a WebSocket connection fails to establish THEN the system SHALL display an error message indicating connection failure
2. WHEN a WebSocket operation times out THEN the system SHALL close the connection and display a timeout error
3. WHEN a WebSocket error occurs THEN the system SHALL log the error details to the console for debugging
4. WHEN an operation fails THEN the system SHALL reset the processing state to allow retry
5. WHEN the WebSocket closes unexpectedly THEN the system SHALL handle the closure gracefully without crashing the application
