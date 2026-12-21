import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import Script from "next/script";
import { GoogleTagManager } from "@next/third-parties/google";
import { FloatingWhatsApp } from "@/components/layout/floating-whatsapp";
import { Chatbot } from "@/components/chat/chatbot";
import { CartProvider } from "@/hooks/use-cart";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { SmoothScroll } from "@/components/providers/smooth-scroll";
import { MotionProvider, ScrollProgress } from "@/components/motion/effects";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-heading",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://snattarwala.in"),
  title: "SN AttarWala | Premium Luxury Fragrances in Mumbai",
  description: "Discover a world of premium fragrances and authentic attars at SN AttarWala, Mumbai's finest destination for luxury perfumes. Experience true olfactory elegance.",
  keywords: "perfume, fragrance, attar, ittar, luxury perfume mumbai, sn attarwala, premium fragrance india",
  openGraph: {
    title: "SN AttarWala | Premium Luxury Fragrances",
    description: "Discover a world of premium fragrances and authentic attars at SN AttarWala.",
    url: "https://snattarwala.in",
    siteName: "SN AttarWala",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
      }
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "SN AttarWala | Premium Luxury Fragrances",
    description: "Discover a world of premium fragrances and authentic attars at SN AttarWala.",
    images: ["/og-image.jpg"],
  },
  // Pages that have their own URL override this with their own canonical.
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

// LocalBusiness structured data, using only details already shown on the Contact page.
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://snattarwala.in";
// Google Tag Manager (GA4 is configured inside GTM). Only loaded in production
// so local development doesn't pollute analytics.
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || "GTM-MRBX9M5D";
const loadGtm = process.env.NODE_ENV === "production" && Boolean(GTM_ID);
const HOURS = [
  { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], opens: "10:00", closes: "21:00" },
  { "@type": "OpeningHoursSpecification", dayOfWeek: "Sunday", opens: "11:00", closes: "19:00" },
];
const localBusinessJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Store",
      "@id": `${SITE_URL}/#store-janjiker`,
      name: "SN AttarWala – Store 1 (Janjiker Street)",
      url: SITE_URL,
      image: `${SITE_URL}/og-image.jpg`,
      logo: `${SITE_URL}/logo.png`,
      telephone: "+91 90823 77314",
      email: "support@snattarwala.in",
      address: {
        "@type": "PostalAddress",
        streetAddress: "137, Janjiker Street, opp Central Restaurant, Near Crawford Market, Masjid West",
        addressLocality: "Mumbai",
        addressRegion: "Maharashtra",
        postalCode: "400003",
        addressCountry: "IN",
      },
      openingHoursSpecification: HOURS,
      sameAs: ["https://www.instagram.com/snattarwala"],
    },
    {
      "@type": "Store",
      "@id": `${SITE_URL}/#store-minara`,
      name: "SN AttarWala – Store 2 (Minara Masjid)",
      url: SITE_URL,
      image: `${SITE_URL}/og-image.jpg`,
      logo: `${SITE_URL}/logo.png`,
      telephone: "+91 90823 77314",
      email: "support@snattarwala.in",
      address: {
        "@type": "PostalAddress",
        streetAddress: "41, Mohd Ali Road, Minara Masjid, Near Zam Zam Sweet",
        addressLocality: "Mumbai",
        addressRegion: "Maharashtra",
        postalCode: "400003",
        addressCountry: "IN",
      },
      openingHoursSpecification: HOURS,
      sameAs: ["https://www.instagram.com/snattarwala"],
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      // Lets Next.js jump straight to the top when opening another page.
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${playfair.variable} h-full antialiased`}
    >
      <head>
        <link rel="preload" as="image" href="/logo.png" type="image/png" fetchPriority="high" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  // Suppress unhandled errors from buggy Chrome extensions (Urban VPN, coupon tools, etc.)
                  window.addEventListener('error', function(event) {
                    var filename = (event && (event.filename || '')) || '';
                    var message = (event && (event.message || '')) || '';
                    if (filename.includes('chrome-extension://') || message.includes('M_ID')) {
                      event.preventDefault();
                      event.stopImmediatePropagation();
                      return true;
                    }
                  }, true);

                  window.addEventListener('unhandledrejection', function(event) {
                    var reason = event && event.reason;
                    var stack = (reason && (reason.stack || reason.message || '')) || '';
                    if (stack.includes('chrome-extension://') || stack.includes('M_ID')) {
                      event.preventDefault();
                      event.stopImmediatePropagation();
                    }
                  }, true);

                  var clean = function(el) {
                    if (el && el.removeAttribute) {
                      if (el.hasAttribute('bis_skin_checked')) el.removeAttribute('bis_skin_checked');
                      if (el.hasAttribute('bis_register')) el.removeAttribute('bis_register');
                    }
                  };
                  var observer = new MutationObserver(function(mutations) {
                    for (var i = 0; i < mutations.length; i++) {
                      var m = mutations[i];
                      if (m.type === 'attributes' && (m.attributeName === 'bis_skin_checked' || m.attributeName === 'bis_register')) {
                        clean(m.target);
                      } else if (m.type === 'childList') {
                        for (var j = 0; j < m.addedNodes.length; j++) {
                          var node = m.addedNodes[j];
                          if (node.nodeType === 1) {
                            clean(node);
                            var children = node.querySelectorAll ? node.querySelectorAll('[bis_skin_checked], [bis_register]') : [];
                            for (var k = 0; k < children.length; k++) clean(children[k]);
                          }
                        }
                      }
                    }
                  });
                  observer.observe(document.documentElement, {
                    subtree: true,
                    attributes: true,
                    childList: true,
                    attributeFilter: ['bis_skin_checked', 'bis_register']
                  });
                } catch(e) {}
              })();
            `
          }}
        />
      </head>
      {loadGtm && <GoogleTagManager gtmId={GTM_ID} />}
      <body suppressHydrationWarning className="min-h-full flex flex-col font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd).replace(/</g, "\\u003c") }}
        />
        {/* Only needed when the customer pays; load it once the page is idle. */}
        <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
        <SmoothScroll>
          <MotionProvider>
            <CartProvider>
              <ScrollProgress />
              {children}
              <FloatingWhatsApp />
              <Chatbot />
              <CartDrawer />
            </CartProvider>
          </MotionProvider>
        </SmoothScroll>
      </body>
    </html>
  );
}
