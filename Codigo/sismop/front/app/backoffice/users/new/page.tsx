"use client";

import ProtectedRoute from "@/components/Common/ProtectedRoute";
import { useForm } from "react-hook-form";
import { usersService, UsuarioCreateRequest } from "@/lib/users";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CreateUserPage() {
  const [sendInvite, setSendInvite] = useState(true);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<UsuarioCreateRequest>({
    defaultValues: {
      nome: "",
      email: "",
      senha: "",
      telefone: "",
      tipo: "BACKOFFICE",
    },
  });
  const router = useRouter();

  const onSubmit = async (data: UsuarioCreateRequest) => {
    try {
      if (sendInvite) {
        // Enviar convite - implementar quando necessário
        toast("Funcionalidade de convite será implementada em breve", { icon: 'ℹ️' });
        return;
      }
      await usersService.createUser(data);
      toast.success("Usuário criado com sucesso");
      reset();
      router.push("/backoffice");
    } catch (e: any) {
      const msg = e?.response?.data?.message || "Falha ao criar usuário";
      toast.error(msg);
    }
  };

  return (
    <ProtectedRoute requiredRole="BACKOFFICE">
      <section className="dark:bg-gray-dark relative z-10 overflow-hidden bg-white pb-16 pt-32">
        <div className="container max-w-2xl">
          <h1 className="text-2xl font-semibold mb-6 text-gray-900 dark:text-white">Criar Usuário</h1>
          <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Opção para enviar convite */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 dark:bg-blue-900/20 dark:border-blue-700">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sendInvite}
                  onChange={(e) => setSendInvite(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-blue-900 dark:text-blue-200">
                  Enviar convite por email (usuário criará sua própria senha)
                </span>
              </label>
              {sendInvite && (
                <p className="text-xs text-blue-700 dark:text-blue-300 mt-2">
                  ℹ️ Um link de ativação será enviado para o email do usuário
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Nome</label>
              <input className="w-full rounded border p-2 dark:bg-gray-800 dark:border-gray-700" {...register("nome", { required: "Nome é obrigatório" })} />
              {errors.nome && (<p className="mt-1 text-sm text-red-600">{errors.nome.message as string}</p>)}
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input autoComplete="email" type="email" className="w-full rounded border p-2 dark:bg-gray-800 dark:border-gray-700" {...register("email", { required: "Email é obrigatório" })} />
              {errors.email && (<p className="mt-1 text-sm text-red-600">{errors.email.message as string}</p>)}
            </div>
            {!sendInvite && (
              <div>
                <label className="block text-sm font-medium mb-1">Senha</label>
                <input autoComplete="new-password" type="password" className="w-full rounded border p-2 dark:bg-gray-800 dark:border-gray-700" {...register("senha", { required: !sendInvite && "Senha é obrigatória", minLength: { value: 8, message: "Senha deve ter no mínimo 8 caracteres" } })} />
                {errors.senha && (<p className="mt-1 text-sm text-red-600">{errors.senha.message as string}</p>)}
              </div>
            )}
            <div>
              <label className="block text-sm font-medium mb-1">Telefone</label>
              <input type="tel" placeholder="(11) 99999-9999" className="w-full rounded border p-2 dark:bg-gray-800 dark:border-gray-700" {...register("telefone", {
                validate: (value) => {
                  if (!value) return true; // optional
                  const regex = /^[0-9()+\-\s]{8,20}$/;
                  return regex.test(value) || "Telefone deve ter 8-20 dígitos (0-9()+- espaço)";
                }
              })} />
              {errors.telefone && (<p className="mt-1 text-sm text-red-600">{errors.telefone.message as string}</p>)}
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Tipo</label>
              <select className="w-full rounded border p-2 dark:bg-gray-800 dark:border-gray-700" {...register("tipo", { required: "Tipo é obrigatório" })}>
                <option value="BACKOFFICE">BACKOFFICE</option>
                <option value="CLIENTE">CLIENTE</option>
              </select>
              {errors.tipo && (<p className="mt-1 text-sm text-red-600">{errors.tipo.message as string}</p>)}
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


