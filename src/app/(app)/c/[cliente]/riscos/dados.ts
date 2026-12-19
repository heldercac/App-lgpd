import "server-only";
import { listarAcoes } from "@/lib/dados";
import { riscos } from "@/lib/dados/inventario";
import { consolidarRiscos } from "@/lib/riscos";
import { carregarInventario } from "../inventario/dados";

/** Mapa de riscos do cliente, montado com o registro das operações e os tratamentos. */
export async function carregarRiscos(clienteId: string) {
  const [inv, tratamentos, acoes] = await Promise.all([carregarInventario(clienteId), riscos.listar(clienteId), listarAcoes(clienteId)]);
  return consolidarRiscos({ ...inv, tratamentos, acoes });
}
