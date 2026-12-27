if (process.env.OTEL_ENABLED === 'true') await import('./tracing.ts');
