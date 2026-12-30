/**
 * @signature/shared
 *
 * Shared package for SignatureApp monorepo
 * Contains types, API clients, utilities, and constants
 * used across mobile, web, and landing applications
 */

// ==========================
// Types
// ==========================
export * from './types';

// ==========================
// API Clients
// ==========================
export * from './api';

// ==========================
// Utilities
// ==========================
export * from './utils';

// ==========================
// Constants
// ==========================
export * from './constants';

// Names declared in several modules: the explicit export wins.
export type { AuthResponse } from './types';
