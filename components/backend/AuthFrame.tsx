"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { useI18n } from "@/providers/I18nProvider";

/**
 * Shared frame for every sign-in, sign-up and account page: blurred video background, a white
 * card with the video showcase on the left and the form on the right.
 */
export function AuthFrame({
  title,
  subtitle,
  children,
  formWidth = "max-w-[400px]",
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  formWidth?: string;
}) {
  const { language, setLanguage, t } = useI18n();
  return (
    <main className="relative flex min-h-screen w-full items-center justify-center overflow-x-hidden bg-[#061A14] px-4 py-8 sm:px-6 lg:px-10">
      <video
        src="/login-video.mp4"
        poster="/login-image.png"
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover opacity-55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#051C15]/60 backdrop-blur-[2px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_20%,rgba(2,12,9,0.75)_100%)]"
      />

      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 grid w-full max-w-[1040px] grid-cols-1 rounded-[16px] bg-white p-2 shadow-[0_28px_70px_rgba(0,0,0,0.5)] lg:min-h-[600px] lg:grid-cols-12"
      >
        <div className="relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-[12px] bg-[#08221A] p-6 sm:p-7 lg:col-span-6 lg:min-h-full">
          <video
            src="/login-video.mp4"
            poster="/login-image.png"
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/40 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#061A14]/95 via-[#061A14]/50 to-transparent" />

          <div className="relative z-10 flex items-center justify-between">
            <Link href="/" className="group inline-flex items-center gap-2.5">
              <Image
                src="/logo_main.png"
                alt="Wastrica"
                width={26}
                height={26}
                style={{ width: "auto", height: "auto" }}
                className="h-6 w-auto object-contain brightness-0 invert transition-transform group-hover:scale-105"
                priority
              />
              <span className="text-[16px] font-extrabold uppercase tracking-wider text-white">
                Wastrica
              </span>
            </Link>
          </div>

          <div className="relative z-10 max-w-[480px] space-y-2 pt-6">
            <h2 className="text-[24px] font-black leading-tight text-white sm:text-[28px]">
              {t("auth.tagline")}
            </h2>
            <p className="text-[13.5px] leading-relaxed text-emerald-100/90">
              Connect facilities with smart IoT weighing, verified recycling
              diversion, and automated REMA regulatory reporting.
            </p>
          </div>
        </div>

        <div className="relative flex flex-col justify-between bg-white px-7 py-7 sm:px-11 sm:py-8 lg:col-span-6">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#64748B] transition hover:text-[#0F172A]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Home</span>
            </Link>
            <div className="inline-flex items-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-0.5">
              {(["en", "rw"] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  aria-pressed={language === lang}
                  className={`rounded px-2.5 py-1 text-[11px] font-bold uppercase transition ${
                    language === lang
                      ? "bg-[#083D32] text-white"
                      : "text-[#64748B] hover:text-[#0F172A]"
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>

          <div className={`mx-auto my-auto w-full ${formWidth} py-4`}>
            <h1 className="text-[26px] font-extrabold uppercase tracking-tight text-[#0F172A] sm:text-[30px]">
              {title}
            </h1>
            <p className="mt-1 text-[13.5px] text-[#64748B]">{subtitle}</p>
            <div className="mt-5">{children}</div>
          </div>
          <div className="hidden lg:block" />
        </div>
      </motion.div>
    </main>
  );
}

/** Field styles from the design, shared by the auth pages. */
export const authInput =
  "w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-[13.5px] text-[#0F172A] placeholder-[#94A3B8] outline-none transition focus:border-[#083D32] focus:ring-2 focus:ring-[#083D32]/15 disabled:bg-[#F8FAFC]";
export const authLabel = "mb-1 block text-[13px] font-semibold text-[#1E293B]";
export const authPrimaryButton =
  "flex w-full items-center justify-center gap-2 rounded-lg bg-[#083D32] px-4 py-3 text-[14px] font-semibold text-white shadow-xs transition hover:bg-[#052922] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60";
export const authSecondaryButton =
  "flex items-center justify-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-4 py-3 text-[13.5px] font-semibold text-[#1E293B] transition hover:bg-[#F8FAFC]";
