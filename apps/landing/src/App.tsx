import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Faq from './components/Faq';
import Footer from './components/Footer';
import Hero from './components/Hero';
import Navigation from './components/Navigation';
import Plans from './components/Plans';
import Signed from './components/Signed';
import StarWall from './components/StarWall';
import Steps from './components/Steps';
import Waitlist from './components/Waitlist';
import Wallpaper from './components/Wallpaper';
import Legal from './components/Legal';
import { legalTitles } from './legal';
import ComponentsShowcase from './pages/ComponentsShowcase';
import './landing.css';

/** The browser looks for the #section before the page is rendered. */
const useSectionInAddress = () => {
  useEffect(() => {
    const section = document.getElementById(window.location.hash.slice(1));
    if (!section) return;
    // Titles change height when their font arrives
    document.fonts.ready.then(() =>
      section.scrollIntoView({ behavior: 'instant' })
    );
  }, []);
};

const LandingPage = () => {
  useSectionInAddress();

  return (
    <>
      <Navigation />
      <Hero />
      <main>
        <Steps />
        <Signed />
        <StarWall />
        <Wallpaper />
        <Plans />
        <Faq />
        <Waitlist />
      </main>
      <Footer />
    </>
  );
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="*" element={<LandingPage />} />
        {legalTitles && (
          <>
            <Route path="/:locale/privacy" element={<Legal page="privacy" />} />
            <Route path="/:locale/terms" element={<Legal page="terms" />} />
          </>
        )}
        <Route path="/components-showcase" element={<ComponentsShowcase />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
