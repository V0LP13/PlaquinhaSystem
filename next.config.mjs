/** @type {import('next').NextConfig} */
const nextConfig = {
  // Cache de navega??o no cliente: reduz re-fetch/RSC ao trocar de abas.
  experimental: {
    staleTimes: {
      dynamic: 30,
      static: 300,
    },
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
};

export default nextConfig;
