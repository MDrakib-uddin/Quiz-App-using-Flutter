import Link from "next/link";
import { redirect } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  HelpCircle,
  ClipboardList,
  Users,
  GraduationCap,
} from "lucide-react";
import { isAdmin } from "@/lib/auth";
import { LogoutButton } from "@/components/LogoutButton";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/subjects", label: "Subjects", icon: BookOpen },
  { href: "/questions", label: "Questions", icon: HelpCircle },
  { href: "/users", label: "Users", icon: Users },
  { href: "/attempts", label: "Attempts", icon: ClipboardList },
];

export default async function PanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await isAdmin())) redirect("/login");

  return (
    <div className="flex min-h-screen bg-slate-100">
      <aside className="flex w-60 flex-col bg-slate-900 text-slate-300">
        <div className="flex items-center gap-3 px-5 py-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500">
            <GraduationCap className="h-6 w-6 text-white" />
          </div>
          <div>
            <div className="font-bold text-white">Quiz Admin</div>
            <div className="text-xs text-slate-400">Management Panel</div>
          </div>
        </div>

        <nav className="mt-2 flex-1 space-y-1 px-3">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-slate-800 hover:text-white"
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="border-t border-slate-800 p-3">
          <LogoutButton />
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-8">{children}</main>
    </div>
  );
}
