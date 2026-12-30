/**
 * Global Polyfills
 *
 * This file provides polyfills for missing globals in React Native.
 * Must be imported before any other code.
 */

// ============================================================================
// CRITICAL: Import order matters - these must be first
// ============================================================================

// 1. Random values polyfill (required for crypto operations)
import 'react-native-get-random-values';

// 2. TextEncoder/TextDecoder polyfill (required for text encoding)
import { TextEncoder, TextDecoder } from 'fast-text-encoding';

if (typeof global.TextEncoder === 'undefined') {
  global.TextEncoder = TextEncoder;
}

if (typeof global.TextDecoder === 'undefined') {
  global.TextDecoder = TextDecoder;
}

// ============================================================================
// SharedArrayBuffer Polyfill
// ============================================================================

// Polyfill SharedArrayBuffer if not available
// Required for react-native-reanimated worklets
if (typeof globalThis !== 'undefined' && typeof globalThis.SharedArrayBuffer === 'undefined') {
  const sharedArrayBufferBrand = Symbol('SharedArrayBufferPolyfill');
  const byteLengthDescriptor = Object.getOwnPropertyDescriptor(
    ArrayBuffer.prototype,
    'byteLength'
  );

  // Create a SharedArrayBuffer polyfill that satisfies webidl-conversions.
  function SharedArrayBufferPolyfill(length) {
    const buffer = new ArrayBuffer(length);

    Object.defineProperty(buffer, sharedArrayBufferBrand, { value: true });
    Object.defineProperty(buffer, '__sabByteLength', {
      value: Number(length) || 0,
      writable: false,
      enumerable: false,
    });

    if (typeof Object.setPrototypeOf === 'function') {
      Object.setPrototypeOf(buffer, SharedArrayBufferPolyfill.prototype);
    } else if ('__proto__' in buffer) {
      buffer.__proto__ = SharedArrayBufferPolyfill.prototype;
    }

    return buffer;
  }

  SharedArrayBufferPolyfill.prototype = Object.create(ArrayBuffer.prototype);
  SharedArrayBufferPolyfill.prototype.constructor = SharedArrayBufferPolyfill;

  const byteLengthGetter =
    byteLengthDescriptor && typeof byteLengthDescriptor.get === 'function'
      ? function () {
          if (!this || this[sharedArrayBufferBrand] !== true) {
            throw new TypeError('Not a SharedArrayBuffer');
          }
          return byteLengthDescriptor.get.call(this);
        }
      : function () {
          if (!this || this[sharedArrayBufferBrand] !== true) {
            throw new TypeError('Not a SharedArrayBuffer');
          }
          return this.__sabByteLength;
        };

  Object.defineProperty(SharedArrayBufferPolyfill.prototype, 'byteLength', {
    configurable: true,
    enumerable: false,
    get: byteLengthGetter,
  });

  // webidl-conversions expects these accessors to exist on the prototype.
  Object.defineProperty(SharedArrayBufferPolyfill.prototype, 'growable', {
    configurable: true,
    enumerable: false,
    get() {
      if (!this || this[sharedArrayBufferBrand] !== true) {
        throw new TypeError('Not a SharedArrayBuffer');
      }
      return false;
    },
  });

  Object.defineProperty(SharedArrayBufferPolyfill.prototype, 'resizable', {
    configurable: true,
    enumerable: false,
    get() {
      if (!this || this[sharedArrayBufferBrand] !== true) {
        throw new TypeError('Not a SharedArrayBuffer');
      }
      return false;
    },
  });

  Object.defineProperty(SharedArrayBufferPolyfill.prototype, Symbol.toStringTag, {
    configurable: true,
    value: 'SharedArrayBuffer',
  });

  globalThis.SharedArrayBuffer = SharedArrayBufferPolyfill;
  if (typeof global !== 'undefined') {
    global.SharedArrayBuffer = SharedArrayBufferPolyfill;
  }
}

if (typeof ArrayBuffer !== 'undefined') {
  const resizableDescriptor = Object.getOwnPropertyDescriptor(
    ArrayBuffer.prototype,
    'resizable'
  );
  if (!resizableDescriptor) {
    Object.defineProperty(ArrayBuffer.prototype, 'resizable', {
      configurable: true,
      enumerable: false,
      get() {
        return false;
      },
    });
  }
}

if (typeof String.prototype.toWellFormed !== 'function') {
  Object.defineProperty(String.prototype, 'toWellFormed', {
    configurable: true,
    enumerable: false,
    writable: true,
    value: function toWellFormed() {
      return String(this);
    },
  });
}

// Polyfill for other potential missing globals
if (typeof global.performance === 'undefined') {
  global.performance = {
    now: () => Date.now(),
  };
}
