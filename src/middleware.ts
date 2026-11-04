import { NextRequest, NextResponse } from "next/server"

const SHARE_HOST = "share.runthatup.com"
const PREVIEW_HOST = /(^localhost$|^127\.0\.0\.1$|\.vercel\.app$)/

export function middleware(request: NextRequest) {
  const host = (request.headers.get("host") ?? "").split(":")[0]
  const { pathname, search } = request.nextUrl

  let prefix: string
  if (host === SHARE_HOST) {
    prefix = "/share"
  } else if (PREVIEW_HOST.test(host) && request.nextUrl.searchParams.get("__site") === "share") {
    prefix = "/share"
  } else {
    prefix = "/site"
  }

  const url = request.nextUrl.clone()
  url.pathname = `${prefix}${pathname === "/" ? "" : pathname}`
  url.search = search
  return NextResponse.rewrite(url)
}

export const config = {
  matcher: ["/((?!api/|_next/|\\.well-known/|.*\\..*).*)"],
}
