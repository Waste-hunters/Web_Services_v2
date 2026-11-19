import Link from "next/link";
import Image from "next/image";

export function AuthFrame({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <main className="relative min-h-screen bg-[#061A14] px-4 py-10 text-[#102A22] sm:px-8">
      <video
        src="/login-video.mp4"
        poster="/login-image.png"
        autoPlay
        loop
        muted
        playsInline
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
      />
      <div className="relative mx-auto max-w-5xl">
        <Link href="/" className="mb-8 inline-block text-sm text-white">
          ← Back to Wastrica
        </Link>
        <div className="overflow-hidden rounded-3xl border border-white/10 bg-white shadow-2xl lg:grid lg:grid-cols-[.65fr_1fr]">
          <aside className="bg-[#01402E] p-8 text-white lg:p-10">
            <Image
              src="/logo-white.png"
              alt="Wastrica"
              width={160}
              height={50}
              className="mb-12 h-auto w-40"
              priority
            />
            <p className="mb-4 text-xs font-semibold uppercase tracking-[.2em] text-emerald-200">
              Waste intelligence
            </p>
            <h1 className="text-4xl font-semibold leading-tight">
              Know your waste.
              <br />
              Grow your value.
            </h1>
            <p className="mt-6 text-sm leading-relaxed text-emerald-100/80">
              Manage your business locations, connected bins and waste
              measurements in one place.
            </p>
          </aside>
          <section className="p-6 sm:p-10">
            <h2 className="text-3xl font-semibold">{title}</h2>
            <p className="mb-7 mt-3 text-sm text-[#5A6F66]">{subtitle}</p>
            {children}
          </section>
        </div>
      </div>
    </main>
  );
}
