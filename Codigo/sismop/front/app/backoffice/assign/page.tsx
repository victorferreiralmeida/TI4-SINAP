"use client";

import ProtectedRoute from "@/components/Common/ProtectedRoute";
import { useEffect, useState } from "react";
import { usersService } from "@/lib/users";
import { clientesService } from "@/lib/clientes";
import toast from "react-hot-toast";

export default function AssignUserClientePage() {
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [clientes, setClientes] = useState<any[]>([]);
  const [usuarioId, setUsuarioId] = useState<string>("");
  const [clienteId, setClienteId] = useState<string>("");

  useEffect(() => {
    const load = async () => {
      try {
        const usuariosResp = await usersService.listUsuariosByTipo('CLIENTE');
        const clientesResp = await clientesService.listClientes({ page: 0, size: 100 });
        setUsuarios(usuariosResp?.content || usuariosResp || []);
        setClientes(clientesResp?.content || clientesResp || []);
      } catch (e) {
        toast.error("Falha ao carregar listas");
      }
    };
    load();
  }, []);

  const onAssign = async () => {
    try {
      // Placeholder: backend endpoint for assignment not defined in spec
      // Show message to indicate manual assignment step
      toast.success("Associação registrada (placeholder). Ajuste o endpoint quando disponível.");
    } catch (e: any) {
      const msg = e?.response?.data?.message || "Falha ao associar";
      toast.error(msg);
    }
  };

  return (
    <ProtectedRoute requiredRole="BACKOFFICE">
      <section className="dark:bg-gray-dark relative z-10 overflow-hidden bg-white pb-16 pt-32">
        <div className="container max-w-2xl">
          <h1 className="text-2xl font-semibold mb-6 text-gray-900 dark:text-white">Atribuir Usuário a Cliente</h1>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Usuário (CLIENTE)</label>
              <select value={usuarioId} onChange={e=>setUsuarioId(e.target.value)} className="w-full rounded border p-2 dark:bg-gray-800 dark:border-gray-700">
                <option value="">Selecione</option>
                {usuarios.map((u: any) => (
                  <option key={u.id || u.email} value={u.id || u.email}>{u.nome || u.name || u.email}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Cliente</label>
              <select value={clienteId} onChange={e=>setClienteId(e.target.value)} className="w-full rounded border p-2 dark:bg-gray-800 dark:border-gray-700">
                <option value="">Selecione</option>
                {clientes.map((c: any) => (
                  <option key={c.id} value={c.id}>{c.razaoSocial || c.nome || c.id}</option>
                ))}
              </select>
            </div>
            <div className="pt-2">
              <button disabled={!usuarioId || !clienteId} onClick={onAssign} className="rounded bg-primary px-4 py-2 text-white disabled:opacity-60">Atribuir</button>
            </div>
          </div>
        </div>
      </section>
    </ProtectedRoute>
  );
}



