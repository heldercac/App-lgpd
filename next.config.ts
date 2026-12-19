import type { NextConfig } from "next";

// Todas as telas dependem do usuário logado e do cliente selecionado,
// então o app roda com renderização dinâmica (sem Cache Components).
const nextConfig: NextConfig = {
  experimental: {
    // Importação de planilhas (MDP) pelo formulário
    serverActions: { bodySizeLimit: "10mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
