import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { AlertCircle, QrCode } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { db } from "@/lib/db";
import { verifyQrLoginToken } from "@/lib/qr-login";

export const dynamic = "force-dynamic";

interface QrLoginPageProps {
  searchParams: Promise<{ token?: string }>;
}

export default async function QrLoginPage({ searchParams }: QrLoginPageProps) {
  const { token } = await searchParams;
  const payload = token ? verifyQrLoginToken(token) : null;

  if (!payload) {
    return (
      <div className="bg-background flex min-h-dvh items-center justify-center p-6">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <AlertCircle className="text-destructive size-5" />
              QR Code Expired or Invalid
            </CardTitle>
            <CardDescription>
              This login QR code has expired or is invalid. Ask an administrator to generate a fresh QR code.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-end">
            <Button asChild size="sm">
              <Link href="/">Back to Login</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const [rows] = (await db.query("SELECT id, email FROM users WHERE id = ? AND LOWER(email) = LOWER(?) LIMIT 1", [
    Number(payload.userId),
    payload.email,
  ])) as [Array<{ id: number | string; email: string }>, unknown];

  const dbUser = rows[0];
  if (!dbUser) {
    return (
      <div className="bg-background flex min-h-dvh items-center justify-center p-6">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <QrCode className="text-destructive size-5" />
              User Not Found
            </CardTitle>
            <CardDescription>The account linked to this QR code no longer exists.</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-end">
            <Button asChild size="sm">
              <Link href="/">Back to Login</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const cookieStore = await cookies();
  const maxAge = 60 * 60 * 24;

  cookieStore.set("session_user_id", String(dbUser.id), {
    httpOnly: false,
    sameSite: "lax",
    path: "/",
    maxAge,
  });
  cookieStore.set("session_user_email", String(dbUser.email), {
    httpOnly: false,
    sameSite: "lax",
    path: "/",
    maxAge,
  });

  redirect("/");
}