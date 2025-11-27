# JWT Authentication Setup

## What was implemented:

### 1. **Dependencies Added** (package.json)
- `@nestjs/jwt` - JWT token generation and validation
- `@nestjs/passport` - Passport authentication middleware
- `passport-jwt` - JWT strategy for Passport
- `bcrypt` - Password hashing

### 2. **Auth Module Structure**
```
src/auth/
├── auth.service.ts       - Handles login, register, and user validation
├── auth.controller.ts    - Login and register endpoints
├── auth.module.ts        - Auth module configuration
├── guards/
│   └── jwt.guard.ts      - JWT authentication guard
└── strategies/
    └── jwt.strategy.ts   - JWT strategy for Passport
```

### 3. **Key Endpoints**

#### Register User
```
POST /auth/register
Body: {
  "email": "user@example.com",
  "password": "password123",
  "nom": "Doe",
  "prenom": "John",
  "role": "STUDENT"
}
```

#### Login
```
POST /auth/login
Body: {
  "email": "user@example.com",
  "password": "password123"
}
Response: {
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": { ... }
}
```

#### Protected Route (Get Profile)
```
GET /auth/profile
Headers: {
  "Authorization": "Bearer <access_token>"
}
```

### 4. **Environment Variables** (.env)
```
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRATION=7d
```

## How to Use JWT in Protected Routes

Add the `@UseGuards(JwtAuthGuard)` decorator to any controller method:

```typescript
import { UseGuards, Get, Request } from '@nestjs/common';
import { JwtAuthGuard } from './auth/guards/jwt.guard';

@UseGuards(JwtAuthGuard)
@Get('protected-route')
getProtected(@Request() req) {
  // req.user contains { userId, email }
  return req.user;
}
```

## Next Steps

1. Run `npm install` to install the new dependencies
2. Update your `.env` file with a strong JWT_SECRET
3. Test the endpoints using Postman or curl
4. Add `@UseGuards(JwtAuthGuard)` to any endpoints that need authentication
