# Shared Library Documentation

## Overview

The shared library is the **single source of truth** for all utilities, services, and configurations used across the micro-frontends. It ensures consistency, prevents code duplication, and enables seamless communication between modules.

## Architecture

```
shared/
├── src/
│   ├── api/                    # API layer
│   │   ├── client.js          # Axios instance with interceptors
│   │   ├── endpoints.js       # Centralized API routes
│   │   ├── services.js        # Business logic services
│   │   └── index.js           # API exports
│   ├── store/                 # Redux setup
│   │   ├── configureStore.js  # Redux store initialization
│   │   ├── reduxUtils.js      # Helper functions
│   │   └── index.js           # Store exports
│   ├── constants/             # Global constants
│   │   └── index.js           # All constants
│   ├── hooks/                 # Custom React hooks
│   │   └── index.js           # Hook implementations
│   ├── components/            # Shared React components
│   │   ├── ErrorBoundary.jsx  # Error boundary
│   │   ├── Loader.jsx         # Loading indicators
│   │   └── index.js           # Component exports
│   ├── utils/                 # Utility functions
│   │   └── index.js           # Utility implementations
│   ├── middleware/            # Redux middleware
│   │   └── index.js           # Middleware implementations
│   └── index.js               # Main export
├── package.json
└── README.md
```

## Modules Explained

### 1. API Layer (`api/`)

#### `client.js` - Axios Instance
```javascript
import { apiClient } from '@shared';

// Automatically handles:
// - Request interceptor: adds Authorization header
// - Response interceptor: handles 401 errors, token refresh
// - Base URL configuration
// - Timeout settings
```

**Why shared?**
- **Centralized Configuration**: All modules use same base URL, timeouts, headers
- **Auth Management**: Single place to manage authentication tokens
- **Error Handling**: Global error interceptor catches and handles errors consistently
- **Prevents Duplication**: No need to create Axios instance in each module

#### `endpoints.js` - API Routes
```javascript
import { apiEndpoints } from '@shared';

apiEndpoints.GET_PRODUCTS        // /api/v1/products
apiEndpoints.GET_BY_ID(123)      // /api/v1/products/123
apiEndpoints.ADD_TO_CART         // /api/v1/cart/items
```

**Why shared?**
- **No Magic Strings**: All API endpoints defined once
- **Easy Updates**: Change endpoint in one place, applies everywhere
- **Type Safety Foundation**: Easier to add TypeScript later
- **Documentation**: Clear list of all API endpoints

#### `services.js` - Business Logic
```javascript
import { productService, cartService } from '@shared';

// Service methods handle:
// - API calls via apiClient
// - Error handling
// - Data transformation
// - Loading states

const products = await productService.getAllProducts();
const cartItems = await cartService.getCart();
```

**Why shared?**
- **Business Logic Abstraction**: Components don't call API directly
- **Encapsulation**: Easy to mock for testing
- **Reusability**: All modules call same service
- **Maintainability**: Update logic in one place

### 2. Redux Store (`store/`)

#### `configureStore.js` - Store Initialization
```javascript
import { store, configureStore } from '@shared';

// Singleton Redux store shared by all modules
// All reducers eventually connect to this store
```

**Why shared?**
- **State Consistency**: All modules read/write to same store
- **Prevents State Fragmentation**: No duplicate store instances
- **Middleware Centralization**: Logger, error tracking in one place
- **DevTools Integration**: Debug state across all modules

#### `reduxUtils.js` - Helper Functions
```javascript
import { createErrorPayload, createLoadingState } from '@shared';

// Utilities used by reducers in each module:
const errorPayload = createErrorPayload(error);
const loadingState = createLoadingState();
```

**Why shared?**
- **Consistent Patterns**: All reducers use same helper functions
- **Reduces Boilerplate**: No need to replicate error/loading logic
- **Persistence Support**: Central place for localStorage management

### 3. Constants (`constants/`)

```javascript
import { 
  ROUTES, 
  STORAGE_KEYS, 
  HTTP_STATUS, 
  ERROR_MESSAGES,
  API_URL,
} from '@shared';

// Use constants instead of magic strings:
localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
if (status === HTTP_STATUS.UNAUTHORIZED) { /* */ }
navigate(ROUTES.CHECKOUT);
```

**Why shared?**
- **No Magic Strings**: Code is clearer and less error-prone
- **Single Source of Truth**: Change once, applies everywhere
- **Maintainability**: Easy to find/update values
- **Consistency**: All modules use same values
- **Performance**: Constants are inlined during build

### 4. Custom Hooks (`hooks/`)

#### `useFetch` - Data Fetching
```javascript
import { useFetch } from '@shared';

const { data, loading, error } = useFetch(() => 
  productService.getAllProducts()
);
```

**Why shared?**
- **Reduces Boilerplate**: No useState/useEffect needed in components
- **Consistent Loading/Error Handling**: All modules handle states same way
- **Reusable**: Used across products, cart, checkout modules
- **Easier Testing**: Hook can be mocked

