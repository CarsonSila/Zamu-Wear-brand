import type { Metadata } from 'next';
import { Playfair_Display, Montserrat } from 'next/font/google';
import './globals.css';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { CartDrawer } from '@/components/cart-drawer';

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});

const montserrat = Montserrat({
  subsets: ['latin'],
  variable: '--font-montserrat',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'ZAMU WEAR — Haute Couture & Bespoke Tailoring | Nairobi, Kenya',
  description: 'Luxury ready-to-wear and bespoke custom tailoring for women and men. Velvet tuxedos, corseted evening gowns, executive blazers, and authentic African ceremonial attire with M-Pesa and countrywide Sacco delivery.',
  icons: {
    icon: '/images/logo.jpg',
    apple: '/images/logo.jpg',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${playfair.variable} ${montserrat.variable} scroll-smooth`}>
      <body className="min-h-screen flex flex-col bg-[#1A0505] text-[#FAF8F5] antialiased selection:bg-zamu-gold-500 selection:text-zamu-green-950">
        <Navbar />
        <main className="flex-1">{children}</main>
        <CartDrawer />
        <Footer />
      </body>
    </html>
  );
}
