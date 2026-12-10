"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  FiArrowRight,
  FiMail,
  FiPhone,
  FiMapPin,
  FiSend,
  FiCheckCircle,
} from "react-icons/fi";
import toast from "react-hot-toast";
import apiClient from "@/lib/api";
import { fadeInUp, defaultViewport } from "./animations";

const EMAIL_REGEX = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

export default function ContactSection() {
  const [contactForm, setContactForm] = useState({ name: "", email: "", message: "" });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formSubmitting) return;

    setFormError(null);
    setFormSuccess(null);

    const cleanName = contactForm.name.trim();
    const cleanEmail = contactForm.email.trim();
    const cleanMessage = contactForm.message.trim();

    if (!cleanName) {
      const msg = "Please enter your full name.";
      setFormError(msg);
      toast.error(msg);
      return;
    }

    if (!cleanEmail) {
      const msg = "Please enter your email address.";
      setFormError(msg);
      toast.error(msg);
      return;
    }

    if (!EMAIL_REGEX.test(cleanEmail)) {
      const msg = "Please enter a valid email address.";
      setFormError(msg);
      toast.error(msg);
      return;
    }

    if (!cleanMessage) {
      const msg = "Please enter your message.";
      setFormError(msg);
      toast.error(msg);
      return;
    }

    setFormSubmitting(true);
    try {
      const res = await apiClient.post(
        "/contact",
        {
          name: cleanName,
          message: cleanMessage,
          email: cleanEmail,
        },
        {
          redirectOn401: false,
        }
      );

      const data = await res.json().catch(() => null);
      const isApiError =
        !res.ok ||
        (typeof data?.statusCode === "number" && data.statusCode >= 400);

      if (isApiError) {
        const errMsg =
          data?.errorDescription ||
          data?.errorMessage ||
          data?.message ||
          data?.statusDescription ||
          data?.error ||
          (res.status === 503 || res.status === 502
            ? "Unable to reach the contact service. Please try again later."
            : `Failed to send message (HTTP ${res.status}).`);
        setFormError(errMsg);
        toast.error(errMsg);
        return;
      }

      const successMsg =
        data?.successMessage ||
        data?.data?.message ||
        data?.message ||
        "Thank you! Our enterprise solutions team will reach out promptly.";
      setFormSuccess(successMsg);
      toast.success(successMsg);
      setContactForm({ name: "", email: "", message: "" });
    } catch (err: any) {
      const errMsg = err?.message || "Network error. Please try again.";
      setFormError(errMsg);
      toast.error(errMsg);
    } finally {
      setFormSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-24 lg:py-32 bg-[#111B3C] text-white relative overflow-hidden">
      {/* 2D Static Radial Glows */}
      <div className="pointer-events-none absolute -bottom-32 -right-32 w-[600px] h-[600px] bg-[#FF6B35]/15 rounded-full blur-[180px]" />
      <div className="pointer-events-none absolute -top-32 -left-32 w-[600px] h-[600px] bg-[#7957FF]/15 rounded-full blur-[180px]" />

      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left: Call to Action Information */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={defaultViewport}
            variants={fadeInUp}
            className="lg:col-span-6 space-y-6 text-center lg:text-left"
          >
            <span className="px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-white/10 text-[#FF6B35] border border-white/10">
              Ready to Launch
            </span>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
              Ready to Manage Every Store From One Place?
            </h2>

            <p className="text-base sm:text-lg text-white/70 max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
              Bring your storefronts, products, orders and inventory together with one intelligent commerce platform.
              Start with a 14-day free trial or talk with an enterprise architect.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
              <Link
                href="/admin/register"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 text-sm sm:text-base font-bold text-white bg-[#FF6B35] hover:bg-[#E85E22] rounded-xl shadow-lg transition-all hover:scale-102"
              >
                <span>Get Started Free</span>
                <FiArrowRight className="w-4 h-4" />
              </Link>

              <a
                href="#contact-form"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm sm:text-base font-bold text-white bg-white/10 hover:bg-white/15 border border-white/20 rounded-xl transition-all"
              >
                <span>Contact Sales</span>
                <FiMail className="w-4 h-4" />
              </a>
            </div>

            <div className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-white/60">
              <span className="flex items-center gap-1.5">
                <FiPhone className="text-[#FF6B35]" /> +1 (800) 555-ZOHO
              </span>
              <span className="flex items-center gap-1.5">
                <FiMail className="text-[#7957FF]" /> enterprise@zoho-ecommerce.io
              </span>
              <span className="flex items-center gap-1.5">
                <FiMapPin className="text-emerald-400" /> Global Data Centers
              </span>
            </div>
          </motion.div>

          {/* Right: Contact Form */}
          <motion.div
            id="contact-form"
            initial="hidden"
            whileInView="visible"
            viewport={defaultViewport}
            variants={fadeInUp}
            className="lg:col-span-6 bg-white text-[#111B3C] rounded-3xl p-6 sm:p-8 shadow-2xl"
          >
            <h3 className="text-xl sm:text-2xl font-bold mb-1">
              Speak with an Enterprise Architect
            </h3>
            <p className="text-xs sm:text-sm text-[#737B8C] mb-6">
              Tell us about your multi-store architecture or existing Zoho setup.
            </p>

            <form onSubmit={handleContactSubmit} noValidate className="space-y-4">
              {formError && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700"
                >
                  {formError}
                </div>
              )}

              {formSuccess && (
                <div
                  role="status"
                  className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-700 flex items-center gap-2"
                >
                  <FiCheckCircle className="w-4 h-4 flex-shrink-0 text-emerald-600" />
                  <span>{formSuccess}</span>
                </div>
              )}

              <div>
                <label className="text-xs font-bold block mb-1 text-[#111B3C]">
                  Full Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  disabled={formSubmitting}
                  value={contactForm.name}
                  onChange={(e) => {
                    setContactForm({ ...contactForm, name: e.target.value });
                    if (formError) setFormError(null);
                  }}
                  placeholder="e.g. Alex Morgan"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E8EF] text-xs sm:text-sm text-[#111B3C] focus:outline-none focus:border-[#111B3C] focus:ring-1 focus:ring-[#111B3C] disabled:opacity-60"
                />
              </div>

              <div>
                <label className="text-xs font-bold block mb-1 text-[#111B3C]">
                  Business Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  disabled={formSubmitting}
                  value={contactForm.email}
                  onChange={(e) => {
                    setContactForm({ ...contactForm, email: e.target.value });
                    if (formError) setFormError(null);
                  }}
                  placeholder="alex@yourcompany.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E8EF] text-xs sm:text-sm text-[#111B3C] focus:outline-none focus:border-[#111B3C] focus:ring-1 focus:ring-[#111B3C] disabled:opacity-60"
                />
              </div>

              <div>
                <label className="text-xs font-bold block mb-1 text-[#111B3C]">
                  Store Network Overview / Message
                </label>
                <textarea
                  id="contact-message"
                  rows={3}
                  required
                  disabled={formSubmitting}
                  value={contactForm.message}
                  onChange={(e) => {
                    setContactForm({ ...contactForm, message: e.target.value });
                    if (formError) setFormError(null);
                  }}
                  placeholder="How many stores do you operate and which Zoho apps do you use?"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E8EF] text-xs sm:text-sm text-[#111B3C] focus:outline-none focus:border-[#111B3C] focus:ring-1 focus:ring-[#111B3C] disabled:opacity-60"
                />
              </div>

              <button
                type="submit"
                disabled={formSubmitting}
                className="w-full py-3.5 rounded-xl bg-[#111B3C] hover:bg-[#252B3A] text-white font-bold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {formSubmitting ? (
                  <span>Submitting inquiry...</span>
                ) : (
                  <>
                    <span>Send Consultation Request</span>
                    <FiSend className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

