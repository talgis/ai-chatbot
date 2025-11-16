# AI Chatbot with Claude Integration

Full-stack AI chatbot application built with Next.js and NestJS, featuring real-time streaming responses from Claude AI, user authentication, and conversation management.

## Tech Stack

### Frontend
- **Next.js 13** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Shadcn/UI** - Component library
- **Socket.IO Client** - Real-time communication
- **Zustand** - State management

### Backend
- **NestJS** - Node.js framework
- **TypeScript** - Type safety
- **Passport.js + JWT** - Authentication
- **Socket.IO** - WebSocket server
- **Anthropic SDK** - Claude AI integration
- **Supabase** - PostgreSQL database

## Project Structure

```
chatbot/
├── app/                    # Next.js App Router pages
├── components/
│   ├── chat/              # Chat-specific components
│   └── ui/                # Shadcn UI components
├── lib/                   # Utilities and configurations
├── hooks/                 # Custom React hooks
├── backend/
│   └── src/
│       ├── auth/          # Authentication module
│       ├── chat/          # Real-time chat module
│       ├── conversations/ # Conversation management
│       └── supabase/      # Database service
└── supabase/
    └── migrations/        # Database migrations
```

## Frontend Components

### Core Chat Components

| Component | File | Description |
|-----------|------|-------------|
| **ChatLayout** | `components/chat/ChatLayout.tsx` | Main layout wrapper with sidebar and chat area |
| **Sidebar** | `components/chat/Sidebar.tsx` | Conversation list, create/delete conversations |
| **ChatArea** | `components/chat/ChatArea.tsx` | Active conversation display with messages |
| **MessageList** | `components/chat/MessageList.tsx` | Scrollable message container with auto-scroll |
| **MessageBubble** | `components/chat/MessageBubble.tsx` | Individual message rendering (user/assistant) |
| **ChatInput** | `components/chat/ChatInput.tsx` | Message input with send button |
| **VoiceRecorder** | `components/chat/VoiceRecorder.tsx` | Voice input functionality |

### Pages

- **`/`** - Landing page with redirect to auth
- **`/auth`** - Login/Register forms with tab switching
- **`/chat`** - Main chat interface (protected route)


### State Management

```typescript
// lib/store.ts - Zustand store
interface ChatStore {
  user: User | null;
  token: string | null;
  conversations: Conversation[];
  currentConversation: Conversation | null;
  messages: Message[];
  isLoading: boolean;
  // Actions
  setUser, setToken, setConversations, addMessage, etc.
}
```


## Screenshots

### Authentication Page
![Login Page](photos/login.jpeg)

### Chat Interface
![Chat Interface](photos/chat.jpeg)


## Backend Modules

### Authentication Module (`/auth`)
- JWT-based authentication
- Password hashing with bcrypt
- Token generation and validation
- User registration and login

### Chat Module (`/chat`)
- WebSocket gateway for real-time communication
- Claude AI integration with streaming responses
- Message persistence to database
- Token usage tracking

### Conversations Module (`/conversations`)
- CRUD operations for conversations
- Message history retrieval
- Conversation export (JSON/Markdown)
- User-specific data isolation

### Supabase Module (`/supabase`)
- Database connection management
- PostgreSQL client wrapper
- Query execution service

## API Endpoints

### Authentication

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/auth/register` | Register new user | No |
| POST | `/auth/login` | User login | No |

**Register Request:**
```json
{
  "email": "user@example.com",
  "password": "securepassword"
}
```

**Response:**
```json
{
  "access_token": "jwt_token_here",
  "user": {
    "id": "uuid",
    "email": "user@example.com"
  }
}
```

### Conversations

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/conversations` | Get all user conversations | Yes |
| GET | `/conversations/:id` | Get conversation with messages | Yes |
| POST | `/conversations` | Create new conversation | Yes |
| DELETE | `/conversations/:id` | Delete conversation | Yes |
| POST | `/conversations/:id/export` | Export conversation | Yes |

**Create Conversation Request:**
```json
{
  "title": "New Chat"
}
```

**Export Request:**
```json
{
  "format": "json" | "markdown"
}
```

### WebSocket Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `send_message` | Client → Server | Send message to Claude |
| `message_start` | Server → Client | AI response started |
| `message_chunk` | Server → Client | Streaming response chunk |
| `message_complete` | Server → Client | Response finished |
| `message_error` | Server → Client | Error occurred |

**Send Message Payload:**
```json
{
  "conversationId": "uuid",
  "message": "User message text",
  "userId": "user_uuid"
}
```

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Conversations Table
```sql
CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Messages Table
```sql
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID REFERENCES conversations(id) ON DELETE CASCADE,
  role TEXT NOT NULL, -- 'user' | 'assistant'
  content TEXT NOT NULL,
  tokens_used INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

## Setup Instructions

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account
- Anthropic API key

### 1. Clone and Install

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
npm install
```

### 2. Environment Variables

**Root `.env`:**
```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:3001
```

**`backend/.env`:**
```env
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_KEY=your_service_key
JWT_SECRET=your_jwt_secret
ANTHROPIC_API_KEY=your_anthropic_key
PORT=3001
```

### 3. Database Setup

```bash
# Apply migrations
supabase db push
```

### 4. Run Application

```bash
# Terminal 1 - Frontend (port 3000)
npm run dev

# Terminal 2 - Backend (port 3001)
cd backend
npm run start:dev
```

## Features

- **Real-time Streaming** - Claude responses stream in real-time via WebSocket
- **Conversation Management** - Create, view, delete conversations
- **Message History** - Full conversation history with timestamps
- **Export** - Download conversations as JSON or Markdown
- **Authentication** - Secure JWT-based auth with password hashing
- **Responsive UI** - Mobile-friendly design with Tailwind CSS
- **Dark/Light Mode** - Theme switching support
- **Type Safety** - Full TypeScript coverage

## Security

- JWT tokens with 7-day expiration
- bcrypt password hashing
- Protected API routes with guards
- User data isolation
- Environment variables for secrets

## License

MIT
