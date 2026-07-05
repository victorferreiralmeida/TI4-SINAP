"use client";

import ProtectedRoute from "@/components/Common/ProtectedRoute";
import { useForm } from "react-hook-form";
import { clientesService, ClienteRequest } from "@/lib/clientes";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CreateClientePage() {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ClienteRequest>({
    defaultValues: {
      razaoSocial: "",
      cnpj: "",
      inscricaoEstadual: "",
      endereco: "",
    },
  });
  const router = useRouter();

  const onSubmit = async (data: ClienteRequest) => {
    try {
      await clientesService.createCliente(data);
      toast.success("Cliente criado com sucesso");
      reset();
      router.push("/backoffice");
    } catch (e: any) {
      const msg = e?.response?.data?.message || "Falha ao criar cliente";
      toast.error(msg);
      console.error("Erro ao criar cliente:", e.response?.data);
    }
  };


  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");

  const openInviteModal = () => setShowInviteModal(true);
  const closeInviteModal = () => setShowInviteModal(false);

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Aqui você pode chamar sua API para enviar o convite
    alert(`Convite enviado para: ${inviteEmail}`);
    setInviteEmail("");
    closeInviteModal();
  };

  return (
    <ProtectedRoute requiredRole="BACKOFFICE">
      <section className="dark:bg-gray-dark relative z-10 overflow-hidden bg-white pb-16 pt-32">
        <div className="container max-w-2xl">
          <h1 className="text-2xl font-semibold mb-6 text-gray-900 dark:text-white">Criar Cliente</h1>
            <button type="button" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700" onClick={() => setShowInviteModal(true)}>
              Convidar novo usuário
            </button>

            {showInviteModal && (
              <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
                <div className="bg-white p-6 rounded shadow-lg w-full max-w-md">
                  <h2 className="text-lg font-bold mb-4">Convidar novo usuário</h2>
                  <form onSubmit={handleInviteSubmit}>
                    <label className="block mb-2">
                      E-mail do novo usuário:
                      <input
                        type="email"
                        className="border rounded w-full px-2 py-1 mt-1"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        required
                      />
                    </label>
                    <div className="flex justify-end gap-2 mt-4">
                      <button
                        type="button"
                        className="px-4 py-2 bg-gray-300 rounded"
                        onClick={closeInviteModal}
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-blue-600 text-white rounded"
                      >
                        Enviar convite
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
            <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Razão Social</label>
                <input className="w-full rounded border p-2 dark:bg-gray-800 dark:border-gray-700" {...register("razaoSocial", { required: "Razão social é obrigatória", minLength: { value: 3, message: "Mínimo 3 caracteres" }, maxLength: { value: 200, message: "Máximo 200 caracteres" } })} />
                {errors.razaoSocial && (<p className="mt-1 text-sm text-red-600">{errors.razaoSocial.message as string}</p>)}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">CNPJ (apenas números, 14 dígitos)</label>
                <input 
                  className="w-full rounded border p-2 dark:bg-gray-800 dark:border-gray-700" 
                  placeholder="11222333000181" 
                  maxLength={14}
                  {...register("cnpj", { 
                    required: "CNPJ é obrigatório",
                    pattern: {
                      value: /^\d{14}$/,
                      message: "CNPJ deve ter exatamente 14 dígitos"
                    }
                  })} 
                />
                <p className="mt-1 text-xs text-gray-500">Exemplo de CNPJ válido: 11222333000181</p>
                {errors.cnpj && (<p className="mt-1 text-sm text-red-600">{errors.cnpj.message as string}</p>)}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Inscrição Estadual</label>
                <input className="w-full rounded border p-2 dark:bg-gray-800 dark:border-gray-700" {...register("inscricaoEstadual")} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Endereço</label>
                <textarea className="w-full rounded border p-2 dark:bg-gray-800 dark:border-gray-700" rows={3} {...register("endereco")} />
              </div>
              <div className="pt-2">
                <button disabled={isSubmitting} type="submit" className="rounded bg-primary px-4 py-2 text-white disabled:opacity-60">{isSubmitting ? 'Salvando...' : 'Salvar'}</button>
              </div>
            </form>
        </div>
      </section>
    </ProtectedRoute>
  );
}



