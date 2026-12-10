import LandingPage from "@/components/LandingPage";

export const metadata = {
  title: "Zoho Multi-Commerce – One Platform. Every Store. Complete Control.",
  description:
    "Launch, manage and grow multiple online stores with the power of Zoho Commerce. Manage products, orders, inventory and customers from one intelligent platform.",
  keywords:
    "zoho commerce, multi-store, multi-tenant ecommerce, online store builder, inventory sync, order fulfillment, B2B ecommerce, zoho integration, SaaS ecommerce",
  openGraph: {
    title: "Zoho Multi-Commerce – One Platform. Every Store. Complete Control.",
    description:
      "Launch, manage and grow multiple online stores with the power of Zoho Commerce. Manage products, orders, inventory and customers from one intelligent platform.",
    type: "website",
  },
};

export default function Home() {
  return <LandingPage />;
}
