import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Routes that require authentication
const protectedRoutes = [
  '/dashboard',
  '/backoffice'
];

// Routes that require specific roles
const roleBasedRoutes: Record<string, string[]> = {
  '/dashboard': ['CLIENTE', 'ROLE_CLIENTE'],
  '/backoffice': ['BACKOFFICE', 'ROLE_BACKOFFICE']
};

// Public routes that don't require authentication
const publicRoutes = [
  '/',
  '/signin',
  '/signup'
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('token')?.value;

  // Check if the route is public
  if (publicRoutes.includes(pathname)) {
    return NextResponse.next();
  }

  // Check if the route requires authentication
  if (protectedRoutes.some(route => pathname.startsWith(route))) {
    // If no token, redirect to signin
    if (!token) {
      const url = request.nextUrl.clone();
      url.pathname = '/signin';
      return NextResponse.redirect(url);
    }

    // If route requires specific role, we'll let the client-side component handle it
    // since JWT parsing should be done securely and validated with the backend
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!api|_next/static|_next/image|favicon.ico|public|images).*)',
  ],
};
