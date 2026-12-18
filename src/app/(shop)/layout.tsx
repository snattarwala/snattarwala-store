import { OfferBar } from "@/components/layout/offer-bar"
import { Navbar } from "@/components/layout/navbar"
import { Footer } from "@/components/layout/footer"
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav"
import { IntroGate } from "@/components/layout/intro-gate"
import { INTRO_SEEN_KEY } from "@/lib/intro"

// Runs while the HTML is parsed, before first paint: visitors who have already
// seen the intro this session get `data-intro-seen`, which hides the overlay.
const introSeenScript = `try{if(sessionStorage.getItem(${JSON.stringify(
  INTRO_SEEN_KEY
)}))document.documentElement.setAttribute("data-intro-seen","")}catch(e){}`

export default function ShopLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="sn-site flex flex-col min-h-screen">
      <script dangerouslySetInnerHTML={{ __html: introSeenScript }} />
      {/* Without JavaScript the intro can't finish, so skip it and show the site. */}
      <noscript>
        <style>{`.sn-intro{display:none!important}.sn-site>*{visibility:visible!important}`}</style>
      </noscript>
      <IntroGate />
      <OfferBar />
      <Navbar />
      <main className="flex-grow">
        {children}
      </main>
      <Footer />
      <MobileBottomNav />
    </div>
  )
}
