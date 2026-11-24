import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AuthCodeErrorPage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-xl font-semibold">Sign-in failed</h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        We couldn&apos;t complete the Google sign-in. Please try again.
      </p>
      <Button render={<Link href="/login" />}>Back to login</Button>
    </div>
  );
}
