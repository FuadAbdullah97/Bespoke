import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Permanently removes the authenticated user and all database records that
 * cascade from `auth.users`. This keeps the service-role key on the server
 * and never accepts a user id from the browser.
 */
export async function DELETE() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "You must be signed in to delete your account." }, { status: 401 });
  }

  const admin = createAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "Account deletion is temporarily unavailable. Please contact support." },
      { status: 503 },
    );
  }

  // Storage objects do not cascade with the auth user. Remove logos first;
  // a deletion failure here must not leave an orphaned public brand asset.
  const { data: files, error: listError } = await admin.storage.from("logos").list(user.id, { limit: 1000 });
  if (listError) {
    return NextResponse.json({ error: "We couldn't remove your uploaded files. Please try again." }, { status: 500 });
  }
  if (files.length > 0) {
    const paths = files.map((file) => `${user.id}/${file.name}`);
    const { error: removeError } = await admin.storage.from("logos").remove(paths);
    if (removeError) {
      return NextResponse.json({ error: "We couldn't remove your uploaded files. Please try again." }, { status: 500 });
    }
  }

  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) {
    return NextResponse.json({ error: "We couldn't delete your account. Please try again." }, { status: 500 });
  }

  return new NextResponse(null, { status: 204 });
}
