import Link from 'next/link';
import Image from 'next/image';

export function SiteFooter() {
  return (
    <footer className="border-t bg-gradient-to-b from-background to-muted/30 mt-auto">
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* Brand */}
          <div className="space-y-4">
            <Image
              src="https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/render/image/public/document-uploads/IMG-20250724-WA0022-1762359966927.jpg"
              alt="Maison de Silk"
              width={120}
              height={48}
              className="opacity-80"
            />
            <p className="text-xs text-muted-foreground italic">
              Where Comfort Meets Couture
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider">Shop</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/category/silk-scarves" className="text-muted-foreground hover:text-foreground transition-colors">Silk Scarves</Link></li>
              <li><Link href="/category/silk-dresses" className="text-muted-foreground hover:text-foreground transition-colors">Silk Dresses</Link></li>
              <li><Link href="/category/silk-blouses" className="text-muted-foreground hover:text-foreground transition-colors">Silk Blouses</Link></li>
              <li><Link href="/category/silk-bedding" className="text-muted-foreground hover:text-foreground transition-colors">Silk Bedding</Link></li>
              <li><Link href="/category/accessories" className="text-muted-foreground hover:text-foreground transition-colors">Accessories</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider">Customer Service</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/contact" className="text-muted-foreground hover:text-foreground transition-colors">Contact Us</Link></li>
              <li><Link href="/track-order" className="text-muted-foreground hover:text-foreground transition-colors">Track Order</Link></li>
              <li><Link href="/cart" className="text-muted-foreground hover:text-foreground transition-colors">Shopping Cart</Link></li>
              <li><Link href="#" className="text-muted-foreground hover:text-foreground transition-colors">Shipping Info</Link></li>
              <li><Link href="#" className="text-muted-foreground hover:text-foreground transition-colors">Returns</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Maison de Silk. All rights reserved.
        </div>
      </div>
    </footer>
  );
}