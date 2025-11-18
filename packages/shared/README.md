# @signature/shared

Shared package for SignatureApp monorepo. Contains code shared across mobile, web, and landing applications.

## 📦 What's Inside

### Types (`/src/types`)
- **API Types**: Request/response interfaces, pagination, error handling
- **Auth Types**: Authentication, OAuth, MFA types
- **Backend Types**: Laravel API response models
- **Business Types**: Signatures, wallpapers, templates, subscriptions
- **Analytics Types**: Event tracking and statistics

### API Clients (`/src/api`)
- **HTTP Client**: Base HTTP client with interceptors
- **Auth API**: Authentication, OAuth, MFA, password reset
- **Signatures API**: CRUD operations for signatures
- **Wallpapers API**: Wallpaper management
- **Templates API**: Wallpaper template catalog
- **Subscriptions API**: Premium subscription management
- **Analytics API**: Event tracking and statistics
- **Feedback API**: User feedback collection

### Utilities (`/src/utils`)
- **Storage**: Secure storage helpers (AsyncStorage, SecureStore)
- **Device**: Device information collection
- **Validation**: Input validation utilities
- **Formatters**: Data formatting functions
- **Permissions**: Permission checking utilities
- **Soft Delete**: Soft delete/restore functionality

### Constants (`/src/constants`)
- Storage keys
- API endpoints
- Configuration constants

## 🚀 Usage

### In Mobile App (`apps/mobile`)

```typescript
import { authApi, httpClient } from '@signature/shared/api';
import { SignatureType, UserType } from '@signature/shared/types';
import { validateEmail, STORAGE_KEYS } from '@signature/shared/utils';

// Use API clients
const user = await authApi.login(email, password);

// Use types
const signature: SignatureType = { ... };

// Use utilities
if (validateEmail(email)) {
  // ...
}
```

### In Web App (`apps/webapp`)

```typescript
import { signaturesApi } from '@signature/shared/api';
import { PaginatedResponse, BackendSignature } from '@signature/shared/types';

// API calls work the same way
const signatures: PaginatedResponse<BackendSignature> =
  await signaturesApi.getSignatures({ page: 1, per_page: 20 });
```

## 🔧 Development

```bash
# Type check
pnpm type-check

# Lint
pnpm lint

# Lint and fix
pnpm lint:fix

# Clean build artifacts
pnpm clean
```

## 📝 Notes

- **Platform Agnostic**: Code in this package should work on both React Native and web
- **No Platform-Specific Deps**: Avoid dependencies that only work on one platform
- **Relative Imports**: Uses relative imports internally (no path aliases)
- **TypeScript**: Extends `@signature/typescript-config/base.json`
- **ESLint**: Extends `@signature/eslint-config/base.js`

## 🚫 Excluded Files

- `debug-auth.ts`: Depends on app-specific Zustand store, moved to `apps/mobile`
