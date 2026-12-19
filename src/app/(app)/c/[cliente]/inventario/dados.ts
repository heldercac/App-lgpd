import "server-only";
import { listarProcessos } from "@/lib/dados";
import { compartilhamentos, fornecedores, sistemas } from "@/lib/dados/inventario";

/** Tudo do inventário de um cliente, para as abas e listas. */
export async function carregarInventario(clienteId: string) {
  const [processos, listaCompart, listaSistemas, listaFornecedores] = await Promise.all([
    listarProcessos(clienteId),
    compartilhamentos.listar(clienteId),
    sistemas.listar(clienteId),
    fornecedores.listar(clienteId),
  ]);
  return {
    processos,
    compartilhamentos: listaCompart,
    sistemas: listaSistemas,
    fornecedores: listaFornecedores,
    contagens: {
      Processos: processos.length,
      Compartilhamentos: listaCompart.length,
      Sistemas: listaSistemas.length,
      Fornecedores: listaFornecedores.length,
    },
  };
}
