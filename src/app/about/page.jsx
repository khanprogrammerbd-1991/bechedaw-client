import Link from "next/link";

export const metadata = {
  title: "About Us | Bechedaw.com",
  description:
    "Learn how Bechedaw.com makes buying and selling pre-owned goods safe across Bangladesh.",
};

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-5xl space-y-12 px-4 py-12">
      <section className="space-y-4 text-center">
        <h1 className="text-3xl font-bold sm:text-4xl">About Bechedaw.com</h1>
        <p className="mx-auto max-w-2xl text-base text-base-content/75">
          Bechedaw.com is a community marketplace built to make buying and selling
          pre-owned items across Bangladesh simple, transparent, and safe.
        </p>
      </section>

      <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <article className="card border border-base-300 bg-base-100 p-6">
          <h2 className="text-lg font-semibold">Verified Sellers &amp; Listings</h2>
          <p className="mt-2 text-sm text-base-content/70">
            Every seller application and product listing is reviewed by an admin
            before appearing publicly on the marketplace.
          </p>
        </article>

        <article className="card border border-base-300 bg-base-100 p-6">
          <h2 className="text-lg font-semibold">Protected Payments</h2>
          <p className="mt-2 text-sm text-base-content/70">
            Checkout runs through Stripe using server-locked prices directly from
            our database—preventing price tampering.
          </p>
        </article>

        <article className="card border border-base-300 bg-base-100 p-6">
          <h2 className="text-lg font-semibold">Smart Discovery</h2>
          <p className="mt-2 text-sm text-base-content/70">
            Filter by category, sort by price, or ask our built-in AI Shopping
            Assistant to find the best match for your budget.
          </p>
        </article>
      </section>

      <section className="rounded-box border border-base-300 bg-base-200 p-8 text-center">
        <h2 className="text-2xl font-bold">Ready to Get Started?</h2>
        <p className="mt-2 text-sm text-base-content/75">
          Browse verified listings or create a seller account today.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/listings" className="btn btn-primary btn-sm">
            Browse Listings
          </Link>
          <Link href="/contact" className="btn btn-outline btn-sm">
            Contact Support
          </Link>
        </div>
      </section>
    </main>
  );
}
