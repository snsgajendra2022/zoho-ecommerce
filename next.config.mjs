process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

const REST_API_URL = process.env.REST_API_URL;
if (!REST_API_URL) {
  throw new Error("REST_API_URL environment variable is required");
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  // om-ai-assistant: no webpack/transpile config — package ships Next-safe ESM.
  experimental: {
    optimizePackageImports: [
      "react-icons",
      "react-icons/fi",
      "react-icons/fa6",
      "react-icons/md",
      "react-icons/fa",
      "react-icons/bi",
      "react-icons/ai",
      "react-icons/hi",
      "react-icons/io5",
      "react-icons/bs",
      "framer-motion",
      "date-fns",
      "@headlessui/react",
      "flowbite-react",
      "react-hot-toast",
      "dompurify",
      "zod",
      "lucide-react",
    ],
  },
  allowedDevOrigins: ["0.0.0.0","192.168.1.230", "127.0.0.1", "localhost"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "placehold.co", port: "" },
      { protocol: "https", hostname: "192.168.1.42", port: "8443" },
      { protocol: "https", hostname: "127.0.0.1", port: "8443" },
      { protocol: "https", hostname: "localhost", port: "8443" },
      { protocol: "https", hostname: "192.168.1.230", port: "8443" },
      { protocol: "https", hostname: "**.zoho.com" },
      { protocol: "https", hostname: "**.amazonaws.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "cdn.pixabay.com" },
    ],
  },
  env: {
    REST_API_URL: REST_API_URL,
    NEXT_PUBLIC_REST_API_URL: REST_API_URL,
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-XSS-Protection", value: "1; mode=block" },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      { source: "/categories", destination: "/api/categories" },
      { source: "/categories/:id", destination: "/api/categories/:id" },
      { source: "/collections", destination: "/api/collections" },
      { source: "/collections/sync", destination: "/api/collections/sync" },
      {
        source: "/zoho/collections/sync",
        destination: "/api/zoho/collections/sync",
      },
      { source: "/orders", destination: "/api/orders" },
      { source: "/orders/sync", destination: "/api/orders/sync" },
      { source: "/zoho/orders/sync", destination: "/api/zoho/orders/sync" },
      { source: "/orders/:id", destination: "/api/orders/:id" },
      { source: "/password/forgot", destination: "/api/password/forgot" },
      { source: "/password/reset", destination: "/api/password/reset" },
      {
        source: "/CreateShippingAddres",
        destination: "/api/CreateShippingAddress",
      },
      {
        source: "/CreateShippingAddress",
        destination: "/api/CreateShippingAddress",
      },
      {
        source: "/createShippingAddress",
        destination: "/api/CreateShippingAddress",
      },
      {
        source: "/getShippingAddress",
        destination: "/api/getShippingAddress",
      },
    ];
  },
};

export default nextConfig;
