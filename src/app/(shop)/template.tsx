/**
 * Re-mounts on every storefront navigation, so each page plays a short
 * CSS "focus-in" entrance and a thin gold hairline sweeps across the top.
 * It is a Server Component and runs before hydration, so it adds no
 * JavaScript and does not delay interactivity.
 */
export default function ShopTemplate({ children }: { children: React.ReactNode }) {
  return (
    <>
      <span aria-hidden="true" className="route-hairline" />
      <div className="page-enter">{children}</div>
    </>
  )
}