#### `useCart` - Cart Operations
```javascript
import { useCart } from '@shared';

const { addItem, removeItem, updateQuantity } = useCart();
```

**Why shared?**
- **Centralized Cart Logic**: Single implementation across modules
- **State Consistency**: All modules update cart same way
- **Integration**: Works with shared cartService

#### `useAuth` - Authentication
```javascript
import { useAuth } from '@shared';

const { isAuthenticated, user, login, logout } = useAuth();
```

**Why shared?**
- **Single Auth Implementation**: No duplication
- **Token Management**: Centralized token refresh
- **State Sharing**: All modules see same auth state

#### `useLocalStorage` - Persistent State
```javascript
import { useLocalStorage } from '@shared';

const [value, setValue] = useLocalStorage('key', defaultValue);
```

**Why shared?**
- **Standard Pattern**: All modules persist state consistently
- **Storage Management**: Single place to manage localStorage

#### `useDebounce` - Input Debouncing
```javascript
import { useDebounce } from '@shared';

const debouncedValue = useDebounce(searchInput, 300);
```

**Why shared?**
- **Common Pattern**: Search, filters, validation need debouncing
- **Performance**: Prevents excessive API calls
- **Consistency**: Same debounce timing everywhere

#### `usePrevious` - Track Previous Value
```javascript
import { usePrevious } from '@shared';

const prevValue = usePrevious(currentValue);
```

**Why shared?**
- **Comparison Logic**: Detect when value changes
- **Common Use Case**: Needed for analytics, animations

### 5. Components (`components/`)

#### `ErrorBoundary` - Error Catching
```javascript
import { ErrorBoundary } from '@shared';

<ErrorBoundary>
  <ProductsList />
</ErrorBoundary>
```

**Why shared?**
- **Crash Prevention**: Catches errors in any module
- **Consistent Error UI**: Same error display everywhere
- **Graceful Fallback**: Better than white screen of death
- **Development Helpers**: Shows error details in dev mode

#### `Loader` - Loading Indicator
```javascript
import { Loader, SkeletonLoader } from '@shared';

{loading ? <Loader /> : <Content />}
{loading ? <SkeletonLoader count={3} /> : <Items />}
```

**Why shared?**
- **Consistent UI**: All modules use same loading spinner
- **Smaller Bundle**: Shared loader not duplicated
- **Accessibility**: Proper ARIA labels and animation
- **Variants**: Supports different sizes and messages

### 6. Utilities (`utils/`)

```javascript
import {
  formatCurrency,      // $1,234.56
  formatDate,          // 01/15/2024
  isValidEmail,        // true/false
  truncate,            // "Long text..."
  sortBy,              // Sort arrays
  groupBy,             // Group arrays
  deepClone,           // Clone objects
} from '@shared';
```

**Why shared?**
- **DRY Principle**: Common operations written once
- **Consistency**: All modules format currency same way
- **Testability**: Utilities can be thoroughly tested
- **Maintenance**: Fix bugs in one place
- **Performance**: Utilities are optimized functions

### 7. Middleware (`middleware/`)

#### `loggerMiddleware` - Redux Logging
```javascript
// Logs all Redux actions and state changes
// Development only - helps debug state issues
```

#### `errorTrackingMiddleware` - Error Capture
```javascript
// Catches errors and sends to error service (Sentry, etc.)
// Centralized error tracking
```

#### `apiMiddleware` - API State
```javascript
// Tracks API requests/responses
// Updates global loading state
```

**Why shared?**
- **Unified Logging**: Debug across all modules
- **Centralized Tracking**: Single error service integration
- **Consistent Debugging**: All modules use same tools

## Data Flow Architecture

### Request Flow
```
Component
    ↓
Custom Hook (useFetch, useCart)
    ↓
Service (productService, cartService)
    ↓
API Client (apiClient with auth)
    ↓
Axios (with interceptors)
    ↓
HTTP Request to Backend
    ↓
Response Interceptor
    ↓
Service processes response
    ↓
Hook updates state
    ↓
Component re-renders
```

### State Management Flow
```
Component dispatches action
    ↓
Redux reducer processes action
    ↓
State updates in shared store
    ↓
All connected components re-render
    ↓
Each module sees same state
```

### Error Handling Flow
```
Error occurs in component
    ↓
Error Boundary catches
    ↓
Error Tracking Middleware logs
    ↓
User sees error message
    ↓
Error service (Sentry) notified
```

## Integration Examples

### Example 1: Product List Component (Products Module)
```javascript
import React from 'react';
import {
  useFetch,
  productService,
  ErrorBoundary,
  Loader,
  formatCurrency,
  ROUTES,
} from '@shared';

export default function ProductsList() {
  const { data: products, loading, error } = useFetch(
    () => productService.getAllProducts()
  );

  if (loading) return <Loader message="Loading products..." />;
  if (error) return <div>Error: {error}</div>;

  return (
    <ErrorBoundary>
      <div>
        {products.map(product => (
          <div key={product.id}>
            <h3>{product.name}</h3>
            <p>{formatCurrency(product.price)}</p>
          </div>
        ))}
      </div>
    </ErrorBoundary>
  );
}
```

