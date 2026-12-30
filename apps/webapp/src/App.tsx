import { Routes, Route } from 'react-router-dom';
import { colors, typography, spacing } from '@signature/ui/theme/web';
import HomePage from './pages/HomePage';
import SignaturesPage from './pages/SignaturesPage';
import NotFoundPage from './pages/NotFoundPage';

function App() {
  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: colors.surface.background,
        color: colors.text.primary,
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      <header
        style={{
          backgroundColor: colors.brand.primary,
          color: '#fff',
          padding: `${spacing.md}px ${spacing.lg}px`,
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        }}
      >
        <h1
          style={{
            margin: 0,
            fontSize: typography.displayM.fontSize,
            fontWeight: typography.displayM.fontWeight,
          }}
        >
          SignatureApp
        </h1>
        <p style={{ margin: `${spacing.xs}px 0 0`, opacity: 0.9 }}>
          Application Web - Monorepo
        </p>
      </header>

      <main style={{ padding: `${spacing.xl}px ${spacing.lg}px` }}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/signatures" element={<SignaturesPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <footer
        style={{
          textAlign: 'center',
          padding: `${spacing.lg}px`,
          marginTop: `${spacing.xxl}px`,
          borderTop: `1px solid ${colors.surface.backgroundShade}`,
          color: colors.text.secondary,
          fontSize: typography.caption.fontSize,
        }}
      >
        <p>SignatureApp Web © 2025 - Built with React + Vite</p>
      </footer>
    </div>
  );
}

export default App;
