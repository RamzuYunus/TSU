# Overview

This is a TSU (Trade Settlement Unit) digital wallet application built as a full-stack web application. TSU is a reserve-backed digital currency designed for Africa-BRICS trade settlements, aimed at reducing USD dependence. The application provides user authentication, wallet management, transaction processing, and administrative features for managing the digital currency ecosystem.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client is built with **React** using **TypeScript** and **Vite** as the build tool. The UI framework leverages **shadcn/ui** components with **Tailwind CSS** for styling, providing a modern and responsive interface. State management is handled through **TanStack Query** for server state and caching. The application uses **Wouter** for client-side routing and follows a component-based architecture with reusable UI components.

## Backend Architecture
The server is an **Express.js** application written in **TypeScript** that serves both API endpoints and static files. The architecture follows a RESTful API pattern with middleware for authentication, logging, and error handling. The server handles user authentication through Replit's OIDC system and manages all business logic for transactions, user management, and administrative functions.

## Database Layer
The application uses **PostgreSQL** as the primary database with **Drizzle ORM** for type-safe database operations. The database schema includes tables for users, transactions, coin supply tracking, content management, and session storage. The schema is designed to support role-based access control with user, admin, and super_admin roles.

## Authentication System
Authentication is implemented using **Replit's OpenID Connect (OIDC)** system with **Passport.js**. The system supports session-based authentication using **express-session** with PostgreSQL session storage. User sessions are managed securely with configurable TTL and HTTPS-only cookies.

## Blockchain Integration
The application includes full **Polygon mainnet** integration for the TSU-X ICO platform. The Web3 integration supports both **MetaMask** and **WalletConnect** for secure wallet connections. Smart contract interactions handle USDC/USDT to TSU-X token purchases with proper approval flows and transaction monitoring. The system includes runtime configuration guards to ensure contracts are properly configured before allowing transactions.

## Key Features
- **Wallet Management**: Users can view balances, purchase TSU tokens, and manage transactions
- **Transaction Processing**: Support for various transaction types including purchases, sales, transfers, and exchanges
- **ICO Platform**: Complete TSU-X token Initial Coin Offering with Polygon mainnet integration
- **Crypto Payments**: MetaMask and WalletConnect support for USDC/USDT to TSU-X token purchases
- **P2P Commodity Exchange**: Peer-to-peer marketplace for buying/selling commodities with TSU escrow protection
- **Admin Dashboard**: Administrative interface for managing users, creating coin supplies, and content management
- **Content Management**: Dynamic content editing system for landing page customization
- **Role-Based Access**: Three-tier permission system (user/admin/super_admin)

## Data Models
The core entities include:
- **Users**: Profile information, TSU balance, and role assignments
- **Transactions**: Complete transaction history with type categorization (including escrow operations)
- **Coin Supply**: Tracking of total and circulating supply with reserve backing details
- **Content**: Dynamic content management for public-facing pages
- **Commodity Listings**: Seller posts commodity offerings with price, quantity, and location
- **Commodity Bids**: Buyers place bids on listings with optional messages
- **Escrow Transactions**: TSU held in escrow linking buyer and seller wallets with status tracking (locked/released/refunded/disputed)

## P2P Commodity Exchange System
The platform features a complete peer-to-peer commodity trading system with built-in escrow protection:

### How It Works
1. **Listing**: Sellers create commodity listings with details (title, category, quantity, price per unit in TSU, location)
2. **Bidding**: Buyers browse listings and place bids, specifying quantity and price
3. **Acceptance**: Seller accepts a bid, which automatically:
   - Deducts TSU from buyer's wallet
   - Locks funds in escrow
   - Updates listing status to "sold"
4. **Completion**: After delivery confirmation:
   - Seller releases escrow to receive payment
   - Or buyer can dispute if issues arise
5. **Dispute Resolution**: Admin can refund or release disputed escrows

### Escrow Protection
- **Locked Status**: TSU safely held until transaction completes
- **Released Status**: Funds transferred to seller upon successful delivery
- **Refunded Status**: Funds returned to buyer if transaction cancelled
- **Disputed Status**: Admin intervention required for resolution

### Transaction Types
- `escrow_lock`: TSU moved from buyer to escrow
- `escrow_release`: TSU transferred from escrow to seller
- `escrow_refund`: TSU returned from escrow to buyer

### Notification Types
- `escrow`: Notifications about bid acceptance, escrow release, disputes
- `info`: General information messages

# External Dependencies

## Database Services
- **Neon Database**: PostgreSQL hosting service accessed via `@neondatabase/serverless`
- **PostgreSQL**: Primary database engine with connection pooling

## Authentication Services
- **Replit OIDC**: OpenID Connect authentication provider
- **Session Storage**: PostgreSQL-based session management with `connect-pg-simple`

## UI Component Libraries
- **Radix UI**: Accessible component primitives for complex UI elements
- **shadcn/ui**: Pre-built component library built on Radix UI
- **Lucide React**: Icon library for consistent iconography

## Development Tools
- **Vite**: Build tool and development server with HMR support
- **TypeScript**: Type safety across the entire application
- **Tailwind CSS**: Utility-first CSS framework for styling
- **Drizzle Kit**: Database migration and schema management tool

## Runtime Libraries
- **TanStack Query**: Server state management and caching
- **React Hook Form**: Form state management with validation
- **Zod**: Runtime type validation and schema validation
- **date-fns**: Date manipulation and formatting utilities

## Blockchain Libraries
- **ethers.js**: Ethereum JavaScript library for smart contract interactions
- **@web3modal/wagmi**: WalletConnect integration for multi-wallet support
- **@wagmi/core**: React hooks for Ethereum wallet connections
- **@walletconnect/ethereum-provider**: WalletConnect provider for wallet connectivity

# ICO Configuration

The TSU-X ICO requires the following environment variables to be configured:

- `VITE_TSU_X_TOKEN_ADDRESS`: The deployed TSU-X ERC-20 token contract address on Polygon mainnet
- `VITE_TOKEN_SALE_CONTRACT_ADDRESS`: The TokenSale smart contract address for handling purchases

When these variables are not configured:
- Admin users see detailed configuration warnings with missing environment variables
- Public users see a neutral "ICO not available" message
- All purchase and approval functions are blocked with runtime guards
- The sale progress shows inactive state with zero progress