### Example 2: Cart Operations (Cart Module)
```javascript
import { useCart, Loader } from '@shared';

export default function CartSummary() {
  const { items, total, addItem, removeItem } = useCart();

  return (
    <div>
      {items.map(item => (
        <div key={item.id}>
          {item.name} - {formatCurrency(item.price)}
          <button onClick={() => removeItem(item.id)}>Remove</button>
        </div>
      ))}
      <p>Total: {formatCurrency(total)}</p>
    </div>
  );
}
```

### Example 3: Form Validation (Checkout Module)
```javascript
import { isValidEmail, isValidPassword, useLocalStorage } from '@shared';

export default function CheckoutForm() {
  const [email, setEmail] = useLocalStorage('email', '');
  const emailError = email && !isValidEmail(email);

  return (
    <input
      value={email}
      onChange={e => setEmail(e.target.value)}
      style={{ border: emailError ? '2px solid red' : '1px solid gray' }}
    />
  );
}
```

## Best Practices

### ✅ DO

1. **Import from shared**: All utilities come from shared library
   ```javascript
   import { apiClient, formatCurrency } from '@shared';
   ```

2. **Use services for API calls**: Never call axios directly
   ```javascript
   const data = await productService.getAll();
   ```

3. **Use custom hooks**: Reduce boilerplate in components
   ```javascript
   const { data, loading } = useFetch(...);
   ```

4. **Use constants**: No magic strings
   ```javascript
   navigate(ROUTES.CHECKOUT);
   ```

5. **Wrap with ErrorBoundary**: Prevent crashes
   ```javascript
   <ErrorBoundary><Component /></ErrorBoundary>
   ```

### ❌ DON'T

1. **Don't create new Axios instance**: Use shared apiClient
   ```javascript
   // ❌ Wrong
   const axios = require('axios');
   
   // ✅ Right
   import { apiClient } from '@shared';
   ```

2. **Don't hardcode API endpoints**: Use constants
   ```javascript
   // ❌ Wrong
   fetch('/api/v1/products')
   
   // ✅ Right
   apiClient.get(apiEndpoints.GET_PRODUCTS)
   ```

3. **Don't duplicate state**: Use shared Redux store
   ```javascript
   // ❌ Wrong - each module creates own cart state
   const [cart, setCart] = useState([]);
   
   // ✅ Right - all modules use shared store
   const cart = useSelector(state => state.cart);
   ```

4. **Don't create multiple stores**: Use configureStore
   ```javascript
   // ❌ Wrong - creates duplicate store
   const store = configureStore({ reducer: {} });
   
   // ✅ Right - use shared singleton store
   import { store } from '@shared';
   ```

## Performance Optimization

### Code Splitting
- Shared library is loaded once and shared
- Each remote module doesn't duplicate shared code
- Reduces overall bundle size

### Caching
- API responses can be cached in services
- Reduces redundant API calls

### Memoization
- Custom hooks can memoize heavy computations
- useFetch caches identical requests

## Testing

### Mocking Services
```javascript
// In test setup
jest.mock('@shared', () => ({
  productService: {
    getAllProducts: jest.fn(() => Promise.resolve([...])),
  },
}));
```

### Testing Components
```javascript
import { renderHook, act } from '@testing-library/react';
import { useFetch } from '@shared';

test('useFetch loads data', async () => {
  const { result } = renderHook(() => useFetch(mockFetch));
  
  await act(async () => {
    // Wait for fetch
  });
  
  expect(result.current.data).toBeDefined();
});
```

## Future Enhancements

1. **TypeScript Migration**: Add type definitions for all utilities
2. **Error Service Integration**: Connect with Sentry/Rollbar
3. **Internationalization**: i18n constants and utilities
4. **Analytics**: Tracking middleware
5. **Caching Strategy**: Service worker, Redis integration
6. **Authentication**: OAuth 2.0, JWT refresh token rotation
7. **Testing Library**: More hooks and utilities for testing

## Troubleshooting

### Issue: Module not found error
```javascript
// ❌ Wrong
import { useFetch } from './shared';

// ✅ Right
import { useFetch } from '@shared';
```

### Issue: Redux store not syncing across modules
- Ensure all modules import `store` from shared
- Don't create new store instances

### Issue: API calls using different base URLs
- Verify all modules import `apiClient` from shared
- Check `apiEndpoints` are being used

### Issue: Circular dependency
- Keep shared library isolated
- Shared should not import from individual modules

## Summary

The shared library is essential for:
- **Consistency**: Same patterns everywhere
- **Maintainability**: Fix bugs once, applies globally
- **Performance**: No code duplication
- **Scalability**: Easy to add new micro-frontends
- **Testing**: Services and utilities are mockable
- **Debugging**: Centralized logging and error tracking
