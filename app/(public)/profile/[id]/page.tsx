import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProfileClient from './ProfileClient';

const API_ORIGIN =
  process.env.API_PROXY_ORIGIN || 'https://biddaro-api-production.up.railway.app';

export const revalidate = 300;

interface PublicUser {
  id: string;
  firstName?: string;
  lastName?: string;
  role?: string;
  location?: string;
  bio?: string;
}

/** Returns the contractor, or null when the API says they don't exist. */
async function getContractor(id: string): Promise<PublicUser | null> {
  try {
    const res = await fetch(`${API_ORIGIN}/api/v1/users/${id}`, { next: { revalidate } });
    if (!res.ok) return null;
    const body = await res.json();
    return body?.data ?? null;
  } catch {
    return null;
  }
}

export async function generateMetadata(
  { params }: { params: { id: string } },
): Promise<Metadata> {
  const c = await getContractor(params.id);
  if (!c) return { title: 'Profile not found | Biddaro', robots: { index: false, follow: false } };

  const name = [c.firstName, c.lastName].filter(Boolean).join(' ') || 'Contractor';
  const where = c.location ? ` in ${c.location}` : '';
  return {
    title: `${name} — Verified Contractor${where} | Biddaro`,
    description:
      c.bio?.slice(0, 155) ||
      `View ${name}'s profile on Biddaro — reviews, past projects and verification status. Invite them to bid on your job.`,
    alternates: { canonical: `https://www.biddaro.com/profile/${params.id}` },
  };
}

/**
 * Server wrapper so a missing contractor returns a real 404.
 *
 * This route used to be client-only: an unknown id still returned HTTP 200 and
 * rendered "Profile not found", which Google classifies as a soft 404.
 */
export default async function PublicProfilePage({ params }: { params: { id: string } }) {
  const contractor = await getContractor(params.id);
  if (!contractor) notFound();

  return <ProfileClient />;
}
