import Link from "next/link";
import { Sparkles } from "lucide-react";
import { AuthForm } from "@/components/modules/auth/auth-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { demoSignInAction, signInAction } from "@/lib/actions/auth";

interface LoginPageProps {
  searchParams: Promise<{ demoError?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { demoError } = await searchParams;

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-12">
      <Link href="/" className="mb-8 text-lg font-semibold tracking-tight">
        RecallLoop
      </Link>
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Welcome back</CardTitle>
          <CardDescription>Sign in to get to today&apos;s reviews.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <form action={demoSignInAction}>
            <Button type="submit" variant="outline" className="w-full gap-2">
              <Sparkles className="size-4" />
              Try the live demo
            </Button>
          </form>
          {demoError && (
            <p className="-mt-3 text-center text-sm text-destructive">
              Demo account isn&apos;t seeded yet - run <code className="rounded bg-muted px-1 py-0.5">npm run db:seed-demo</code>.
            </p>
          )}

          <div className="flex items-center gap-3">
            <Separator className="flex-1" />
            <span className="text-xs text-muted-foreground">or sign in</span>
            <Separator className="flex-1" />
          </div>

          <AuthForm mode="sign-in" action={signInAction} />
        </CardContent>
      </Card>
    </div>
  );
}
