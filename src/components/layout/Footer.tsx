import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-foreground text-marble-white mt-auto">
      <div className="max-w-[120rem] mx-auto px-4 sm:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* About */}
          <div>
            <h3 className="font-heading text-xl text-gold-accent mb-4">MythicXchange</h3>
            <p className="font-paragraph text-sm text-marble-white/80">
              The premier marketplace for heroes and demigods to trade rare relics, enchanted tools, and ancient treasures.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-heading text-xl text-gold-accent mb-4">Quick Links</h3>
            <nav className="flex flex-col gap-2">
              <Link to="/" className="font-paragraph text-sm text-marble-white/80 hover:text-gold-accent transition-colors">
                Home
              </Link>
              <Link to="/browse" className="font-paragraph text-sm text-marble-white/80 hover:text-gold-accent transition-colors">
                Browse Items
              </Link>
            </nav>
          </div>

          {/* Legal */}
          <div>
            <h3 className="font-heading text-xl text-gold-accent mb-4">Legal</h3>
            <nav className="flex flex-col gap-2">
              <a href="#" className="font-paragraph text-sm text-marble-white/80 hover:text-gold-accent transition-colors">
                Terms of Service
              </a>
              <a href="#" className="font-paragraph text-sm text-marble-white/80 hover:text-gold-accent transition-colors">
                Privacy Policy
              </a>
            </nav>
          </div>
        </div>

        <div className="border-t border-marble-white/20 mt-8 pt-8 text-center">
          <p className="font-paragraph text-sm text-marble-white/60">
            © {new Date().getFullYear()} MythicXchange. All rights reserved. May the gods favor your trades.
          </p>
        </div>
      </div>
    </footer>
  );
}
