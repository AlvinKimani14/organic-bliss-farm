import * as React from 'react'
import {
  HeadContent,
  Scripts,
  createRootRouteWithContext,
} from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'
import {
  ClerkLoaded,
  ClerkLoading,
  ClerkProvider,
  useAuth,
} from '@clerk/tanstack-react-start'
import { ConvexProviderWithClerk } from 'convex/react-clerk'
import type { ConvexReactClient } from 'convex/react'
import type { ConvexQueryClient } from '@convex-dev/react-query'
import type { QueryClient } from '@tanstack/react-query'

import appCss from '../styles.css?url'
import { convex } from '../convexClient'

interface RootContext {
  queryClient: QueryClient
  convexClient: ConvexReactClient
  convexQueryClient: ConvexQueryClient
}

export const Route = createRootRouteWithContext<RootContext>()({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: 'Organic Bliss Farm',
      },
    ],
    links: [
      {
        rel: 'stylesheet',
        href: appCss,
      },
    ],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  const clerkPublishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {!clerkPublishableKey ? (
          <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex items-center justify-center text-emerald-900 p-6 text-center">
            <div className="bg-white shadow-2xl rounded-3xl p-8 max-w-2xl space-y-4">
              <h1 className="text-2xl font-bold text-emerald-900">
                Missing Clerk Publishable Key
              </h1>
              <p className="text-gray-600">
                Set{' '}
                <code className="px-2 py-1 bg-gray-100 rounded">
                  VITE_CLERK_PUBLISHABLE_KEY
                </code>{' '}
                in{' '}
                <code className="px-2 py-1 bg-gray-100 rounded">
                  .env.local
                </code>{' '}
                and restart the dev server.
              </p>
            </div>
          </div>
        ) : (
          <ClerkProvider publishableKey={clerkPublishableKey}>
            <ClerkLoading>
              <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex items-center justify-center text-emerald-900">
                Loading authentication...
              </div>
            </ClerkLoading>
            <ClerkLoaded>
              <ConvexProviderWithClerk client={convex} useAuth={useAuth}>
                {children}
              </ConvexProviderWithClerk>
            </ClerkLoaded>
          </ClerkProvider>
        )}
        <TanStackDevtools
          config={{
            position: 'bottom-right',
          }}
          plugins={[
            {
              name: 'Tanstack Router',
              render: <TanStackRouterDevtoolsPanel />,
            },
          ]}
        />
        <Scripts />
      </body>
    </html>
  )
}
