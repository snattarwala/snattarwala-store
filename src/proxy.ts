import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder',
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // refreshing the auth token
  const { data: { user } } = await supabase.auth.getUser()

  // Protect admin APIs (and store-policy writes) the same way as the /admin pages.
  const path = request.nextUrl.pathname
  const method = request.method.toUpperCase()
  const isAdminApi = path === '/api/admin' || path.startsWith('/api/admin/')
  const isPolicyWrite = path === '/api/policies' && method !== 'GET' && method !== 'HEAD'
  if (isAdminApi || isPolicyWrite) {
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }
    // Signed-in customers may cancel their own orders; the route itself checks ownership.
    const isCustomerOrderCancel = path === '/api/admin/orders' && method === 'PATCH'
    if (!isCustomerOrderCancel) {
      const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
      const role = profile?.role || 'customer'
      if (role !== 'admin' && role !== 'store_manager') {
        return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
      }
    }
  }

  // Protect /admin routes
  if (request.nextUrl.pathname.startsWith('/admin')) {
    // If going to admin login
    if (request.nextUrl.pathname === '/admin/login') {
      if (user) {
        const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
        if (profile && (profile.role === 'admin' || profile.role === 'store_manager')) {
          return NextResponse.redirect(new URL('/admin', request.url))
        }
      }
      return supabaseResponse
    }

    // If going to other admin routes
    if (!user) {
      return NextResponse.redirect(new URL('/admin/login', request.url))
    }

    // Fetch user role
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    const role = profile?.role || 'customer'

    if (role !== 'admin' && role !== 'store_manager') {
      // Not an admin, redirect to store home
      return NextResponse.redirect(new URL('/', request.url))
    }
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * Feel free to modify this pattern to include more paths.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|mp4|webm|woff|woff2|glb|gltf)$).*)',
  ],
}
