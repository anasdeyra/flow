import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { SocialAuthButton } from "./auth/social-auth-button";

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-32 pb-24 sm:pt-48 sm:pb-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-8 flex justify-center">
            <div className="relative rounded-full px-3 py-1 text-sm leading-6 text-muted-foreground ring-1 ring-foreground/10 hover:ring-foreground/20 transition-all">
              Announcing our $2M seed round.{" "}
              <a href="#" className="font-semibold text-primary">
                Read more <span aria-hidden="true">&rarr;</span>
              </a>
            </div>
          </div>
          <h1 className="text-5xl font-bold tracking-tight text-foreground sm:text-7xl">
            Software project management,{" "}
            <span className="bg-gradient-to-r from-primary to-primary/50 bg-clip-text text-transparent">
              remastered.
            </span>
          </h1>
          <p className="mt-8 text-lg leading-8 text-muted-foreground max-w-2xl mx-auto">
            Flow is the ultra-fast way for teams to plan, track, and deliver software. No more
            complex configurations. Just pure engineering focus.
          </p>
          <div className="mt-10 flex items-center justify-center gap-x-6">
            <SocialAuthButton
              showIcon={false}
              provider="gitlab"
              size="lg"
              className="h-14 px-10 rounded-2xl font-bold text-lg shadow-2xl shadow-primary/30"
            >
              Start getting work done
            </SocialAuthButton>
          </div>
        </div>

        {/* Dashboard Preview (Pure CSS/Tailwind) */}
        <div className="mt-20 flow-root">
          <div className="-m-2 rounded-3xl bg-foreground/5 p-3 ring-1 ring-inset ring-foreground/10 lg:-m-4 lg:rounded-[2rem] lg:p-4 backdrop-blur-sm shadow-2xl overflow-hidden group">
            {/* Decorative Background for Previews */}
            <div
              className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80"
              aria-hidden="true"
            >
              <div className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-primary to-[#9089fc] opacity-10 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]" />
            </div>

            <div className="relative rounded-2xl bg-background/50 border border-foreground/5 shadow-2xl overflow-hidden">
              {/* Mock UI Header */}
              <div className="border-b border-foreground/5 bg-background/80 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-1.5">
                    <div className="size-2.5 rounded-full bg-red-500/50" />
                    <div className="size-2.5 rounded-full bg-yellow-500/50" />
                    <div className="size-2.5 rounded-full bg-green-500/50" />
                  </div>
                  <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground/60">
                    <div className="size-4 rounded bg-muted-foreground/10" />
                    Dashboard
                  </div>
                </div>
              </div>

              {/* Mock UI Content (Skeleton) */}
              <div className="p-8 space-y-8">
                <div className="flex gap-4">
                  <div className="h-32 flex-1 rounded-2xl bg-muted/20 border border-foreground/5 animate-pulse" />
                  <div className="h-32 flex-1 rounded-2xl bg-muted/20 border border-foreground/5 animate-pulse delay-75" />
                  <div className="h-32 flex-1 rounded-2xl bg-muted/20 border border-foreground/5 animate-pulse delay-150" />
                </div>
                <div className="space-y-4">
                  <div className="h-4 w-48 rounded bg-muted/30" />
                  <div className="h-64 rounded-2xl bg-muted/10 border border-foreground/5" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
