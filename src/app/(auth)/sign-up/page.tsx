import Link from "next/link";
import { AuthForm } from "@/components/modules/auth/auth-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { signUpAction } from "@/lib/actions/auth";

export default function SignUpPage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-12">
      <Link href="/" className="mb-8 text-lg font-semibold tracking-tight">
        RecallLoop
      </Link>
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Create your account</CardTitle>
          <CardDescription>Start turning lecture content into reviews that stick.</CardDescription>
        </CardHeader>
        <CardContent>
          <AuthForm mode="sign-up" action={signUpAction} />
        </CardContent>
      </Card>
    </div>
  );
}
