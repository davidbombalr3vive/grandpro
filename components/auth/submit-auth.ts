export async function submitAuth(endpoint: string, payload: Record<string, string>) {
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (response.ok) return null
    const data = (await response.json().catch(() => null)) as { error?: string } | null
    return data?.error ?? 'Something went wrong. Please try again.'
  } catch {
    return 'Could not reach the server. Check your connection and try again.'
  }
}
