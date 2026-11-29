"use client"

import Login from "@modules/account/components/login"
import Register from "@modules/account/components/register"

export enum LOGIN_VIEW {
  SIGN_IN = "sign-in",
  REGISTER = "register",
}

/**
 * Account page for visitors: sign in on the left, create an account on the
 * right (stacked on phones).
 */
const LoginTemplate = () => {
  return (
    <div className="grid gap-y-16 lg:grid-cols-2 lg:gap-x-20">
      <Login />
      <div className="border-t border-pierre pt-16 lg:border-l lg:border-t-0 lg:pl-20 lg:pt-0">
        <Register />
      </div>
    </div>
  )
}

export default LoginTemplate
