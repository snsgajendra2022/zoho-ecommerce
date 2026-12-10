import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <main className="grid min-h-full place-items-center bg-[var(--bg-surface)] px-6 py-24 sm:py-32 lg:px-8">
        <div className="text-center">
          <p className="text-sm font-bold bg-[var(--hover-bg)] text-[var(--text-primary)] py-1.5 px-4 rounded-full inline-block border border-[var(--border-color)] mb-2">
            404
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            Product not found
          </h1>
          <p className="mt-4 text-sm text-[var(--text-secondary)] max-w-md mx-auto">
            Sorry, we couldn’t find the product you’re looking for. It may have been discontinued or moved.
          </p>
          <div className="mt-8 flex items-center justify-center gap-4 max-[350px]:flex-col">
            <Link
              href="/"
              className="rounded-lg bg-[var(--btn-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--btn-primary-text)] shadow-subtle hover:bg-[var(--btn-primary-hover)] transition-colors"
            >
              Go back home
            </Link>
            <Link
              href="#"
              className="text-sm font-semibold text-[var(--text-primary)] hover:underline hover:underline-offset-4"
            >
              Contact support <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
