import { useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

export default function CoverArenaApp({ Component, pageProps }) {
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { staleTime: 60000, refetchOnWindowFocus: true } } }))
  return <QueryClientProvider client={client}><Component {...pageProps} /></QueryClientProvider>
}
