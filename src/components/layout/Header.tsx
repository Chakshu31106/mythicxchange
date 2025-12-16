import { Link, useLocation } from 'react-router-dom';
import { useMember } from '@/integrations';
import { Button } from '@/components/ui/button';
import { Image } from '@/components/ui/image';
import { Menu, X, User, MessageSquare, Package } from 'lucide-react';
import { useState } from 'react';

export default function Header() {
  const { member, isAuthenticated, isLoading, actions } = useMember();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="bg-marble-white border-b border-gold-accent/20 sticky top-0 z-40 backdrop-blur-sm bg-marble-white/95">
      <div className="max-w-[120rem] mx-auto px-4 sm:px-8 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3">
            <Image
              src="https://static.wixstatic.com/media/475f57_d9a876a0d3b34fdfab1ab5d9ad007882~mv2.png"
              alt="MythicXchange Logo"
              width={180}
              className="h-12 w-auto object-contain"
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <Link
              to="/"
              className={`font-paragraph text-base transition-colors ${
                isActive('/') ? 'text-primary font-semibold' : 'text-foreground hover:text-primary'
              }`}
            >
              Home
            </Link>
            <Link
              to="/browse"
              className={`font-paragraph text-base transition-colors ${
                isActive('/browse') ? 'text-primary font-semibold' : 'text-foreground hover:text-primary'
              }`}
            >
              Browse Items
            </Link>
            {isAuthenticated && (
              <>
                <Link
                  to="/my-listings"
                  className={`font-paragraph text-base transition-colors flex items-center gap-2 ${
                    isActive('/my-listings') ? 'text-primary font-semibold' : 'text-foreground hover:text-primary'
                  }`}
                >
                  <Package className="w-4 h-4" />
                  My Listings
                </Link>
                <Link
                  to="/messages"
                  className={`font-paragraph text-base transition-colors flex items-center gap-2 ${
                    isActive('/messages') ? 'text-primary font-semibold' : 'text-foreground hover:text-primary'
                  }`}
                >
                  <MessageSquare className="w-4 h-4" />
                  Messages
                </Link>
              </>
            )}
          </nav>

          {/* Auth Buttons */}
          <div className="hidden md:flex items-center gap-4">
            {isLoading ? (
              <div className="w-20 h-10 bg-secondary/20 animate-pulse rounded-lg" />
            ) : isAuthenticated ? (
              <>
                <Link to="/profile">
                  <Button variant="outline" className="flex items-center gap-2">
                    <User className="w-4 h-4" />
                    {member?.profile?.nickname || 'Profile'}
                  </Button>
                </Link>
                <Button onClick={actions.logout} variant="ghost">
                  Sign Out
                </Button>
              </>
            ) : (
              <Button onClick={actions.login}>Sign In</Button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-4 pb-4 border-t border-gold-accent/20 pt-4">
            <nav className="flex flex-col gap-4">
              <Link
                to="/"
                className={`font-paragraph text-base ${
                  isActive('/') ? 'text-primary font-semibold' : 'text-foreground'
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Home
              </Link>
              <Link
                to="/browse"
                className={`font-paragraph text-base ${
                  isActive('/browse') ? 'text-primary font-semibold' : 'text-foreground'
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                Browse Items
              </Link>
              {isAuthenticated && (
                <>
                  <Link
                    to="/my-listings"
                    className={`font-paragraph text-base flex items-center gap-2 ${
                      isActive('/my-listings') ? 'text-primary font-semibold' : 'text-foreground'
                    }`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Package className="w-4 h-4" />
                    My Listings
                  </Link>
                  <Link
                    to="/messages"
                    className={`font-paragraph text-base flex items-center gap-2 ${
                      isActive('/messages') ? 'text-primary font-semibold' : 'text-foreground'
                    }`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <MessageSquare className="w-4 h-4" />
                    Messages
                  </Link>
                  <Link
                    to="/profile"
                    className={`font-paragraph text-base ${
                      isActive('/profile') ? 'text-primary font-semibold' : 'text-foreground'
                    }`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Profile
                  </Link>
                  <button
                    onClick={() => {
                      actions.logout();
                      setMobileMenuOpen(false);
                    }}
                    className="font-paragraph text-base text-left text-foreground"
                  >
                    Sign Out
                  </button>
                </>
              )}
              {!isAuthenticated && !isLoading && (
                <button
                  onClick={() => {
                    actions.login();
                    setMobileMenuOpen(false);
                  }}
                  className="font-paragraph text-base text-left text-primary font-semibold"
                >
                  Sign In
                </button>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
