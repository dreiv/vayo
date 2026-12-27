import { ProblemDetailsSchema, type ProblemDetails } from '@vayo/contracts';
import type * as z from 'zod';

const baseUrl = import.meta.env.VITE_API_URL ?? '';

export class ApiError extends Error {
  readonly status: number;
  readonly problem: ProblemDetails | undefined;

  constructor(status: number, problem?: ProblemDetails) {
    super(problem?.detail ?? problem?.title ?? `Request failed with status ${status}`);
    this.name = 'ApiError';
    this.status = status;
    this.problem = problem;
  }
}

/** GET `path` from the API and check the body against the shared contract. */
export async function getJson<T>(path: string, schema: z.ZodType<T>, signal: AbortSignal) {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: { accept: 'application/json' },
    signal,
  });
  if (!response.ok) {
    // A proxy or a crashed server may answer with something other than problem+json.
    const body: unknown = await response.json().catch(() => null);
    throw new ApiError(response.status, ProblemDetailsSchema.safeParse(body).data);
  }
  return schema.parse(await response.json());
}
