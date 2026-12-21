import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
    // Get the token from cookies
    const token = request.cookies.get('token')?.value;

    // Define paths that require authentication
    // We want to protect everything under /dashboard and /onboarding
    const isProtectedPath = request.nextUrl.pathname.startsWith('/dashboard') || request.nextUrl.pathname.startsWith('/onboarding');

    // If the user attempts to access a protected route without a token
    if (isProtectedPath && !token) {
        // Redirect to the login page
        const loginUrl = new URL('/login', request.url);
        // Optional: Add a redirect query param to return the user to the page they were trying to visit
        loginUrl.searchParams.set('from', request.nextUrl.pathname);
        return NextResponse.redirect(loginUrl);
    }

    // If the user is already logged in and tries to access login or signup, redirect to dashboard?
    // This is optional but good UX.
    const isAuthPage = request.nextUrl.pathname === '/login' || request.nextUrl.pathname === '/signup';

    if (isAuthPage && token) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    // Continue with the request if authenticated or accessing a public route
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
         * - public folder files (if any specific ones need exclusion)
         */
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
};
