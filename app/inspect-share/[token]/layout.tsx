import type { Metadata } from 'next';

// Private share link — never index. Returning 200 for an invalid token would
// otherwise be read by Google as a soft 404.
export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
