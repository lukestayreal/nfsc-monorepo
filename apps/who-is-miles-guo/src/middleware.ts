import createMiddleware from 'next-intl/middleware';
import { auth } from '../auth';
import { routing } from './i18n/routing';

const intlMiddleware = createMiddleware(routing);

// Must live in src/ because the app uses src/app — a root-level middleware.ts is ignored.
// Run next-intl locale routing inside the NextAuth wrapper so both apply:
// NextAuth keeps the session cookie fresh, next-intl handles locale redirects.
export default auth((req) => intlMiddleware(req));

export const config = {
  // Match all pathnames except for
  // - … if they start with `/api`, `/trpc`, `/_next` or `/_vercel`
  // - … the ones containing a dot (e.g. `favicon.ico`)
  matcher: '/((?!api|trpc|_next|_vercel|studio|feed.xml|.*\\..*).*)',
};
