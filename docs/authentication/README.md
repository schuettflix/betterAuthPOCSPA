# Authentication

This document describes the authentication implementation for the Better Auth POC.

## Username-Based Login

By default, BetterAuth uses email based login.
To enable username login, we need to install BetterAuth plugin: Username

This however, comes with a caveat - we still have to use `/sign-up/email` endpoint, which means that ultimately, email will be required.

As currently, not all schuettflix users have email addresses, we need to come up with a workaround.

For that, we can use `beforeHooks` to intercept the request and generate email based on the username.

### Validation Flow

Validation happens in two stages:

1. **Pre-hook validation** (our custom logic):
   - Username is required - if not provided, error is thrown
   - Email is auto-generated from username (`${username}@schuettflix.com`)

2. **Plugin validation** (Better Auth username plugin):
   - Username cannot contain spaces
   - Username must only contain alphanumeric characters, underscores, and dashes
   - Username length checks (min/max)
   - Username uniqueness

This separation ensures our hook has valid data before Better Auth's native validation runs.

### Implementation

**Hook Configuration** (`server/src/lib/auth.ts`):

```typescript
hooks: {
  before: createAuthMiddleware(async (ctx) => {
    // Auto-generate email from username for sign-up
    if (ctx.path === '/sign-up/email') {
      const username = ctx.body?.username

      // Username is required
      if (!username) {
        throw new APIError('BAD_REQUEST', {
          message: 'Username is required',
        })
      }

      return {
        context: {
          ...ctx,
          body: {
            ...ctx.body,
            // Auto-generate email from username
            email: `${username}@schuettflix.com`,
          },
        },
      }
    }
  }),
}
```

**Plugin Configuration** (`server/src/lib/auth.ts`):

```typescript
plugins: [
  username({
    minUsernameLength: 1,
    maxUsernameLength: 30,
    usernameValidator: (username) => {
      // No spaces allowed
      if (/\s/.test(username)) {
        return false
      }
      // Only alphanumeric, underscores, and dashes
      return /^[a-zA-Z0-9_-]+$/.test(username)
    },
  }),
]
```

### Usage

Users will be able to login afterwards using the `/sign-in/username` endpoint, providing only username + password.

## Endpoints

### Sign Up

**Endpoint:** `POST /api/auth/sign-up/email`

**Request:**
```json
{
  "username": "john_doe",
  "password": "secure-password-123",
  "rememberMe": true
}
```

**Success Response (200):**
```json
{
  "token": "...",
  "user": {
    "id": "...",
    "username": "john_doe",
    "email": "john_doe@schuettflix.com",
    "name": "john_doe",
    ...
  }
}
```

**Error Responses:**
- `400 BAD_REQUEST` - Username is required
- `400 USERNAME_IS_INVALID` - Username contains invalid characters or spaces
- `400 USERNAME_IS_ALREADY_TAKEN_PLEASE_TRY_ANOTHER` - Username already exists

### Sign In

**Endpoint:** `POST /api/auth/sign-in/username`

**Request:**
```json
{
  "username": "john_doe",
  "password": "secure-password-123",
  "rememberMe": false
}
```

**Success Response (200):**
```json
{
  "token": "...",
  "user": {
    "id": "...",
    "username": "john_doe",
    "email": "john_doe@schuettflix.com",
    ...
  }
}
```

**Error Responses:**
- `401 INVALID_CREDENTIALS` - Invalid username or password

## Testing

See [requests.http](./requests.http) for example requests you can run with REST Client.