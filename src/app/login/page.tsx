import { Suspense } from "react";
import { LoginForm } from "./login-form";

export const metadata = {
  title: "Login",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#08090B]" />}>
      <LoginForm />
    </Suspense>
  );
}
