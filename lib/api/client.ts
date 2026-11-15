// TODO(backend): Replace mock latency & error simulation with real HTTP client calls.

export async function simulateNetwork(minMs = 250, maxMs = 550): Promise<void> {
  const delay = Math.floor(minMs + Math.random() * (maxMs - minMs));
  await new Promise((resolve) => setTimeout(resolve, delay));

  if (process.env.NEXT_PUBLIC_MOCK_ERRORS === 'true' && Math.random() < 0.05) {
    throw new Error('Simulated network error (NEXT_PUBLIC_MOCK_ERRORS=true). Please retry.');
  }
}

