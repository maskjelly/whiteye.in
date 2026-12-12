"use server"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { deleteMessage, isOwnerSession, isOwnerToken, SESSION_COOKIE, sessionValue } from "@/lib/inbox"

export async function signIn(formData: FormData) {
  const token = formData.get("token")
  const value = sessionValue()
  if (typeof token === "string" && value && isOwnerToken(token)) {
    ;(await cookies()).set(SESSION_COOKIE, value, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/inbox",
      maxAge: 60 * 60 * 24 * 30,
    })
  }
  redirect("/inbox")
}

export async function signOut() {
  ;(await cookies()).delete({ name: SESSION_COOKIE, path: "/inbox" })
  redirect("/inbox")
}

export async function remove(formData: FormData) {
  if (!isOwnerSession((await cookies()).get(SESSION_COOKIE)?.value)) redirect("/inbox")
  const id = Number(formData.get("id"))
  if (Number.isSafeInteger(id)) await deleteMessage(id)
  redirect("/inbox")
}
