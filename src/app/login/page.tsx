import Link from "next/link";
import { MODO_DEMO } from "@/lib/supabase/config";
import { FormulariosAcesso } from "./formularios";

export const metadata = { title: "Entrar" };

export default function Login() {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_480px]">
      <div className="hidden flex-col justify-between bg-marca p-12 text-white lg:flex">
        <div className="text-[14px] font-semibold">Gestão LGPD</div>
        <div className="max-w-md">
          <p className="text-[26px] font-medium leading-snug tracking-[-0.01em]">
            Inventário, titulares, incidentes e plano de ação de todos os seus clientes num só lugar.
          </p>
          <p className="mt-4 text-[14px] text-white/70">Prazos da lei calculados automaticamente. Nada fica esquecido numa planilha.</p>
        </div>
        <div className="text-[12px] text-white/50">Lei nº 13.709/2018</div>
      </div>
      <div className="flex items-center justify-center p-8">
        <div className="w-full max-w-[340px]">
          <h1 className="titulo-pagina mb-6">Entrar</h1>
          {MODO_DEMO ? (
            <div className="space-y-4 text-[13.5px] text-tinta-2">
              <p>O sistema está em modo demonstração porque o Supabase ainda não foi configurado.</p>
              <Link href="/" className="botao w-full justify-center">Abrir demonstração</Link>
            </div>
          ) : (
            <FormulariosAcesso />
          )}
        </div>
      </div>
    </div>
  );
}
