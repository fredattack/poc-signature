import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { colors, spacing } from '@signature/ui/theme/web';
import Hero from './components/Hero';
import Features from './components/Features';
import CTA from './components/CTA';
import Footer from './components/Footer';
import ComponentsShowcase from './pages/ComponentsShowcase';

const LandingPage = () => {
  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: colors.surface.background,
        color: colors.text.primary,
      }}
    >
      <Hero />
      <Features />
      <CTA />
      <Footer />
    </div>
  );
};

const Navigation = () => {
  const navStyles: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.surface.card,
    borderBottom: `1px solid ${colors.surface.backgroundShade}`,
    padding: `${spacing.md}px ${spacing.xl}px`,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 1000,
    boxShadow: '0 2px 4px rgba(138, 154, 91, 0.05)',
  };

  const linkStyles: React.CSSProperties = {
    color: colors.brand.primary,
    textDecoration: 'none',
    fontWeight: 600,
    marginLeft: spacing.lg,
  };

  return (
    <nav style={navStyles}>
      <Link to="/" style={{ ...linkStyles, marginLeft: 0, fontSize: '18px' }}>
        SignatureApp
      </Link>
      <div>
        <Link to="/" style={linkStyles}>
          Home
        </Link>
        <Link to="/components-showcase" style={linkStyles}>
          Components
        </Link>
      </div>
    </nav>
  );
};

function App() {
  return (
    <BrowserRouter>
      <Navigation />
      <div style={{ paddingTop: '70px' }}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/components-showcase" element={<ComponentsShowcase />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
