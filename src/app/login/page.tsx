import type { Metadata } from "next"

import { AuthLayout } from "@/components/templates/AuthLayout"

import { MobileLoginFlow } from "./mobile-login-flow"

export const metadata: Metadata = {
  title: "ورود یا ثبت‌نام",
  description: "ورود یا ثبت‌نام در کوئرا با شماره موبایل و کد یک‌بارمصرف.",
  alternates: { canonical: "/login" },
  openGraph: { title: "ورود یا ثبت‌نام", url: "/login" },
}

/** /login — server-rendered shell (SEO); the interactive flow is a client leaf. */
export default function LoginPage() {
  return (
    <AuthLayout
      title="ورود یا ثبت‌نام"
      description="برای ادامه، شماره موبایل خود را وارد کنید."
      footer="ورود شما به معنای پذیرش قوانین و مقررات کوئراست."
    >
      <MobileLoginFlow />
    </AuthLayout>
  )
}
