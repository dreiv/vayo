import { setupWorker } from 'msw/browser';
import type { UnhandledFrameHandle } from 'msw';

import { handlers } from './handlers.ts';

export const worker = setupWorker(...handlers);

/** Vite's own requests pass through, but an API call without a handler is a bug. */
export const failUnmockedApiCalls: UnhandledFrameHandle = ({ frame, defaults }) => {
  const data: unknown = frame.data;
  const request =
    typeof data === 'object' && data !== null && 'request' in data ? data.request : null;
  if (request instanceof Request && request.url.includes('/api/')) defaults.error();
};
