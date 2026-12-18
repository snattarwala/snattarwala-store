"use client"

import { Hero } from "@/components/home/hero"
import { Container } from "@/components/layout/container"
import { motion } from "framer-motion"
import Link from "next/link"
import { Reveal, SectionHeading, StaggerGroup, LUXE_EASE } from "@/components/motion/reveal"
import { Marquee } from "@/components/motion/effects"
import { MapPin, MessageCircle, Star, ArrowRight } from "lucide-react"
import { ProductCard } from "@/components/product/product-card"
import { useEffect, useState } from "react"
import { getPublicProducts, PublicProduct } from "@/lib/public-service"
import { getAdminCategories, AdminCategory } from "@/lib/admin-service"
import { getPublicTestimonials } from "@/lib/store-settings-service"
import { AttarSeriesSection } from "@/components/home/wholesale"

export default function Home() {
  const [products, setProducts] = useState<PublicProduct[]>([])
  const [categories, setCategories] = useState<AdminCategory[]>([])
  const [testimonials, setTestimonials] = useState<any[]>([])

  useEffect(() => {
    getPublicProducts().then(setProducts)
    getAdminCategories().then(cats => {
      // Show categories that have products, or all if none have counts yet
      setCategories(cats.length > 0 ? cats : [])
    })
    getPublicTestimonials().then(setTestimonials)
  }, [])

  const featuredProducts = products.filter(p => p.isFeatured).slice(0, 4)
  const bestsellers = products.filter(p => p.isBestseller).slice(0, 4)
  const newArrivals = products.filter(p => p.isNewArrival).slice(0, 4)

  // Active categories from DB
  const activeCategories = categories.filter(c => c.isActive !== false)
  const displayCategories = activeCategories.length > 0 ? activeCategories : [
    { id: '1', name: 'Attars', slug: 'attars', imageUrl: '/categories/attars.jpg', description: '', productsCount: 0, isActive: true },
    { id: '2', name: 'Perfumes', slug: 'perfumes', imageUrl: '/categories/perfumes.jpg', description: '', productsCount: 0, isActive: true },
    { id: '3', name: 'Bakhoor', slug: 'bakhoor', imageUrl: '/categories/bakhoor.jpg', description: '', productsCount: 0, isActive: true },
  ]

  const families = ['Oud', 'Musk', 'Woody', 'Floral', 'Amber', 'Citrus']

  return (
    <>
      <Hero products={products} />
      <AttarSeriesSection />

      {/* Cinematic marquee ribbon */}
      <div className="border-y border-border/50 bg-slate-950 py-5 text-white/85">
        <Marquee
          items={["SN AttarWala", ...families, "Pure Attars", "Luxury Perfumes", "Royal Bakhoor"]}
          className="font-heading text-xl md:text-2xl italic tracking-wide"
        />
      </div>

      {/* Shop by Category */}
      <section className="py-24 bg-background">
        <Container>
          <SectionHeading title="Shop by Category" className="mb-16" />

          <StaggerGroup stagger={0.14} className={`grid grid-cols-1 ${
            displayCategories.length === 2
              ? 'sm:grid-cols-2 max-w-4xl mx-auto'
              : displayCategories.length === 4
              ? 'sm:grid-cols-2 lg:grid-cols-4'
              : 'sm:grid-cols-2 md:grid-cols-3'
          } gap-8`}>
            {displayCategories.map((category) => {
              const subtitle = category.slug === 'attars'
                ? 'Pure Concentrated Oils'
                : category.slug === 'perfumes'
                ? 'Luxury Eau De Parfum'
                : 'Royal Incense & Oudh'

              return (
                <div
                  key={category.id || category.name}
                  className="group cursor-pointer"
                >
                  <Link href={`/shop?category=${category.slug}`} className="block">
                    <motion.div
                      initial={{ clipPath: "inset(10% 8% 10% 8% round 6px)" }}
                      whileInView={{ clipPath: "inset(0% 0% 0% 0% round 6px)" }}
                      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
                      transition={{ duration: 1.3, ease: LUXE_EASE }}
                      className="relative h-[480px] overflow-hidden rounded-md mb-4 bg-secondary/20 border border-border/50 group-hover:border-accent/60 transition-[border-color,box-shadow] duration-500 shadow-md group-hover:shadow-[0_20px_45px_rgba(212,175,55,0.22)]"
                    >
                      {/* Outer layer settles in on entrance, inner layer zooms on hover */}
                      <motion.div
                        initial={{ scale: 1.25 }}
                        whileInView={{ scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 1.8, ease: LUXE_EASE }}
                        className="absolute inset-0"
                      >
                        <img
                          src={category.imageUrl || `/categories/${category.slug}.jpg`}
                          alt={category.name}
                          loading="lazy"
                          decoding="async"
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-110"
                        />
                      </motion.div>
                      {/* Subtle bottom gradient so the bottle & logo are completely visible and prominent */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent opacity-80 group-hover:opacity-60 transition-opacity z-10" />

                      {/* Bottom card content */}
                      <div className="absolute bottom-0 inset-x-0 p-6 flex flex-col items-center justify-end z-20 text-center">
                        <span className="text-[11px] uppercase tracking-[0.25em] text-accent font-semibold mb-1 opacity-90 group-hover:opacity-100 transition-opacity">
                          {subtitle}
                        </span>
                        <h3 className="text-white font-heading font-bold tracking-widest uppercase text-2xl drop-shadow-md group-hover:text-accent transition-colors">
                          {category.name}
                        </h3>
                        <p className="text-[11px] font-semibold text-white/70 mt-2 group-hover:text-accent transition-all duration-500 uppercase tracking-widest flex items-center justify-center gap-1.5 transform translate-y-1 group-hover:translate-y-0 opacity-80 group-hover:opacity-100">
                          Explore Collection <ArrowRight className="w-3.5 h-3.5 transition-transform duration-500 group-hover:translate-x-1" />
                        </p>
                        <span className="mt-3 block h-px w-0 bg-accent transition-all duration-700 ease-out group-hover:w-16" />
                      </div>
                    </motion.div>
                  </Link>
                </div>
              )
            })}
          </StaggerGroup>
        </Container>
      </section>

      {/* Featured Fragrances */}
      {featuredProducts.length > 0 && (
        <section className="py-24 bg-secondary/10 border-t border-b border-border/50">
          <Container>
            <div className="flex items-end justify-between mb-12">
              <SectionHeading title="Featured Fragrances" align="left" />
              <Link href="/shop" className="group hidden sm:flex items-center space-x-2 text-xs font-semibold uppercase tracking-widest hover:text-accent transition-colors">
                <span className="link-underline">View All</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>

            <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </StaggerGroup>

            <div className="mt-10 sm:hidden flex justify-center">
              <Link href="/shop" className="btn-sheen flex items-center space-x-2 text-xs font-semibold uppercase tracking-widest hover:text-accent hover:border-accent transition-colors border border-border px-6 py-3 rounded-sm">
                <span>View All Collection</span>
              </Link>
            </div>
          </Container>
        </section>
      )}

      {/* Explore Fragrance Families */}
      <section className="py-24 bg-background">
        <Container>
          <div className="mb-16">
            <SectionHeading title="Fragrance Families" rule={false} />
            <Reveal delay={0.25}>
              <p className="text-foreground/60 text-sm max-w-2xl mx-auto leading-relaxed text-center">
                Discover your perfect scent profile by exploring our curated fragrance families, from deep woody ouds to refreshing citrus blends.
              </p>
            </Reveal>
          </div>

          <motion.div
            className="flex flex-wrap justify-center gap-4 max-w-4xl mx-auto"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "0px 0px -8% 0px" }}
            variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.07 } } }}
          >
            {families.map((family) => (
              <motion.div
                key={family}
                variants={{
                  hidden: { opacity: 0, y: 20, scale: 0.9 },
                  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.6, ease: LUXE_EASE } },
                }}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.96 }}
              >
                <Link
                  href="/shop"
                  className="group relative isolate block overflow-hidden px-8 py-4 border border-border/50 bg-secondary/5 hover:border-accent text-foreground hover:text-accent transition-[color,border-color,box-shadow] duration-300 rounded-sm font-heading text-lg tracking-wide shadow-sm hover:shadow-[0_10px_25px_rgba(212,175,55,0.15)]"
                >
                  {/* Gold wash rises from below on hover */}
                  <span aria-hidden="true" className="absolute inset-0 -z-10 translate-y-full bg-accent/10 transition-transform duration-500 ease-out group-hover:translate-y-0" />
                  {family}
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </Container>
      </section>

      {/* New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="py-24 bg-secondary/10 border-t border-border/50">
          <Container>
            <div className="flex items-end justify-between mb-12">
              <SectionHeading title="New Arrivals" align="left" />
            </div>

            <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {newArrivals.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </StaggerGroup>
          </Container>
        </section>
      )}

      {/* Bestsellers */}
      {bestsellers.length > 0 && (
        <section className="py-24 bg-background">
          <Container>
            <div className="flex items-end justify-between mb-12">
              <SectionHeading title="Bestsellers" align="left" />
            </div>

            <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {bestsellers.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </StaggerGroup>
          </Container>
        </section>
      )}

      {/* Testimonials */}
      <section className="py-24 bg-secondary/30">
        <Container>
          <div className="text-center mb-16">
            <SectionHeading title="What Our Clients Say" rule={false} titleClassName="tracking-normal" />
            <motion.div
              className="flex justify-center items-center gap-2 text-yellow-500 mb-4"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.08, delayChildren: 0.3 } } }}
            >
              {[0, 1, 2, 3, 4].map((i) => (
                <motion.span
                  key={i}
                  variants={{
                    hidden: { opacity: 0, scale: 0, rotate: -45 },
                    visible: { opacity: 1, scale: 1, rotate: 0, transition: { type: "spring", stiffness: 420, damping: 16 } },
                  }}
                >
                  <Star className="w-5 h-5 fill-current" />
                </motion.span>
              ))}
            </motion.div>
            <Reveal delay={0.5}>
              <p className="text-foreground/60 text-sm uppercase tracking-widest font-semibold">Based on 500+ Google Reviews</p>
            </Reveal>
          </div>

          <StaggerGroup stagger={0.14} className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {(testimonials.length > 0 ? testimonials : [
              { id: '1', customerName: "Rahul S.", rating: 5, text: "Absolutely phenomenal quality. The Oud Wood Intense lasted on my skin for over 12 hours. Best perfume store in Mumbai!" },
              { id: '2', customerName: "Priya M.", rating: 5, text: "Beautiful presentation and the fragrance is divine. The customer service via WhatsApp was incredibly helpful in choosing my signature scent." },
              { id: '3', customerName: "Amit K.", rating: 5, text: "I bought 'For Her' as a gift and my wife loves it. Premium experience from ordering to unboxing. Highly recommended." }
            ]).slice(0, 3).map((review: any, i: number) => (
              <div
                key={review.id || i}
                className="bg-background p-8 rounded-lg shadow-sm border border-border/50 transition-all duration-500 hover:-translate-y-1.5 hover:border-accent/40 hover:shadow-[0_18px_40px_rgba(212,175,55,0.12)]"
              >
                <div className="flex gap-1 text-yellow-500 mb-4">
                  {[1,2,3,4,5].map(star => <Star key={star} className={`w-4 h-4 ${star <= review.rating ? 'fill-current' : 'text-border'}`} />)}
                </div>
                <p className="text-foreground/80 italic mb-6 leading-relaxed">"{review.text || review.review_text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold">
                    {(review.customerName || review.customer_name || 'C').charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm">{review.customerName || review.customer_name}</h4>
                    <p className="text-[10px] text-foreground/50 uppercase tracking-widest">Verified Buyer</p>
                  </div>
                  <img src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg" alt="Google" className="w-4 h-4 ml-auto" />
                </div>
              </div>
            ))}
          </StaggerGroup>
        </Container>
      </section>

      {/* Mumbai Store */}
      <section className="py-24 bg-slate-900 text-slate-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/2 h-full opacity-10 pointer-events-none">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full fill-current">
            <polygon points="0,100 100,0 100,100" />
          </svg>
        </div>

        <Container className="relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <Reveal direction="right" distance={50} className="flex flex-col space-y-4">
              <div className="h-[250px] rounded-sm overflow-hidden bg-slate-100/10 relative">
                <iframe
                  src="https://maps.google.com/maps?q=137,+Janjiker+street+opp+Central+restaurant,+Near+crowford+Market,+Masjid+west+MUMBAI+400003&t=&z=15&ie=UTF8&iwloc=&output=embed"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen={false}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="rounded-sm shadow-[0_0_15px_rgba(212,175,55,0.4)] border border-accent/30 hover:shadow-[0_0_25px_rgba(212,175,55,0.7)] transition-all duration-500"
                ></iframe>
              </div>
              <div className="h-[250px] rounded-sm overflow-hidden bg-slate-100/10 relative">
                <iframe
                  src="https://maps.google.com/maps?q=41,+Mohd+Ali+Road,+Minara+Masjid,+Near+Zam+Zam+Sweet,+Mumbai+-+400003&t=&z=15&ie=UTF8&iwloc=&output=embed"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen={false}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="rounded-sm shadow-[0_0_15px_rgba(212,175,55,0.4)] border border-accent/30 hover:shadow-[0_0_25px_rgba(212,175,55,0.7)] transition-all duration-500"
                ></iframe>
              </div>
            </Reveal>
            <Reveal direction="left" distance={50} delay={0.15} className="space-y-8">
              <h2 className="text-4xl md:text-5xl font-heading font-bold tracking-tight">Visit Our Boutiques</h2>
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <MapPin className="w-6 h-6 text-accent shrink-0 mt-1" />
                  <div>
                    <h4 className="font-semibold text-lg tracking-wide">Store 1 (Janjiker Street)</h4>
                    <p className="text-slate-300 leading-relaxed mt-2 text-sm">
                      137, Janjiker street opp Central restaurant,<br />
                      Near crowford Market, Masjid west<br />
                      MUMBAI 400003
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <MapPin className="w-6 h-6 text-accent shrink-0 mt-1" />
                  <div>
                    <h4 className="font-semibold text-lg tracking-wide">Store 2 (Minara Masjid)</h4>
                    <p className="text-slate-300 leading-relaxed mt-2 text-sm">
                      41, Mohd Ali Road, Minara Masjid,<br />
                      Near Zam Zam Sweet,<br />
                      Mumbai - 400003
                    </p>
                  </div>
                </div>
              </div>
              <div className="pt-4 flex flex-col sm:flex-row gap-4">
                <a href="https://maps.google.com" target="_blank" rel="noopener noreferrer" className="btn-sheen px-6 py-3 bg-accent text-slate-900 font-semibold tracking-widest text-xs text-center hover:bg-accent/90 transition-colors uppercase rounded-sm">
                  Get Directions
                </a>
                <a href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919082377314'}`} target="_blank" rel="noopener noreferrer" className="btn-sheen px-6 py-3 border border-slate-300 text-slate-300 font-semibold tracking-widest text-xs text-center hover:bg-slate-100/10 transition-colors uppercase flex items-center justify-center space-x-2 rounded-sm">
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Us</span>
                </a>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

    </>
  )
}
