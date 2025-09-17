# HylectrixEnergy Dashboard

A production-grade React dashboard for HylectrixEnergy IoT platform with secure authentication, device management, and real-time data visualization. Built on ThingsBoard infrastructure.

## Features

- 🔐 Secure JWT-based authentication with session isolation
- 📱 Responsive design for mobile and desktop
- 🎛️ Device and asset management
- 📊 Real-time data visualization
- 🚨 Alarm monitoring and management
- 🔒 Role-based access control
- 📈 Dashboard embedding with secure iframes
- 🔄 Backend proxy mode to prevent session conflicts

## Tech Stack

- **Frontend**: React 18+ with TypeScript
- **UI Framework**: Material-UI
- **State Management**: React Context API
- **HTTP Client**: Axios
- **Routing**: React Router v6
- **Build Tool**: Vite
- **Testing**: Vitest + React Testing Library

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- ThingsBoard server running

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Copy environment configuration:
   ```bash
   cp .env.example .env.development
   ```

4. Update environment variables in `.env.development`

5. **Choose Authentication Mode**:
   
   **Option A: Direct ThingsBoard (Default)**
   ```bash
   # .env.development - Local server
   VITE_THINGSBOARD_HOST=localhost:8080
   VITE_AUTH_MODE=direct
   
   # Or for demo server
   VITE_THINGSBOARD_HOST=demo.thingsboard.io
   ```
   
   See [SERVER_CONFIGURATION.md](./SERVER_CONFIGURATION.md) for detailed server switching instructions.
   
   **Option B: Backend Proxy (Recommended for production)**
   ```bash
   # .env.development
   VITE_BACKEND_API_URL=http://localhost:3000
   VITE_AUTH_MODE=backend
   ```
   
   If using backend mode, set up the backend server first (see `backend-example/` directory).

6. Start the development server:
   ```bash
   npm run dev
   ```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint issues
- `npm run format` - Format code with Prettier
- `npm run test` - Run tests
- `npm run test:coverage` - Run tests with coverage

## Authentication Modes

This dashboard supports two authentication modes:

### Direct Mode (Default)
- Authenticates directly with ThingsBoard
- Simple setup for development
- May cause session conflicts if users access ThingsBoard directly

### Backend Proxy Mode (Recommended)
- Uses a backend server to proxy requests to ThingsBoard
- Prevents session conflicts when users access both systems
- More secure as ThingsBoard credentials are stored server-side
- Required for production deployments

See `backend-example/` directory for backend server implementation.

## Environment Variables

See `.env.example` for all available environment variables.

### Key Variables

- `VITE_AUTH_MODE` - Authentication mode (`direct` or `backend`)
- `VITE_THINGSBOARD_API_URL` - ThingsBoard server URL (direct mode)
- `VITE_BACKEND_API_URL` - Backend server URL (backend mode)

## Session Conflict Fix

If you're experiencing "Access Denied" errors when users are logged into both your dashboard and ThingsBoard directly, use the backend proxy mode:

1. Set up the backend server from `backend-example/`
2. Configure frontend to use `VITE_AUTH_MODE=backend`
3. Deploy both frontend and backend

This isolates sessions and prevents conflicts between the two systems.

## Project Structure

```
src/
├── components/     # React components
│   ├── auth/      # Authentication components
│   ├── devices/   # Device management
│   ├── dashboards/# Dashboard components
│   ├── alarms/    # Alarm monitoring
│   ├── assets/    # Asset management
│   └── shared/    # Shared/common components
├── contexts/      # React contexts
├── hooks/         # Custom React hooks
├── layouts/       # Layout components
├── pages/         # Page components
├── services/      # API services
│   ├── authService.ts        # Direct ThingsBoard auth
│   ├── backendAuthService.ts # Backend proxy auth
│   └── serviceFactory.ts     # Service mode switcher
├── types/         # TypeScript type definitions
└── utils/         # Utility functions

backend-example/   # Backend server implementation
├── server.js     # Express server with ThingsBoard proxy
├── package.json  # Backend dependencies
└── README.md     # Backend setup instructions
```

## License

MIT License