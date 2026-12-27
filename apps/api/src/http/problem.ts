import { STATUS_CODES } from 'node:http';

import type { ProblemDetails } from '@vayo/contracts';
import type { ErrorRequestHandler, Request, RequestHandler, Response } from 'express';
import type * as z from 'zod';

export function sendProblem(
  req: Request,
  res: Response,
  status: number,
  extra: Pick<ProblemDetails, 'detail' | 'errors'> = {},
) {
  const problem: ProblemDetails = {
    type: 'about:blank',
    title: STATUS_CODES[status] ?? 'Error',
    status,
    instance: req.originalUrl,
    ...extra,
  };
  res.status(status).type('application/problem+json').json(problem);
}

export function sendInvalid(req: Request, res: Response, error: z.ZodError) {
  const errors = error.issues.map(({ path, message }) => ({ path: path.join('.'), message }));
  sendProblem(req, res, 400, { errors });
}

export const notFound: RequestHandler = (req, res) => {
  sendProblem(req, res, 404);
};

function clientErrorStatus(error: unknown) {
  if (typeof error !== 'object' || error === null || !('status' in error)) return undefined;
  const { status } = error;
  return typeof status === 'number' && status >= 400 && status < 500 ? status : undefined;
}

export const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  const status = clientErrorStatus(error) ?? 500;
  if (status === 500) console.error(error);
  sendProblem(req, res, status);
};
