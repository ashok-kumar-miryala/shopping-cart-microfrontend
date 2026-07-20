# Shopping Cart Micro Frontend Architecture

A production-ready shopping cart application built with **React 19**, **Redux Toolkit**, and **Webpack 5 Module Federation**.

## 🏗️ Architecture Overview

This project uses **Micro Frontend (MFE)** architecture with the following modules:

- **Shell (Host)**: Main application container on port **3000**
- **Products (Remote)**: Product listing module on port **3001**
- **Cart (Remote)**: Shopping cart module on port **3002**
- **Checkout (Remote)**: Checkout flow module on port **3003**
- **Shared**: Common utilities, stores, and configurations

## 🚀 Tech Stack

- **React 19** - UI library
- **Redux Toolkit** - State management
- **React Router v6** - Routing
- **Webpack 5 Module Federation** - MFE orchestration
- **Babel 7** - JavaScript transpiler
- **Axios** - HTTP client
- **CSS Modules** - Component scoping
- **ESLint** - Code linting
- **Prettier** - Code formatting

## 📁 Project Structure

```
shopping-cart-mf/
├── shell/                    # Host application
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── store/           # Redux store
│   │   ├── pages/           # Page components
│   │   ├── utils/           # Utility functions
│   │   ├── styles/          # Global styles
│   │   ├── App.jsx
│   │   └── index.js
│   ├── webpack.config.js    # Module Federation host config
│   ├── .babelrc             # Babel configuration
│   ├── .eslintrc.js         # ESLint configuration
│   ├── .prettierrc           # Prettier configuration
│   ├── .env.development
│   ├── .env.production
│   └── package.json
│
├── products/                # Products remote module
│   ├── src/
│   │   ├── components/
│   │   │   └── ProductsList.jsx  # Exposed component
│   │   ├── store/
│   │   │   └── index.js          # Exposed store
│   │   ├── pages/
│   │   ├── utils/
│   │   ├── styles/
│   │   └── index.js
│   ├── webpack.config.js    # Module Federation remote config
│   ├── .babelrc
│   ├── .eslintrc.js
│   ├── .prettierrc
│   ├── .env.development
│   ├── .env.production
│   └── package.json
│
├── cart/                    # Cart remote module
│   ├── src/
│   │   ├── components/
│   │   │   └── CartView.jsx      # Exposed component
│   │   ├── store/
│   │   │   └── index.js          # Exposed store
│   │   ├── pages/
│   │   ├── utils/
│   │   ├── styles/
│   │   └── index.js
│   ├── webpack.config.js    # Module Federation remote config
│   ├── .babelrc
│   ├── .eslintrc.js
│   ├── .prettierrc
│   ├── .env.development
│   ├── .env.production
│   └── package.json
│
├── checkout/                # Checkout remote module
│   ├── src/
│   │   ├── components/
│   │   │   └── CheckoutForm.jsx  # Exposed component
│   │   ├── store/
│   │   │   └── index.js          # Exposed store
│   │   ├── pages/
│   │   ├── utils/
│   │   ├── styles/
│   │   └── index.js
│   ├── webpack.config.js    # Module Federation remote config
│   ├── .babelrc
│   ├── .eslintrc.js
│   ├── .prettierrc
│   ├── .env.development
│   ├── .env.production
│   └── package.json
│
├── shared/                  # Shared module
│   ├── src/
│   │   ├── store/           # Shared Redux store
│   │   ├── utils/           # Shared utilities
│   │   ├── hooks/           # Shared custom hooks
│   │   ├── constants/       # Shared constants
│   │   ├── api/             # API client
│   │   └── index.js         # Entry point
│   ├── webpack.config.js
│   ├── .babelrc
│   ├── .eslintrc.js
│   ├── .prettierrc
│   └── package.json
│
└── package.json            # Root workspace configuration
```

## 🔧 Webpack Module Federation Configuration

### Shell (Host) - `shell/webpack.config.js`

```javascript
new ModuleFederationPlugin({
  name: 'shell',
  filename: 'remoteEntry.js',
  remotes: {
    products: 'products@http://localhost:3001/remoteEntry.js',
    cart: 'cart@http://localhost:3002/remoteEntry.js',
    checkout: 'checkout@http://localhost:3003/remoteEntry.js',
  },
  shared: {
    react: { singleton: true },
    'react-dom': { singleton: true },
    '@reduxjs/toolkit': { singleton: true },
    'react-redux': { singleton: true },
  },
})
```

**Key Configurations:**
- **remotes**: Map of remote modules host will consume
- **singleton: true**: Ensures only one instance of libraries across all modules
- **strictVersion: false**: Allows flexibility in version matching

