"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import LoadingPopup from "@/components/Common/LoadingPopup";
import PageLoading from "@/components/Common/PageLoading";
import { solicitacoesAcessoService } from "@/lib/solicitacoes-acesso";

interface SignupForm {
  nome: string;
  email: string;
  telefone: string;
  observacoes?: string;
}

const SignupPage = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [signupError, setSignupError] = useState<string | null>(null);
  const [signupSuccess, setSignupSuccess] = useState(false);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<SignupForm>();

  const onSubmit = async (data: SignupForm) => {
    setIsLoading(true);
    setSignupError(null);
    
    try {
      await solicitacoesAcessoService.criar({
        nome: data.nome,
        email: data.email,
        telefone: data.telefone,
        observacoes: data.observacoes
      });
      
      // Limpar o formulário e mostrar mensagem de sucesso
      reset();
      setSignupError(null);
      setSignupSuccess(true);
      
      // Redirecionar após 4 segundos
      setTimeout(() => {
        router.push('/signin');
      }, 4000);
    } catch (error: any) {
      // Mostrar erro na tela
      const errorMessage = error.response?.data?.message || 
                          error.message || 
                          'Erro ao enviar solicitação';
      setSignupError(errorMessage);
      setSignupSuccess(false);
    }
    
    setIsLoading(false);
  };
  return (
    <PageLoading delay={1500}>
      <LoadingPopup 
        isVisible={isLoading} 
        message="Enviando solicitação..." 
      />
      <section className="relative z-10 overflow-hidden pb-16 pt-36 md:pb-20 lg:pb-28 lg:pt-[180px]">
        <div className="container">
          <div className="-mx-4 flex flex-wrap">
            <div className="w-full px-4">
              <div className="shadow-three mx-auto max-w-[500px] rounded bg-white px-6 py-10 dark:bg-dark sm:p-[60px]">
                <h3 className="mb-3 text-center text-2xl font-bold text-black dark:text-white sm:text-3xl">
                  Solicite Acesso
                </h3>
                <p className="mb-11 text-center text-base font-medium text-body-color">
                  Preencha o formulário para solicitar acesso ao backoffice
                </p>
                
                {signupError && (
                  <div className="mb-6 rounded-sm bg-red-50 border border-red-200 p-4">
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="ml-3">
                        <h3 className="text-sm font-medium text-red-800">
                          Erro ao enviar solicitação
                        </h3>
                        <div className="mt-2 text-sm text-red-700">
                          <p>{signupError}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {signupSuccess && (
                  <div className="mb-6 rounded-sm bg-green-50 border border-green-200 p-4">
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="ml-3">
                        <h3 className="text-sm font-medium text-green-800">
                          Solicitação enviada com sucesso!
                        </h3>
                        <div className="mt-2 text-sm text-green-700">
                          <p>Sua solicitação será analisada pela equipe. Você receberá um retorno em breve.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="mb-8 flex items-center justify-center">
                  <span className="hidden h-[1px] w-full max-w-[70px] bg-body-color/50 sm:block"></span>
                  <p className="w-full px-5 text-center text-base font-medium text-body-color">
                    Preencha seus dados abaixo
                  </p>
                  <span className="hidden h-[1px] w-full max-w-[70px] bg-body-color/50 sm:block"></span>
                </div>
                <form onSubmit={handleSubmit(onSubmit)} className={signupSuccess ? 'pointer-events-none opacity-50' : ''}>
                  <div className="mb-8">
                    <label
                      htmlFor="nome"
                      className="mb-3 block text-sm text-dark dark:text-white"
                    >
                      {" "}
                      Nome Completo{" "}
                    </label>
                    <input
                      type="text"
                      {...register("nome", { 
                        required: "Nome é obrigatório",
                        minLength: {
                          value: 3,
                          message: "Nome deve ter pelo menos 3 caracteres"
                        }
                      })}
                      placeholder="Digite seu nome completo"
                      className="border-stroke dark:text-body-color-dark dark:shadow-two w-full rounded-sm border bg-[#f8f8f8] px-6 py-3 text-base text-body-color outline-none transition-all duration-300 focus:border-primary dark:border-transparent dark:bg-[#2C303B] dark:focus:border-primary dark:focus:shadow-none"
                    />
                    {errors.nome && (
                      <p className="mt-1 text-sm text-red-500">{errors.nome.message}</p>
                    )}
                  </div>
                  <div className="mb-8">
                    <label
                      htmlFor="email"
                      className="mb-3 block text-sm text-dark dark:text-white"
                    >
                      {" "}
                      Email{" "}
                    </label>
                    <input
                      type="email"
                      {...register("email", { 
                        required: "Email é obrigatório",
                        pattern: {
                          value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                          message: "Email inválido"
                        }
                      })}
                      placeholder="seu.email@exemplo.com"
                      className="border-stroke dark:text-body-color-dark dark:shadow-two w-full rounded-sm border bg-[#f8f8f8] px-6 py-3 text-base text-body-color outline-none transition-all duration-300 focus:border-primary dark:border-transparent dark:bg-[#2C303B] dark:focus:border-primary dark:focus:shadow-none"
                    />
                    {errors.email && (
                      <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>
                    )}
                  </div>
                  <div className="mb-8">
                    <label
                      htmlFor="telefone"
                      className="mb-3 block text-sm text-dark dark:text-white"
                    >
                      {" "}
                      Telefone{" "}
                    </label>
                    <input
                      type="tel"
                      {...register("telefone", { 
                        required: "Telefone é obrigatório",
                        pattern: {
                          value: /^\([0-9]{2}\)\s?[0-9]{4,5}-[0-9]{4}$/,
                          message: "Telefone deve estar no formato (XX) XXXXX-XXXX"
                        }
                      })}
                      placeholder="(11) 99999-9999"
                      className="border-stroke dark:text-body-color-dark dark:shadow-two w-full rounded-sm border bg-[#f8f8f8] px-6 py-3 text-base text-body-color outline-none transition-all duration-300 focus:border-primary dark:border-transparent dark:bg-[#2C303B] dark:focus:border-primary dark:focus:shadow-none"
                    />
                    {errors.telefone && (
                      <p className="mt-1 text-sm text-red-500">{errors.telefone.message}</p>
                    )}
                  </div>
                  <div className="mb-8">
                    <label
                      htmlFor="observacoes"
                      className="mb-3 block text-sm text-dark dark:text-white"
                    >
                      {" "}
                      Observações (opcional){" "}
                    </label>
                    <textarea
                      {...register("observacoes", {
                        maxLength: {
                          value: 1000,
                          message: "Observações devem ter no máximo 1000 caracteres"
                        }
                      })}
                      placeholder="Adicione informações adicionais sobre sua solicitação"
                      rows={3}
                      className="border-stroke dark:text-body-color-dark dark:shadow-two w-full rounded-sm border bg-[#f8f8f8] px-6 py-3 text-base text-body-color outline-none transition-all duration-300 focus:border-primary dark:border-transparent dark:bg-[#2C303B] dark:focus:border-primary dark:focus:shadow-none"
                    />
                    {errors.observacoes && (
                      <p className="mt-1 text-sm text-red-500">{errors.observacoes.message}</p>
                    )}
                  </div>
                  <div className="mb-8">
                    <p className="text-sm text-body-color">
                      Ao enviar esta solicitação, você concorda com nossa{" "}
                      <a href="#0" className="text-primary hover:underline">
                        Política de Privacidade
                      </a>
                      . Sua solicitação será analisada e você receberá um retorno por email.
                    </p>
                  </div>
                  <div className="mb-6">
                    <button 
                      type="submit"
                      disabled={isLoading}
                      className="shadow-submit dark:shadow-submit-dark flex w-full items-center justify-center rounded-sm bg-primary px-9 py-4 text-base font-medium text-white duration-300 hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isLoading ? 'Enviando solicitação...' : 'Enviar Solicitação'}
                    </button>
                  </div>
                </form>
                <p className="text-center text-base font-medium text-body-color">
                  Já tem uma conta?{" "}
                  <Link href="/signin" className="text-primary hover:underline">
                    Entrar
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="absolute left-0 top-0 z-[-1]">
          <svg
            width="1440"
            height="969"
            viewBox="0 0 1440 969"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <mask
              id="mask0_95:1005"
              style={{ maskType: "alpha" }}
              maskUnits="userSpaceOnUse"
              x="0"
              y="0"
              width="1440"
              height="969"
            >
              <rect width="1440" height="969" fill="#090E34" />
            </mask>
            <g mask="url(#mask0_95:1005)">
              <path
                opacity="0.1"
                d="M1086.96 297.978L632.959 554.978L935.625 535.926L1086.96 297.978Z"
                fill="url(#paint0_linear_95:1005)"
              />
              <path
                opacity="0.1"
                d="M1324.5 755.5L1450 687V886.5L1324.5 967.5L-10 288L1324.5 755.5Z"
                fill="url(#paint1_linear_95:1005)"
              />
            </g>
            <defs>
              <linearGradient
                id="paint0_linear_95:1005"
                x1="1178.4"
                y1="151.853"
                x2="780.959"
                y2="453.581"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#4A6CF7" />
                <stop offset="1" stopColor="#4A6CF7" stopOpacity="0" />
              </linearGradient>
              <linearGradient
                id="paint1_linear_95:1005"
                x1="160.5"
                y1="220"
                x2="1099.45"
                y2="1192.04"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#4A6CF7" />
                <stop offset="1" stopColor="#4A6CF7" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </section>
    </PageLoading>
  );
};

export default SignupPage;
