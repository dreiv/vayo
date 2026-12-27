// Lighthouse (mobile) against the production build and the real API, so it needs PostgreSQL.
// Run it with `vp run lighthouse`; reports land in .lighthouseci/reports.
module.exports = {
  ci: {
    collect: {
      startServerCommand: 'node e2e/support/stack.ts',
      startServerReadyPattern: 'e2e stack ready',
      startServerReadyTimeout: 120_000,
      url: [
        'http://localhost:4173/',
        'http://localhost:4173/hotels/5b0c8f0e-2a4d-4a52-9d5e-6b1f0c3a7e11',
      ],
      numberOfRuns: 3,
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.9, aggregationMethod: 'median-run' }],
        'categories:accessibility': ['error', { minScore: 1 }],
        'categories:best-practices': ['error', { minScore: 0.9 }],
        'categories:seo': ['error', { minScore: 0.9 }],
      },
    },
    upload: { target: 'filesystem', outputDir: '.lighthouseci/reports' },
  },
};
