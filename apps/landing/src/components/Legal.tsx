import { useEffect, useState } from 'react';
import { outline, typography } from '@signature/ui/theme/web';
import { APP_NAME } from '../brand';
import { locale } from '../i18n';
import { legalTitles, type LegalPageName } from '../legal';
import Footer from './Footer';
import Navigation from './Navigation';

/** Privacy policy or terms of use. The texts are not in this repository. */
export default function Legal({ page }: { page: LegalPageName }) {
  const [html, setHtml] = useState('');
  const title = legalTitles?.[page] ?? '';

  useEffect(() => {
    document.title = `${title} | ${APP_NAME}`;
    void import('virtual:legal/texts').then(({ default: texts }) =>
      setHtml(texts?.[locale][page] ?? '')
    );
  }, [page, title]);

  return (
    <>
      <Navigation />
      <main className="lp-legal">
        <h1 style={typography.displayL}>{title}</h1>
        {/* Our own texts, turned into HTML by the build: see legal.ts */}
        <div
          className={`lp-legal-text lp-legal-${page}`}
          style={{ borderTop: outline.thick }}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </main>
      <Footer />
    </>
  );
}
