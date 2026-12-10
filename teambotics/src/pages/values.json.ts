import type { APIRoute } from 'astro';
import { getReviewedValues } from '../lib/values.ts';

export const GET: APIRoute = () => Response.json(getReviewedValues(), {
  headers: { 'Cache-Control': 'no-store' },
});
