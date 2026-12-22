import * as React from "react";
import { Link } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { useTranslation } from "react-i18next";
import { LogoHorizontal, LogoMark } from "@/components/brand";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { scrollToSection } from "./services";

const LINKS = ["services", "audiences", "technology", "contact"] as const;

export function LandingNav({ onListProperty }: { onListProperty: () => void }) {
  const { t } = useTranslation(["landing", "common"]);
  const [isScrolled, setIsScrolled] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 border-b transition-colors duration-500",
        isScrolled
          ? "border-border bg-background/90 shadow-[0_8px_30px_rgba(120,80,20,0.08)] backdrop-blur-lg"
          : "border-transparent",
      )}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-3 px-4 sm:px-8 lg:px-12">
        <Link to="/" className="flex shrink-0 items-center" aria-label={t("common:brand.name")}>
          <LogoMark size="sm" className="sm:hidden" />
          <LogoHorizontal size="md" className="hidden sm:inline-flex" />
        </Link>

        <nav
          aria-label={t("landing:nav.label")}
          className="hidden items-center gap-8 text-sm font-medium text-muted-foreground lg:flex"
        >
          {LINKS.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => scrollToSection(id)}
              className="nav-gold-link cursor-pointer hover:text-foreground"
            >
              {t(`landing:nav.${id}`)}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-3">
          <LanguageSwitcher variant="pill" />
          <Button variant="ghost" size="sm" asChild className="hidden text-sm sm:inline-flex">
            <Link to="/login">{t("landing:nav.signIn")}</Link>
          </Button>
          <Button
            size="sm"
            onClick={onListProperty}
            className="border-sun bg-sun px-4 text-[13px] font-semibold text-[#2c2119] hover:bg-[#ffc659]"
          >
            {t("landing:cta.list")}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="size-9 lg:hidden"
                aria-label={t("landing:nav.menu")}
              >
                <Menu />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52 p-2">
              {LINKS.map((id) => (
                <DropdownMenuItem
                  key={id}
                  // After the menu has closed and given the page its scrolling back
                  onSelect={() => setTimeout(() => scrollToSection(id), 50)}
                  className="cursor-pointer py-2.5 text-sm"
                >
                  {t(`landing:nav.${id}`)}
                </DropdownMenuItem>
              ))}
              <DropdownMenuItem asChild className="cursor-pointer py-2.5 text-sm sm:hidden">
                <Link to="/login">{t("landing:nav.signIn")}</Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
