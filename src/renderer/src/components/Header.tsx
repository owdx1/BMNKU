import { SidebarTrigger } from './ui/sidebar';
import { ThemeToggle } from './theme-toggle';

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full bg-background border-b border-border backdrop-blur-sm">
      <div className="container mx-auto max-w-7xl">
        <div className="flex h-16 items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <SidebarTrigger />
            <span className="text-2xl font-light tracking-[0.15em] text-foreground">BMNKU</span>
          </div>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
