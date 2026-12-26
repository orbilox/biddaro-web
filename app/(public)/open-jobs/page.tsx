import type { Metadata } from 'next';
import type { Job } from '@/types';
import OpenJobsClient from './OpenJobsClient';

// Server-side API origin. Mirrors the rewrite target in next.config.js — the
// browser talks same-origin, but on the server we call the backend directly.
const API_ORIGIN =
  process.env.API_PROXY_ORIGIN || 'https://biddaro-api-production.up.railway.app';

const PAGE_URL = 'https://www.biddaro.com/open-jobs';
const LIMIT = 12;

// Re-render periodically so crawlers and visitors get fresh listings.
export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Open Construction Jobs — Browse & Place Your Bid | Biddaro',
  description:
    'Browse open construction jobs posted by verified clients. Filter by trade, budget and location, then place your bid free on Biddaro.',
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: 'Open Construction Jobs — Browse & Place Your Bid | Biddaro',
    description:
      'Browse open construction jobs posted by verified clients and place your bid free on Biddaro.',
    url: PAGE_URL,
    type: 'website',
  },
};

/**
 * Fetch the first page of open jobs on the server.
 *
 * This page used to be client-only, so crawlers received an empty shell with no
 * listings — which Google classified as a soft 404. Seeding the client component
 * with server-fetched jobs means the listings are present in the initial HTML.
 */
async function getInitialJobs(): Promise<{ jobs: Job[]; total: number }> {
  try {
    const res = await fetch(
      `${API_ORIGIN}/api/v1/jobs?page=1&limit=${LIMIT}&status=open&sortBy=createdAt&sortOrder=desc`,
      { next: { revalidate } },
    );
    if (!res.ok) return { jobs: [], total: 0 };
    const body = await res.json();
    return {
      jobs: body?.data?.data ?? [],
      total: body?.data?.pagination?.total ?? 0,
    };
  } catch {
    // Never let a backend hiccup break the page — the client will fetch on mount.
    return { jobs: [], total: 0 };
  }
}

export default async function OpenJobsPage() {
  const { jobs, total } = await getInitialJobs();
  return <OpenJobsClient initialJobs={jobs} initialTotal={total} />;
}
