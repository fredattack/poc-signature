import { APP_NAME } from '../brand';

/** The name, with a barred capital I: Inter draws it like a lowercase l. */
export default function AppName() {
  return <span style={{ fontFeatureSettings: "'cv08'" }}>{APP_NAME}</span>;
}
