"use client"

import { useTheme } from "next-themes"
import { useTranslations } from "next-intl"
import { DropdownMenuItem } from "./dropdown-menu"
import { SunMoon } from "lucide-react"

export default function ThemeMenuButton() {
  const { setTheme, themes, theme } = useTheme()
  const t = useTranslations("Theme")

  const currentTheme =
    theme === "light" || theme === "dark" || theme === "system"
      ? theme
      : "system"

  const changeTheme = () => {
    const selectThemeIndex = themes.indexOf(currentTheme)
    const newTheme =
      selectThemeIndex === themes.length - 1
        ? themes[0]
        : themes[selectThemeIndex + 1]
    setTheme(newTheme)
  }

  return (
    <DropdownMenuItem onClick={changeTheme} className="cursor-pointer">
      <SunMoon />
      <span>{t("using", { theme: t(currentTheme) })}</span>
    </DropdownMenuItem>
  )
}
