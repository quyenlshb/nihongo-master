import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function Navbar() {
  const { user, isLoading } = useAuth();
  const [location] = useLocation();

  if (isLoading || !user) {
    return null;
  }

  const getInitials = (firstName?: string, lastName?: string) => {
    const first = firstName?.charAt(0) || "";
    const last = lastName?.charAt(0) || "";
    return (first + last).toUpperCase() || "U";
  };

  const navLinks = [
    { href: "/", label: "Trang chủ", icon: "fas fa-home" },
    { href: "/learn", label: "Học tập", icon: "fas fa-book-open" },
    { href: "/progress", label: "Tiến độ", icon: "fas fa-chart-line" },
    { href: "/leaderboard", label: "Xếp hạng", icon: "fas fa-trophy" },
    { href: "/vocabulary", label: "Từ vựng", icon: "fas fa-book" },
  ];

  return (
    <nav className="bg-card border-b border-border sticky top-0 z-50 backdrop-blur-sm bg-card/95">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-2">
            <Link href="/">
              <div className="flex items-center space-x-2 cursor-pointer" data-testid="link-home">
                <i className="fas fa-seedling text-primary text-2xl"></i>
                <span className="text-2xl font-bold text-primary">JapanGarden</span>
              </div>
            </Link>
          </div>
          
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href}>
                <div 
                  className={`flex items-center space-x-1 transition-colors cursor-pointer ${
                    location === link.href 
                      ? "text-primary" 
                      : "text-muted-foreground hover:text-primary"
                  }`}
                  data-testid={`link-${link.label.toLowerCase()}`}
                >
                  <i className={`${link.icon} text-sm`}></i>
                  <span>{link.label}</span>
                </div>
              </Link>
            ))}
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="hidden md:flex items-center space-x-2 text-sm">
              <i className="fas fa-fire text-accent fire-animation"></i>
              <span className="font-semibold" data-testid="text-navbar-streak">15 ngày</span>
            </div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full" data-testid="button-user-menu">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user.profileImageUrl || ""} alt={user.firstName || "User"} />
                    <AvatarFallback>{getInitials(user.firstName, user.lastName)}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <div className="flex items-center justify-start gap-2 p-2">
                  <div className="flex flex-col space-y-1 leading-none">
                    {user.firstName && (
                      <p className="font-medium" data-testid="text-user-name">
                        {user.firstName} {user.lastName}
                      </p>
                    )}
                    {user.email && (
                      <p className="w-[200px] truncate text-sm text-muted-foreground" data-testid="text-user-email">
                        {user.email}
                      </p>
                    )}
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/progress">
                    <i className="fas fa-chart-line mr-2 text-sm"></i>
                    <span>Tiến độ học tập</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/vocabulary">
                    <i className="fas fa-book mr-2 text-sm"></i>
                    <span>Quản lý từ vựng</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={() => window.location.href = '/api/logout'}
                  data-testid="button-logout"
                >
                  <i className="fas fa-sign-out-alt mr-2 text-sm"></i>
                  <span>Đăng xuất</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="md:hidden border-t border-border">
        <div className="flex justify-around py-2">
          {navLinks.slice(0, 4).map((link) => (
            <Link key={link.href} href={link.href}>
              <div 
                className={`flex flex-col items-center space-y-1 p-2 transition-colors cursor-pointer ${
                  location === link.href 
                    ? "text-primary" 
                    : "text-muted-foreground hover:text-primary"
                }`}
                data-testid={`mobile-link-${link.label.toLowerCase()}`}
              >
                <i className={`${link.icon} text-lg`}></i>
                <span className="text-xs">{link.label}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
