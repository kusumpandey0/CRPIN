"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  FileText,
  Calendar,
  ImageIcon,
  Settings,
  LogOut,
  PenTool,
  BarChart3,
  HandHelping,
  Mail,
  UserCheck,
  Building,
  Download,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useEffect } from "react";
import { authHooks } from "@/react-query/useAuth";

export function AdminSidebar() {
 const authHook=authHooks();
 const logout=authHook.useLogout()
  const router = useRouter();
  const pathname = usePathname();
//  const {data:existingToken,isLoading,isError}=useTokenDecodeAuto()
//   useEffect(() => {
//      if (isLoading) return ;
//      if (isError || !existingToken) {
//        router.replace('/login');
//        return;
//      }
//    }, [existingToken, isLoading, isError, router]);
  const routes = [
    {
      label: "Dashboard",
      icon: LayoutDashboard,
      href: "/admin/dashboard",
      active: pathname === "/admin/dashboard",
    },
    {
      label: "Team",
      icon: Users,
      href: "/admin/team",
      active: pathname === "/admin/team" || pathname?.startsWith("/admin/team/"),
    },
    {
      label: "Careers",
      icon: Briefcase,
      href: "/admin/careers",
      active:
        pathname === "/admin/careers" ||
        (pathname?.startsWith("/admin/careers/") && !pathname.includes("applications")),
    },
    {
      label: "Job Applications",
      icon: Mail,
      href: "/admin/careers/applications",
      active: pathname === "/admin/careers/applications",
    },
    {
      label: "Projects",
      icon: FileText,
      href: "/admin/projects",
      active: pathname === "/admin/projects" || pathname?.startsWith("/admin/projects/"),
    },
    {
      label: "Publications",
      icon: PenTool,
      href: "/admin/publications",
      active: pathname === "/admin/publications" || pathname?.startsWith("/admin/publications/"),
    },
    {
      label: "Events",
      icon: Calendar,
      href: "/admin/events",
      active:
        pathname === "/admin/events" ||
        (pathname?.startsWith("/admin/events/") &&
          !pathname.includes("all-registrations") &&
          !pathname.includes("registration-details")),
    },
    {
      label: "Partners",
      icon: Building,
      href: "/admin/partners",
      active: pathname === "/admin/partners",
    },
    {
      label: "Contact Messages",
      icon: Mail,
      href: "/admin/contacts",
      active: pathname === "/admin/contacts" || pathname?.startsWith("/admin/contacts/"),
    },
    {
      label: "Event Registrations",
      icon: UserCheck,
      href: "/admin/events/all-registrations",
      active:
        pathname === "/admin/events/all-registrations" ||
        pathname?.startsWith("/admin/events/registration-details/"),
    },
    {
      label: "Gallery",
      icon: ImageIcon,
      href: "/admin/gallery",
      active: pathname === "/admin/gallery" || pathname?.startsWith("/admin/gallery/"),
    },
    {
      label: "Blog",
      icon: PenTool,
      href: "/admin/blog",
      active: pathname === "/admin/blog" || pathname?.startsWith("/admin/blog/"),
    },
    {
      label: "Downloads",
      icon: Download,
      href: "/admin/downloads",
      active: pathname === "/admin/downloads",
    },
    {
      label: "Volunteer",
      icon: HandHelping,
      href: "/admin/volunteer",
      active:
        pathname === "/admin/volunteer" ||
        (pathname?.startsWith("/admin/volunteer/") && !pathname.includes("all-applications")),
    },
    {
      label: "Volunteer Applications",
      icon: Mail,
      href: "/admin/volunteer/all-applications",
      active: pathname === "/admin/volunteer/all-applications",
    },
    {
      label: "Reports",
      icon: BarChart3,
      href: "/admin/reports",
      active: pathname === "/admin/reports",
    },
    {
      label: "Settings",
      icon: Settings,
      href: "/admin/settings",
      active: pathname === "/admin/settings",
    },
  ];

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: (data: any) => {
        toast.success(data.message || "Logged out successfully");
        router.push("/login");
      },
      onError: (error: any) => {
        toast.error(error.message || "Logout failed. Please try again.");
      },
    });
  };

  return (
    <div className="flex h-full flex-col border-r bg-white dark:bg-gray-950">
      <div className="p-6">
        <Link href="/admin/dashboard">
          <h1 className="text-xl font-bold">Admin Panel</h1>
        </Link>
      </div>
      <div className="flex-1 overflow-auto py-2">
        <nav className="grid items-start px-4 text-sm">
          {routes.map((route) => (
            <Link key={route.href} href={route.href}>
              <span
                className={cn(
                  "group flex items-center rounded-md px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground",
                  route.active ? "bg-accent" : "transparent"
                )}
              >
                <route.icon className="mr-3 h-5 w-5" />
                <span>{route.label}</span>
              </span>
            </Link>
          ))}
        </nav>
      </div>
      <div className="mt-auto p-4">
        <Button
          variant="outline"
          className="w-full justify-start"
          onClick={handleLogout}
       
        >
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </Button>
      </div>
    </div>
  );
}