# Pemo Transaction Processing System

## Overview
A scalable transaction processing system that handles transactions from multiple processors with varying structures.

## Architecture
- **Gateway Service**: HTTP API layer (Port 3000)
- **Transaction Service**: gRPC service for transaction processing (Port 50051)
- **Database**: PostgreSQL with flexible schema design

## Services

### Gateway Service
- Webhook endpoints for processors
- Transaction retrieval API
- gRPC client to Transaction Service

### Transaction Service
- gRPC server
- Transaction processing with background jobs
- Event handling system
- Database persistence

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL
- Docker (optional)

### Installation
```bash
npm install
```

### Database Setup
```bash
# Create database
createdb pemo_transactions

# Run migrations
npm run migrate
```

### Running Services
```bash
# Terminal 1 - Transaction Service
npm run start:transaction-service

# Terminal 2 - Gateway Service
npm run start:gateway-service
```

## API Endpoints

### Gateway Service
- `POST /webhook` - Receive processor webhooks
- `GET /transactions` - Retrieve transactions

### Transaction Service (gRPC)
- `ProcessTransaction` - Process incoming transactions
- `GetTransactions` - Retrieve transactions with filters

## Testing
```bash
npm test
```