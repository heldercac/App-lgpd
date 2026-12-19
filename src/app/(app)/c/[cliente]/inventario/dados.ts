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
      "Operações de tratamento": processos.length,
      "Uso compartilhado": listaCompart.length,
      Sistemas: listaSistemas.length,
      Operadores: listaFornecedores.length,
    },
  };
}
