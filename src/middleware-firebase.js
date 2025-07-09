import { NextResponse } from "next/server";

const protectedRoutes = ["/dashboard", "/resource-arena", "/profile"];

// Admin routes that require authentication (but NOT admin-login)
const adminProtectedRoutes = [
  "/admin-dashboard",
  "/operations-dashboard",
  "/add-company",
  "/edit-company",
  "/add-resources", 
  "/edit-resource",
  "/add-paid-resources",
  "/edit-paid-resources",
  "/add-practice-resources",
  "/edit-practice-resources",
  "/suspense-user",
];

// Routes that should be excluded from protection
const publicRoutes = [
  "/admin-login",
  "/auth/signin",
  "/auth/signup",
  "/auth/reset-password",
];

async function verifyToken(token) {
  try {
    if (!token || typeof token !== "string") {
      console.log("Invalid token format");
      return false;
    }

    const parts = token.split(".");
    if (parts.length !== 3) {
      console.log("Token does not have 3 parts");
      return false;
    }

    try {
      const payload = JSON.parse(atob(parts[1]));
      const currentTime = Math.floor(Date.now() / 1000);

      if (payload.exp && payload.exp < currentTime) {
        console.log("Token expired");
        return false;
      }

      // Additional basic verification - ensure we have basic required fields
      if (!payload.uid || !payload.sub || !payload.auth_time) {
        console.log("Missing required fields in token");
        return false;
      }

      return true;
    } catch (decodeError) {
      console.log("Failed to decode token", decodeError);
      return false;
    }
  } catch (error) {
    console.error("Token verification error:", error);
    return false;
  }
}

async function verifyAdminAccess(token) {
    try {
      if (!token || typeof token !== "string") {
        return false;
      }

      const parts = token.split(".");
      if (parts.length !== 3) {
        return false;
      }

      try {
        const payload = JSON.parse(atob(parts[1]));
        const currentTime = Math.floor(Date.now() / 1000);

        // Check if token is expired
        if (payload.exp && payload.exp < currentTime) {
          return false;
        }

        // Check if the token has admin claims
        // Firebase custom claims would be in payload.claims or directly in payload
        if (
          (payload.claims && (payload.claims.isAdmin === true || payload.claims.admin === true)) ||
          payload.isAdmin === true ||
          payload.admin === true
        ) {
          return true;
        }

        // If we don't have admin claims in the token, the middleware will
        // need to check Firestore directly - we'll handle this in the middleware function

        return false;
      } catch (decodeError) {
        return false;
      }
    } catch (error) {
      console.error("Admin verification error:", error);
      return false;
    }
}

export async function middleware(request) {
  const path = request.nextUrl.pathname;

  // Check if the route is a regular protected route
  const isProtectedRoute = protectedRoutes.some(
    (route) => path.startsWith(route) || path === route
  );

  // Check if the route is an admin protected route
  const isAdminProtectedRoute = adminProtectedRoutes.some(
    (route) => path.startsWith(route) || path === route
  );

  // Check if the route is explicitly public
  const isPublicRoute = publicRoutes.some(
    (route) => path.startsWith(route) || path === route
  );

  const authCookie = request.cookies.get("auth_token")?.value;
  const cookieValid = authCookie ? await verifyToken(authCookie) : false;

  console.log(
    `Middleware: ${path}, Protected: ${isProtectedRoute}, Admin Protected: ${isAdminProtectedRoute}, Public: ${isPublicRoute}, Has Token: ${!!authCookie}, Token Valid: ${cookieValid}`
  );

  // Handle admin protected routes
  if (isAdminProtectedRoute && !isPublicRoute) {
    if (!authCookie || !(await verifyToken(authCookie))) {
      console.log(
        `Redirecting to admin-login: No valid token for admin route ${path}`
      );

      // Clear any invalid cookies
      const response = NextResponse.redirect(
        new URL("/admin-login", request.url)
      );
      if (authCookie && !cookieValid) {
        response.cookies.delete("auth_token");
      }

      return response;
    }

    // Additional check: verify admin access
    if (!(await verifyAdminAccess(authCookie))) {
      console.log(
        `Redirecting non-admin user from admin route ${path} to dashboard`
      );
      const redirectUrl = new URL("/dashboard", request.url);
      redirectUrl.searchParams.set("error", "admin-access-denied");
      return NextResponse.redirect(redirectUrl);
    }
  }

  // Handle regular protected routes
  if (isProtectedRoute && !isPublicRoute) {
    if (!authCookie || !(await verifyToken(authCookie))) {
      console.log(
        `Redirecting to signin: No valid token for protected route ${path}`
      );

      // Clear any invalid cookies
      const response = NextResponse.redirect(
        new URL("/auth/signin", request.url)
      );
      if (authCookie && !cookieValid) {
        response.cookies.delete("auth_token");
      }

      return response;
    }
  }

  // Handle authenticated users trying to access auth pages
  const isAuthPage =
    path.startsWith("/auth/signin") ||
    path.startsWith("/auth/signup") ||
    path.startsWith("/auth/reset-password");
  if (isAuthPage && authCookie && (await verifyToken(authCookie))) {
    console.log(
      `Redirecting authenticated user from auth page ${path} to resource-arena`
    );
    return NextResponse.redirect(new URL("/resource-arena", request.url));
  }

  // Handle authenticated users trying to access admin-login
  if (
    path.startsWith("/admin-login") &&
    authCookie &&
    (await verifyToken(authCookie))
  ) {
    // Only redirect if the user is actually an admin
    if (await verifyAdminAccess(authCookie)) {
      console.log(
        `Redirecting authenticated admin from admin-login to admin-dashboard`
      );
      return NextResponse.redirect(new URL("/admin-dashboard", request.url));
    } else {
      // Non-admin users should be redirected away from admin-login
      console.log(`Redirecting non-admin user from admin-login to dashboard`);
      const redirectUrl = new URL("/dashboard", request.url);
      redirectUrl.searchParams.set("error", "admin-access-denied");
      return NextResponse.redirect(redirectUrl);
    }
  }

  // Force logout for any page if there's an invalid auth cookie
  if (authCookie && !cookieValid && !isAuthPage) {
    console.log("Found invalid auth cookie, forcing logout");
    const response = NextResponse.redirect(
      new URL("/auth/signin", request.url)
    );
    response.cookies.delete("auth_token");
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)", "/(api|trpc)(.*)"],
};