### Products Remote - `products/webpack.config.js`

```javascript
new ModuleFederationPlugin({
  name: 'products',
  filename: 'remoteEntry.js',
  exposes: {
    './ProductsList': './src/components/ProductsList.jsx',
    './store': './src/store/index.js',
  },
  shared: {
    // Same shared dependencies as host
  },
})
```

**Key Configurations:**
- **exposes**: Components/modules available to host and other remotes
- **./ProductsList**: Lazy-loaded component
- **./store**: Redux store for this module

### Cart & Checkout Remotes

Similar to Products with their own exposed components and store.

## 🎯 Shared Dependencies Strategy

All modules share the same versions of critical libraries:

- **react/react-dom**: Single instance (singleton)
- **@reduxjs/toolkit/react-redux**: Unified state management
- **react-router/react-router-dom**: Consistent routing
- **axios**: Shared HTTP client

**Benefits:**
- ✅ Reduced bundle size (no duplication)
- ✅ Unified state across modules
- ✅ Consistent UI library versions
- ✅ Easier version upgrades

## 🌍 Environment Configuration

Each module has `.env` files for different environments:

### Development (`*.env.development`)
```
REACT_APP_API_URL=http://localhost:4000
REACT_APP_ENVIRONMENT=development
```

### Production (`*.env.production`)
```
REACT_APP_API_URL=https://api.example.com
REACT_APP_ENVIRONMENT=production
```

## 📦 npm Scripts

### Root Level
```bash
npm run dev           # Start shell (host) on port 3000
npm run dev:shell    # Start shell on port 3000
npm run dev:products # Start products on port 3001
npm run dev:cart     # Start cart on port 3002
npm run dev:checkout # Start checkout on port 3003
npm run build        # Build all modules
npm run lint         # Lint all modules
npm run format       # Format all modules
```

### Individual Module
```bash
cd shell && npm run dev    # Start shell dev server
cd shell && npm run build  # Build shell
```

## 🛠️ Configuration Explanations

### Babel (`.babelrc`)
- **@babel/preset-env**: Transpiles ES6+ to target browsers
- **@babel/preset-react**: Handles JSX syntax
- **modules: false**: Lets webpack handle module resolution
- **runtime: automatic**: React 17+ automatic JSX transform

### ESLint (`.eslintrc.js`)
- **eslint:recommended**: Standard ESLint rules
- **plugin:react/recommended**: React-specific rules
- **plugin:react-hooks/recommended**: React Hooks best practices
- **react/react-in-jsx-scope**: Disabled (React 17+ automatic JSX)

### Prettier (`.prettierrc`)
- **semi**: Add semicolons
- **singleQuote**: Use single quotes
- **tabWidth: 2**: 2-space indentation
- **printWidth: 80**: Line length limit
- **trailingComma**: Add trailing commas for ES5 compatibility

### CSS Modules
- `.module.css` files are treated as modules
- Other `.css` files are global styles

### Absolute Imports
```javascript
alias: {
  '@': path.resolve(__dirname, 'src'),
}
```
Allows imports like: `import Component from '@/components/Comp'`

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
npm run install-all
```

### 2. Start Development Servers (in separate terminals)
```bash
# Terminal 1 - Shell (Host)
npm run dev:shell

# Terminal 2 - Products
npm run dev:products

# Terminal 3 - Cart
npm run dev:cart

# Terminal 4 - Checkout
npm run dev:checkout
```

### 3. Access Applications
- **Shell**: http://localhost:3000
- **Products**: http://localhost:3001
- **Cart**: http://localhost:3002
- **Checkout**: http://localhost:3003

## 📝 Lazy Loading Remotes

Remotes are lazy-loaded dynamically:

```javascript
import { lazy, Suspense } from 'react';

const ProductsList = lazy(() => import('products/ProductsList'));

export default function App() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ProductsList />
    </Suspense>
  );
}
```

## 🔒 Security Best Practices

1. **Cross-Origin Headers**: Dev servers configured with CORS headers
2. **Environment Variables**: API URLs in `.env` files
3. **Singleton Pattern**: Prevents version conflicts
4. **Module Isolation**: Each module has isolated scope

## 🎓 Learning Resources

- [Webpack Module Federation](https://webpack.js.org/concepts/module-federation/)
- [React 19 Docs](https://react.dev)
- [Redux Toolkit](https://redux-toolkit.js.org)
- [React Router v6](https://reactrouter.com)

## 📄 License

MIT

---

**Next Steps**: Implement Redux store, API integration, and feature components.
