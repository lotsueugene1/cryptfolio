const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? 'http://localhost:3001' : '')
  
async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers: options.body
      ? {
          'Content-Type': 'application/json',
          ...options.headers,
        }
      : options.headers,
  })

  const data =
    response.status === 204
      ? null
      : await response.json()

  if (!response.ok) {
    throw new Error(data?.message || 'Request failed')
  }

  return data
}

export async function getHoldings() {
  const data = await request('/api/holdings')
  return data.holdings
}

export async function saveHolding(coin, quantity) {
  const data = await request('/api/holdings', {
    method: 'POST',
    body: JSON.stringify({
      coinId: coin.id,
      name: coin.name,
      symbol: coin.symbol,
      quantity: Number(quantity),
      purchasePrice: coin.price,
    }),
  })

  return data.holding
}

export async function deleteHolding(holdingId) {
  await request(`/api/holdings/${holdingId}`, {
    method: 'DELETE',
  })
}