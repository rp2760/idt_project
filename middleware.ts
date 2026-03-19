import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'

// Protect specific routes or make public specific routes.
// We make /, /about, /weather, and /api/cron public.
const isPublicRoute = createRouteMatcher(['/', '/about(.*)', '/weather(.*)', '/api/weather(.*)', '/api/cron(.*)', '/sign-in(.*)', '/sign-up(.*)'])

export default clerkMiddleware(async (auth, request) => {
  if (!isPublicRoute(request)) {
    await auth.protect()
  }
})

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
}
