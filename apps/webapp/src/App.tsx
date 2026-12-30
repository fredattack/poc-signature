import { Link, Route, Routes } from 'react-router-dom';
import { colors, outline, spacing, typography } from '@signature/ui/theme/web';
import HomePage from './pages/HomePage';
import SignaturesPage from './pages/SignaturesPage';
import NotFoundPage from './pages/NotFoundPage';

function App() {
  return (
    <div
      style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}
    >
      <header
        className="sa-on-dark"
        style={{
          backgroundColor: colors.brand.primary,
          borderBottom: outline.thick,
          color: colors.text.inverse,
          padding: `${spacing.sm}px ${spacing.md}px`,
        }}
      >
        <Link to="/" className="sa-link" style={typography.displayM}>
          SignatureApp
        </Link>
      </header>

      <main
        style={{
          flex: 1,
          margin: '0 auto',
          maxWidth: 1120,
          padding: `${spacing.xl}px ${spacing.md}px`,
          width: '100%',
        }}
      >
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/signatures" element={<SignaturesPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <footer
        style={{
          ...typography.caption,
          color: colors.text.secondary,
          padding: spacing.md,
          textAlign: 'center',
        }}
      >
        SignatureApp Web © 2025
      </footer>
    </div>
  );
}

export default App;
