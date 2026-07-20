# 🔧 Webpack Module Federation Configuration Guide

This document explains every configuration in the micro-frontend architecture.

## 📚 Table of Contents

1. [Module Federation Overview](#module-federation-overview)
2. [Shell (Host) Configuration](#shell-host-configuration)
3. [Remote Configuration](#remote-configuration)
4. [Shared Dependencies](#shared-dependencies)
5. [Development Server Setup](#development-server-setup)

---

## Module Federation Overview

Module Federation is a Webpack 5 feature that enables:
- **Code Splitting**: Load modules independently
- **Lazy Loading**: Load remotes on-demand
- **Dependency Sharing**: Share libraries across modules
- **Dynamic Imports**: Load remotes at runtime

### Architecture Diagram

```
┌─────────────────────────────────────────┐
│         Shell (Host) - Port 3000        │
│  ┌────────────────────────────────────┐ │
│  │     App Container (Router)         │ │
│  │  ┌──────────────────────────────┐  │ │
│  │  │    ProductsList (Remote)     │  │ │
│  │  │      Port 3001               │  │ │
│  │  └──────────────────────────────┘  │ │
│  │  ┌──────────────────────────────┐  │ │
│  │  │    CartView (Remote)         │  │ │
│  │  │      Port 3002               │  │ │
│  │  └──────────────────────────────┘  │ │
│  │  ┌──────────────────────────────┐  │ │
│  │  │    CheckoutForm (Remote)     │  │ │
│  │  │      Port 3003               │  │ │
│  │  └──────────────────────────────┘  │ │
│  └────────────────────────────────────┘ │
└─────────────────────────────────────────┘
         ↓ Redux Store (Shared) ↓
       Unified State Management
```

---

## Shell (Host) Configuration

### File: `shell/webpack.config.js`

```javascript
new ModuleFederationPlugin({
  name: 'shell',
  filename: 'remoteEntry.js',
  remotes: {
    products: 'products@http://localhost:3001/remoteEntry.js',
    cart: 'cart@http://localhost:3002/remoteEntry.js',
    checkout: 'checkout@http://localhost:3003/remoteEntry.js',
  },
  exposes: {},
  shared: {
    react: { singleton: true, strictVersion: false },
    'react-dom': { singleton: true, strictVersion: false },
    '@reduxjs/toolkit': { singleton: true, strictVersion: false },
    'react-redux': { singleton: true, strictVersion: false },
    'react-router': { singleton: true, strictVersion: false },
    'react-router-dom': { singleton: true, strictVersion: false },
    axios: { singleton: true, strictVersion: false },
  },
})
```

### Configuration Breakdown

#### `name: 'shell'`
- Unique identifier for this federated module
- Used in console logs and debugging
- Cannot contain special characters or spaces

#### `filename: 'remoteEntry.js'`
- Entry point file published by this module
- Other modules load this file to discover exports
- Webpack automatically generates this during build
- Default location: `dist/remoteEntry.js`

#### `remotes: { ... }`
Maps remote applications that this host will consume:

```javascript
remotes: {
  // Syntax: 'moduleName@URL/remoteEntry.js'
  products: 'products@http://localhost:3001/remoteEntry.js',
  cart: 'cart@http://localhost:3002/remoteEntry.js',
  checkout: 'checkout@http://localhost:3003/remoteEntry.js',
}
```

**Usage in Code:**
```javascript
import ProductsList from 'products/ProductsList';
import CartView from 'cart/CartView';
import CheckoutForm from 'checkout/CheckoutForm';
```

#### `exposes: {}`
- Empty because shell is the host
- Hosts typically don't expose components to remotes
- Can be populated if shell needs to share components

#### `shared: { ... }`
Defines libraries shared across all modules:

```javascript
shared: {
  react: {
    singleton: true,         // Only 1 instance app-wide
    requiredVersion: '^19.0.0', // Version requirement
    strictVersion: false,    // Allow minor version mismatch
  },
  'react-dom': {
    singleton: true,
    requiredVersion: '^19.0.0',
    strictVersion: false,
  },
  // ... other shared dependencies
}
```

**Why singleton?**
- React needs single instance for context/hooks
- Redux needs single store instance
- Prevents state duplication
- Reduces bundle size significantly

---

## Remote Configuration

### File: `products/webpack.config.js`

```javascript
new ModuleFederationPlugin({
  name: 'products',
  filename: 'remoteEntry.js',
  exposes: {
    './ProductsList': './src/components/ProductsList.jsx',
    './store': './src/store/index.js',
  },
  remotes: {},  // Products doesn't consume other remotes
  shared: {
    react: { singleton: true, strictVersion: false },
    'react-dom': { singleton: true, strictVersion: false },
    '@reduxjs/toolkit': { singleton: true, strictVersion: false },
    'react-redux': { singleton: true, strictVersion: false },
    axios: { singleton: true, strictVersion: false },
  },
})
```

### Configuration Breakdown

#### `name: 'products'`
- Unique identifier for products module
- Must match host's remote mapping key

#### `exposes: { ... }`
Public API of this module:

```javascript
exposes: {
  // Syntax: './publicPath': './filePath'
  './ProductsList': './src/components/ProductsList.jsx',
  './store': './src/store/index.js',
}
```

**Host Usage:**
```javascript
// Lazy load component from products
import ProductsList from 'products/ProductsList';

// Lazy load store
import { store } from 'products/store';
```

**Why relative paths starting with `./`?**
- Webpack convention for Module Federation
- Prevents name collisions
- Makes public API explicit

#### `remotes: {}`
- Products module doesn't consume other remotes
- Only shell (host) consumes remotes
- Cart and checkout modules same as products

---

## Shared Dependencies

### Singleton Pattern

```javascript
react: {
  singleton: true,           // ✅ Essential
  requiredVersion: '^19.0.0', // ✅ Specifies version
  strictVersion: false,      // ✅ Flexible matching
}
```

#### `singleton: true`
**Effect:**
- Only ONE instance of React loaded
- ALL modules use same React instance
- Hooks, context, state work correctly

**Without singleton:**
```
❌ Two React instances = Multiple virtual DOMs
❌ Context/hooks don't work across remotes
❌ State isolated per module
❌ Large bundle (duplication)
```

#### `requiredVersion: '^19.0.0'`
- Specifies allowed version range
- `^19.0.0` = 19.0.0 to <20.0.0
- Webpack checks compatibility
- Warns if remote's version doesn't match

#### `strictVersion: false`
- Allows minor version flexibility
- `19.0.0` can use `19.1.0` (compatible)
- `19.0.0` CANNOT use `20.0.0` (breaking)
- Enables gradual upgrades

### Shared Dependency Chart

```
┌─────────────────────────────────────────┐
│      Shared Dependencies                │
├─────────────────────────────────────────┤
│ ✅ react (singleton)                     │
│ ✅ react-dom (singleton)                 │
│ ✅ @reduxjs/toolkit (singleton)          │
│ ✅ react-redux (singleton)               │
│ ✅ react-router (singleton)              │
│ ✅ react-router-dom (singleton)          │
│ ✅ axios (singleton)                     │
└─────────────────────────────────────────┘
        ↓
   Shared Bundle Cache
```

---

## Development Server Setup

### File: `shell/webpack.config.js`

```javascript
devServer: {
  port: 3000,
  historyApiFallback: true,  // SPA routing
  hot: true,                 // Hot Module Replacement
  headers: {
    'Access-Control-Allow-Origin': '*',  // CORS
  },
}
```

### Configuration Breakdown

#### `port: 3000`
- Shell runs on port 3000
- Products on 3001, Cart on 3002, Checkout on 3003
- Different ports allow simultaneous development

#### `historyApiFallback: true`
- Redirects 404s to `index.html`
- Enables client-side routing
- React Router can handle all routes

**Example:**
```
GET /products → Webpack 404 → Redirect to index.html
               → React Router → /products page loads
```

#### `hot: true`
- Hot Module Replacement (HMR)
- Updates code without page refresh
- Preserves component state

#### `headers: { 'Access-Control-Allow-Origin': '*' }`
- **CRITICAL for Module Federation**
- Allows cross-origin requests
- Shell on 3000 loads remotes from 3001, 3002, 3003
- Without CORS: **BLOCKED by browser**

**CORS Flow:**
```
Browser (localhost:3000) requests remoteEntry.js
  ↓
Host: localhost:3001
  ↓
Browser checks CORS headers
  ↓
If 'Access-Control-Allow-Origin: *' → ✅ Allowed
If missing → ❌ Blocked (CORS error)
```

---

## Babel Configuration

### File: `.babelrc`

```javascript
module.exports = {
  presets: [
    ['@babel/preset-env', { targets: { browsers: ['last 2 versions', 'ie >= 11'] } }],
    ['@babel/preset-react', { runtime: 'automatic' }],
  ],
};
```

#### `@babel/preset-env`
- Transpiles ES6+ to target browsers
- `targets: { browsers: ['last 2 versions', 'ie >= 11'] }`
- Supports modern browsers + IE11
- Reduces polyfill bloat for modern browsers

#### `@babel/preset-react`
- Handles JSX syntax
- `runtime: 'automatic'` = React 17+ style
- No need to import React in JSX files

**Automatic Runtime (React 17+):**
```javascript
// ✅ No import needed
export default function Component() {
  return <div>Hello</div>;
}

// Babel automatically transforms to:
// import { jsx as _jsx } from 'react/jsx-runtime';
// export default function Component() {
//   return _jsx('div', { children: 'Hello' });
// }
```

---

## ESLint Configuration

### File: `.eslintrc.js`

```javascript
extends: [
  'eslint:recommended',
  'plugin:react/recommended',
  'plugin:react-hooks/recommended',
],
rules: {
  'react/react-in-jsx-scope': 'off',  // Not needed with automatic JSX
  'react/prop-types': 'off',          // Using no TypeScript
  'no-console': 'warn',               // Warn on console.log
},
```

#### `eslint:recommended`
- ESLint's standard rules
- Catches common JavaScript errors
- Safe defaults

#### `plugin:react/recommended`
- React-specific linting
- Warns on missing key props
- Detects lifecycle issues

#### `plugin:react-hooks/recommended`
- React Hooks best practices
- Enforces dependency arrays
- Warns on hook misuse

#### Custom Rules
```javascript
'react/react-in-jsx-scope': 'off'
// ✅ Don't require React import (automatic JSX)

'react/prop-types': 'off'
// ✅ Skip prop-types (using vanilla JS, not TypeScript)

'no-console': 'warn'
// ⚠️ Warn if console.log left in code
```

---

## Prettier Configuration

### File: `.prettierrc`

```json
{
  "semi": true,              // Add semicolons
  "singleQuote": true,       // Use single quotes
  "printWidth": 80,          // Line length
  "tabWidth": 2,             // 2-space indent
  "useTabs": false,          // Use spaces
  "trailingComma": "es5",    // Trailing commas
  "arrowParens": "always",   // Always wrap arrow params
  "bracketSpacing": true,    // Spacing in objects
  "jsxSingleQuote": false,   // Double quotes in JSX
  "jsxBracketSameLine": false // JSX /> on new line
}
```

#### Formatting Examples

```javascript
// Before
const x = "hello"
const add = (a,b) => a+b
const obj = {name:"John",age:30}

// After (Prettier)
const x = 'hello';
const add = (a, b) => a + b;
const obj = { name: 'John', age: 30 };
```

---

## Environment Variables

### File: `.env.development`

```
REACT_APP_API_URL=http://localhost:4000
REACT_APP_ENVIRONMENT=development
```

### File: `.env.production`

```
REACT_APP_API_URL=https://api.example.com
REACT_APP_ENVIRONMENT=production
```

### Usage in Code

```javascript
// components/api.js
const API_URL = process.env.REACT_APP_API_URL;

fetch(`${API_URL}/products`)
  .then(res => res.json())
  .then(data => console.log(data));
```

**Why prefix with `REACT_APP_`?**
- Create React App convention
- Only `REACT_APP_*` variables exposed to browser
- Security: prevent leaking secrets

---

## CSS Modules

### File Structure

```
src/
├── styles/
│   ├── App.module.css          # Component-scoped styles
│   ├── Button.module.css
│   └── global.css              # Global styles
```

### Usage

```javascript
// ProductsList.jsx
import styles from '@/styles/ProductsList.module.css';

export default function ProductsList() {
  return <div className={styles.container}>Products</div>;
}
```

```css
/* ProductsList.module.css */
.container {
  padding: 20px;
  border: 1px solid #ccc;
}
```

**CSS Modules Benefit:**
```
Generated: .container__lk4j9 { ... }
           (Unique class name)
           
✅ No naming conflicts
✅ Scoped to component
✅ Tree-shake unused styles
```

---

## Absolute Imports

### Configuration in `webpack.config.js`

```javascript
resolve: {
  alias: {
    '@': path.resolve(__dirname, 'src'),
  },
}
```

### Before (Relative Imports)

```javascript
import Component from '../../../components/Component';
import store from '../../store/index';
import { API_URL } from '../../constants';
```

### After (Absolute Imports)

```javascript
import Component from '@/components/Component';
import store from '@/store/index';
import { API_URL } from '@/constants';
```

**Benefits:**
- ✅ Easier refactoring (move files without updating imports)
- ✅ Cleaner code
- ✅ IDE auto-completion works better

---

## Production Build

### Build Process

```bash
npm run build
```

**What happens:**

1. **Webpack bundles** all modules
2. **Shared dependencies** extracted to common chunk
3. **Remotes** get separate bundles
4. **remoteEntry.js** generated for each remote
5. **dist/** folder contains production-ready code

### Output Structure

```
shell/dist/
├── index.html
├── remoteEntry.js
├── main.[hash].js       # Shell main bundle
└── ...

products/dist/
├── remoteEntry.js      # Remote entry point
├── [name].[hash].js    # Module bundles
└── ...
```

### Deployment

- **Shell**: Deploy to main domain (example.com)
- **Remotes**: Deploy to CDN or separate servers
- **Update URLs** in shell's webpack config with production URLs

---

## Troubleshooting

### Issue: CORS Error Loading Remote

```
Access to XMLHttpRequest blocked by CORS policy
```

**Solution:** Add CORS header to dev server
```javascript
devServer: {
  headers: {
    'Access-Control-Allow-Origin': '*',
  },
}
```

### Issue: Duplicate React Instances

```
Error: react_dev_tools: Duplicate instances of React detected
```

**Solution:** Ensure `singleton: true` in shared dependencies

### Issue: Module Not Found

```
Error: module federation plugin has no remote named "products"
```

**Solution:** Check remote URL is correct and server is running

---

## Summary Checklist

✅ Webpack 5 Module Federation configured  
✅ Shell as host, Products/Cart/Checkout as remotes  
✅ Singleton dependencies (React, Redux)  
✅ CORS headers enabled for cross-origin loading  
✅ Babel for ES6+ and JSX transpilation  
✅ ESLint for code quality  
✅ Prettier for formatting  
✅ CSS Modules for component scoping  
✅ Absolute imports (@/ alias)  
✅ Environment files (.env.development/.env.production)  

---

**Ready to implement features!** 🚀
