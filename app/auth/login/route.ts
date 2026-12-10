import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { resolveEmail } from "@/lib/auth";
import { prisma } from "@/lib/db";

/**
 * Login via Route Handler (bukan Server Action): client Supabase
 * diikat ke respons redirect itu sendiri, jadi cookie sesi hasil
 * sign-in pasti menempel pada respons 303 yang diikuti browser.
 * Pola lama (Server Action + redirect()) bisa kehilangan cookie
 * saat sesi lama tertimpa — login pertama terlempar ke Akses
 * Ditolak dan baru berhasil di percobaan kedua.
 */
export async function POST(request: NextRequest) {
  const fail = (code: string) =>
    NextResponse.redirect(new URL(`/?error=${code}`, request.url), 303);

  const formData = await request.formData();
  const identity = String(formData.get("identity") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const rememberMe = formData.get("rememberMe") === "on";

  if (!identity || !password) return fail("incomplete");

  const email = await resolveEmail(identity);
  if (!email) return fail("notfound");

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY belum diisi di .env.local",
    );
  }

  const origin = request.nextUrl.origin;
  const response = NextResponse.redirect(new URL("/", origin), 303);

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          const cookieOptions = { ...options };
          if (!rememberMe) {
            // Tanpa centang "ingat akun": cookie sesi saja, hilang saat
            // browser ditutup. Dengan centang: umur cookie dari Supabase
            // dipertahankan.
            delete cookieOptions.maxAge;
            delete cookieOptions.expires;
          }
          response.cookies.set(name, value, cookieOptions);
        });
      },
    },
  });

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    const failed = fail("invalid");
    response.cookies.getAll().forEach((cookie) =>
      failed.cookies.set(cookie.name, cookie.value, cookie),
    );
    return failed;
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: data.user.id },
    select: { role: true },
  });

  response.headers.set(
    "location",
    dbUser?.role === "ADMIN" ? `${origin}/admin` : `${origin}/beranda`,
  );
  return response;
}
