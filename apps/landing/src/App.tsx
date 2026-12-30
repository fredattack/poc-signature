import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { colors, outline, spacing, typography } from '@signature/ui/theme/web';
import Hero from './components/Hero';
import Features from './components/Features';
import CTA from './components/CTA';
import Footer from './components/Footer';
import ComponentsShowcase from './pages/ComponentsShowcase';

const LandingPage = () => (
  <>
    <Hero />
    <Features />
    <CTA />
    <Footer />
  </>
);

const Navigation = () => (
  <nav
    style={{
      alignItems: 'center',
      backgroundColor: colors.surface.card,
      borderBottom: outline.thin,
      display: 'flex',
      flexWrap: 'wrap',
      gap: `${spacing.xs}px ${spacing.sm}px`,
      justifyContent: 'space-between',
      padding: `${spacing.sm}px ${spacing.md}px`,
      position: 'sticky',
      top: 0,
      zIndex: 1000,
    }}
  >
    <Link to="/" className="sa-link" style={typography.headingM}>
      SignatureApp
    </Link>
    <div style={{ display: 'flex', fontWeight: 600, gap: spacing.sm }}>
      <Link to="/" className="sa-link">
        Accueil
      </Link>
      <Link to="/components-showcase" className="sa-link">
        Composants
      </Link>
    </div>
  </nav>
);

function App() {
  return (
    <BrowserRouter>
      <Navigation />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/components-showcase" element={<ComponentsShowcase />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
