"use client"
import { Landmark, HandCoins, ChartAreaIcon, Tags, LogOut, Settings } from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useTransition } from "react"
import { logout } from "@/server/users/actions"
import { ServerUser } from "@/types/users.types"
import { TooltipProvider } from "./ui/tooltip"
import ThemeMenuButton from "./ui/theme-menu-button"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useTranslations } from "next-intl"

const items = [
  { titleKey: "dashboard", url: "/dashboard", icon: ChartAreaIcon },
  { titleKey: "bankAccounts", url: "/bank-accounts", icon: Landmark },
  { titleKey: "transactions", url: "/transactions", icon: HandCoins },
  { titleKey: "categories", url: "/categories", icon: Tags },
  { titleKey: "settings", url: "/settings", icon: Settings },
] as const

export function AppSidebar({ user }: { user: ServerUser }) {
  const router = useRouter()
  const sidebar = useSidebar()
  const pathname = usePathname()
  const t = useTranslations("Nav")
  const tCommon = useTranslations("Common")
  const [isLoggingOut, startTransition] = useTransition()

  const initials =
    user.name
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "?"

  const collapseSidebarOnMobileDevices = () => {
    if (sidebar.state === "expanded" && sidebar.isMobile) {
      sidebar.toggleSidebar()
    }
  }

  const isItemMenuActive = (itemUrl: string) => {
    if (itemUrl === "/") {
      return pathname === "/"
    }
    return pathname.startsWith(itemUrl)
  }

  return (
    <Sidebar variant="floating" collapsible="icon">
      <SidebarContent
        onClick={() => {
          collapseSidebarOnMobileDevices()
        }}
      >
        <SidebarGroup>
          <SidebarHeader
            className="mb-2 cursor-pointer text-xl"
            onClick={() => {
              router.push("/")
            }}
          >
            {sidebar.state === "expanded"
              ? tCommon("appName").toUpperCase()
              : "FT"}
          </SidebarHeader>
          <SidebarGroupContent>
            <TooltipProvider>
              <SidebarMenu>
                {items.map((item) => (
                  <SidebarMenuItem key={item.titleKey}>
                    <SidebarMenuButton
                      asChild
                      tooltip={t(item.titleKey)}
                      isActive={isItemMenuActive(item.url)}
                      size={sidebar.state === "expanded" ? "lg" : "default"}
                      /*  size={"lg"} */
                    >
                      <Link href={item.url}>
                        <item.icon />
                        <span className="text-sm">{t(item.titleKey)}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </TooltipProvider>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  size="lg"
                  className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                >
                  <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">
                    {initials}
                  </div>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">{user.name}</span>
                    <span className="truncate text-xs">{user.email}</span>
                  </div>
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="min-w-56 rounded-lg"
                side="top"
                align="start"
                sideOffset={4}
              >
               {/*  <DropdownMenuLabel className="p-0 font-normal">
                  <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                    <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">
                      {initials}
                    </div>
                    <div className="grid flex-1 text-left text-sm leading-tight">
                      <span className="truncate font-semibold">
                        {user.name}
                      </span>
                      <span className="truncate text-xs">{user.email}</span>
                    </div>
                  </div>
                </DropdownMenuLabel> */}
                <DropdownMenuSeparator />
                <ThemeMenuButton />
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="cursor-pointer"
                  disabled={isLoggingOut}
                  onSelect={() => startTransition(() => logout())}
                >
                  <LogOut />
                  {t("logout")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
