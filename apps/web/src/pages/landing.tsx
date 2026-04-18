import { Navbar } from "@/components/navbar";
import { Hero } from "@/components/hero";
import { Features } from "@/components/features";
import { ProjectChart } from "@/components/project-chart";
import { Footer } from "@/components/footer";

export function LandingPage() {
  return (
    <div className="relative min-h-screen bg-background text-foreground selection:bg-primary/10 selection:text-primary">
      {/* Visual Grain Overlay */}
      <div className="pointer-events-none fixed inset-0 z-50 opacity-[0.03] mix-blend-overlay">
        <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
          <filter id="noise">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.65"
              numOctaves="3"
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#noise)" />
        </svg>
      </div>

      <Navbar />

      <main>
        <Hero />

        {/* Trusted By Section (Simple and Clean) */}
        <section className="border-y border-foreground/5 bg-muted/20 py-12">
          <div className="mx-auto max-w-7xl px-6 text-center">
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground/60 mb-8">
              Powering modern engineering teams
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-8 opacity-40 grayscale grayscale-100">
              <div className="text-xl font-bold tracking-tighter">METIS</div>
              <div className="text-xl font-bold tracking-tighter">ACME</div>
              <div className="text-xl font-bold tracking-tighter">PRISM</div>
              <div className="text-xl font-bold tracking-tighter">QUANTUM</div>
              <div className="text-xl font-bold tracking-tighter">FLUX</div>
            </div>
          </div>
        </section>

        <Features />

        {/* Performance & Analytics Section */}
        <section
          id="analytics"
          className="py-24 sm:py-32 border-t border-foreground/5"
        >
          <div className="mx-auto max-w-7xl px-6 gap-16 lg:flex lg:items-center">
            <div className="max-w-xl lg:flex-none">
              <h2 className="text-base font-semibold text-primary">
                Analytics
              </h2>
              <p className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Measure team velocity with precision.
              </p>
              <p className="mt-6 text-lg text-muted-foreground">
                Understand your engineering capacity, identify bottlenecks, and
                ship high-quality code faster with built-in performance
                insights.
              </p>
              <div className="mt-8 flex gap-4">
                <div className="bg-muted/30 p-4 rounded-xl border border-foreground/5 flex-1">
                  <p className="text-2xl font-bold">12ms</p>
                  <p className="text-sm text-muted-foreground">
                    Avg. Sync Speed
                  </p>
                </div>
                <div className="bg-muted/30 p-4 rounded-xl border border-foreground/5 flex-1">
                  <p className="text-2xl font-bold">99.9%</p>
                  <p className="text-sm text-muted-foreground">Uptime SLA</p>
                </div>
              </div>
            </div>
            <div className="mt-16 flex-1 lg:mt-0">
              <ProjectChart />
            </div>
          </div>
        </section>

        {/* Minimal CTA Section */}
        <section className="relative overflow-hidden py-24 sm:py-32">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_50%,rgba(var(--primary-rgb),0.05),transparent_70%)]" />
          <div className="mx-auto max-w-7xl px-6 text-center">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Ready to streamline your workflow?
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground">
              Join the growing number of teams using Flow to deliver
              high-quality software faster.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <button className="rounded-xl bg-primary px-8 py-4 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 hover:scale-[1.02] active:scale-[0.98]">
                Start your team for free
              </button>
              <button className="text-sm font-semibold leading-6 text-foreground transition-all hover:text-primary transition-colors">
                Contact sales <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
