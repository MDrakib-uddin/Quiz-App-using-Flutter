"use client";

import { LogOut } from "lucide-react";
import { logoutAdmin } from "@/app/(panel)/actions";

export function LogoutButton() {
  return (
    <form action={logoutAdmin}>
      <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-400 transition-colors hover:bg-red-500/10 hover:text-red-400">
        <LogOut className="h-4 w-4" />
        Logout
      </button>
    </form>
  );
}
