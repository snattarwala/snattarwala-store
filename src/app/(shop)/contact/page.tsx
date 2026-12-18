"use client"

import { Container } from "@/components/layout/container"
import { MapPin, Phone, Mail, MessageCircle } from "lucide-react"
import { useEffect, useState } from "react"
import { Reveal, SectionHeading, StaggerGroup } from "@/components/motion/reveal"

/** Pulsing ring behind a map pin. */
function PinIcon() {
  return (
    <span className="relative mt-1 flex h-6 w-6 shrink-0 items-center justify-center">
      <span aria-hidden="true" className="hotspot-ring absolute inset-0 rounded-full border border-accent/70" />
      <MapPin className="relative w-6 h-6 text-accent" />
    </span>
  )
}

export default function ContactPage() {
  const phoneNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919082377314"

  // Today's opening hours are highlighted, in Mumbai time. Set after mount so
  // the server and browser render the same HTML first.
  const [isSunday, setIsSunday] = useState<boolean | null>(null)
  useEffect(() => {
    const day = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "Asia/Kolkata" }).format(new Date())
    setIsSunday(day === "Sun")
  }, [])

  const hoursRow = (today: boolean) =>
    `flex justify-between gap-4 max-w-xs rounded-md px-3 py-2 -mx-3 transition-colors duration-500 ${
      today ? "bg-accent/10 text-foreground font-medium" : ""
    }`

  return (
    <div className="bg-background min-h-screen py-24">
      <Container>
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-6">
          <SectionHeading as="h1" title="Get in Touch" titleClassName="text-4xl md:text-5xl" />
          <Reveal delay={0.3}>
            <p className="text-foreground/70 text-lg">
              Have a question about our fragrances, or need help finding your signature scent? We are here to assist you.
            </p>
          </Reveal>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          {/* Contact Info */}
          <StaggerGroup stagger={0.12} className="space-y-12">
            <div>
              <h2 className="font-heading text-2xl font-bold mb-6">Visit Our Store</h2>
              <div className="space-y-8">
                {/* Address 1 */}
                <div className="flex items-start space-x-4">
                  <PinIcon />
                  <div>
                    <p className="font-medium text-lg">Store 1 (Janjiker Street)</p>
                    <p className="text-foreground/70 mt-1 leading-relaxed">
                      137, Janjiker street opp Central restaurant,<br />
                      Near crowford Market, Masjid west<br />
                      MUMBAI 400003
                    </p>
                  </div>
                </div>

                {/* Address 2 */}
                <div className="flex items-start space-x-4">
                  <PinIcon />
                  <div>
                    <p className="font-medium text-lg">Store 2 (Minara Masjid)</p>
                    <p className="text-foreground/70 mt-1 leading-relaxed">
                      41, Mohd Ali Road, Minara Masjid,<br />
                      Near Zam Zam Sweet,<br />
                      Mumbai - 400003
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h2 className="font-heading text-2xl font-bold mb-6">Contact Us</h2>
              <div className="space-y-6">
                <div className="flex items-center space-x-4">
                  <Phone className="w-6 h-6 text-accent shrink-0" />
                  <p className="text-lg">+91 90823 77314</p>
                </div>
                <div className="flex items-center space-x-4">
                  <Mail className="w-6 h-6 text-accent shrink-0" />
                  <p className="text-lg">support@snattarwala.in</p>
                </div>
                <a 
                  href={`https://wa.me/${phoneNumber}?text=Hello, I have an inquiry.`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center space-x-4 group inline-flex"
                >
                  <div className="bg-[#25D366] p-2 rounded-full text-white">
                    <MessageCircle className="w-5 h-5" />
                  </div>
                  <p className="text-lg font-medium group-hover:text-accent transition-colors">Chat on WhatsApp</p>
                </a>
              </div>
            </div>

            <div>
              <h2 className="font-heading text-2xl font-bold mb-6">Store Hours</h2>
              <ul className="space-y-2 text-foreground/70">
                <li className={hoursRow(isSunday === false)}>
                  <span>Monday - Saturday:{isSunday === false && <span className="ml-2 rounded-full bg-accent px-2 py-0.5 align-middle text-[10px] font-bold uppercase tracking-wider text-black">Today</span>}</span>
                  <span>10:00 AM - 9:00 PM</span>
                </li>
                <li className={hoursRow(isSunday === true)}>
                  <span>Sunday:{isSunday === true && <span className="ml-2 rounded-full bg-accent px-2 py-0.5 align-middle text-[10px] font-bold uppercase tracking-wider text-black">Today</span>}</span>
                  <span>11:00 AM - 7:00 PM</span>
                </li>
              </ul>
            </div>
          </StaggerGroup>

          {/* Maps */}
          <Reveal direction="left" distance={40} delay={0.15} className="space-y-8">
            <div className="h-[400px] bg-secondary rounded-lg overflow-hidden relative shadow-[0_0_15px_rgba(212,175,55,0.4)] border border-accent/30 hover:shadow-[0_0_25px_rgba(212,175,55,0.7)] transition-all duration-500">
              <iframe 
                width="100%" 
                height="100%" 
                frameBorder="0" 
                scrolling="no" 
                marginHeight={0} 
                marginWidth={0} 
                src="https://maps.google.com/maps?q=137,+Janjiker+street+opp+Central+restaurant,+Near+crowford+Market,+Masjid+west+MUMBAI+400003&t=&z=15&ie=UTF8&iwloc=&output=embed"
                title="Store 1 Location"
                loading="lazy"
              ></iframe>
            </div>
            
            <div className="h-[400px] bg-secondary rounded-lg overflow-hidden relative shadow-[0_0_15px_rgba(212,175,55,0.4)] border border-accent/30 hover:shadow-[0_0_25px_rgba(212,175,55,0.7)] transition-all duration-500">
              <iframe 
                width="100%" 
                height="100%" 
                frameBorder="0" 
                scrolling="no" 
                marginHeight={0} 
                marginWidth={0} 
                src="https://maps.google.com/maps?q=41,+Mohd+Ali+Road,+Minara+Masjid,+Near+Zam+Zam+Sweet,+Mumbai+-+400003&t=&z=15&ie=UTF8&iwloc=&output=embed"
                title="Store 2 Location"
                loading="lazy"
              ></iframe>
            </div>
          </Reveal>
        </div>
      </Container>
    </div>
  )
}
