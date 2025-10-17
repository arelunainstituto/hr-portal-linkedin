import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-black/10 dark:border-white/20 sticky top-0 bg-background/80 backdrop-blur">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <span className="font-bold text-lg">Portal de RH</span>
          <nav className="flex gap-4 text-sm">
            <Link href="/dashboard" className="hover:underline">Dashboard</Link>
            <Link href="/funcionarios" className="hover:underline">Funcionários</Link>
            <Link href="/login" className="rounded-md border px-3 py-1.5 hover:bg-black/5 dark:hover:bg-white/10">Entrar</Link>
          </nav>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-6 py-16">
        <div className="grid gap-4">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Bem-vindo ao seu novo SaaS de RH</h1>
          <p className="text-sm sm:text-base text-black/70 dark:text-white/70">Gerencie colaboradores, vagas, processos e documentos em uma única plataforma.</p>
          <div className="flex gap-4 mt-4">
            <Link href="/dashboard" className="rounded-md bg-foreground text-background px-4 py-2 text-sm sm:text-base hover:opacity-90">Ir para o Dashboard</Link>
            <Link href="/login" className="rounded-md border px-4 py-2 text-sm sm:text-base hover:bg-black/5 dark:hover:bg-white/10">Fazer login</Link>
          </div>
        </div>
        <section className="mt-12 grid sm:grid-cols-3 gap-6">
          <div className="rounded-lg border p-4">
            <h2 className="font-semibold mb-1">Funcionários</h2>
            <p className="text-sm text-black/70 dark:text-white/70">Cadastro, perfis, cargos e contratos.</p>
          </div>
          <div className="rounded-lg border p-4">
            <h2 className="font-semibold mb-1">Recrutamento</h2>
            <p className="text-sm text-black/70 dark:text-white/70">Vagas, triagem, entrevistas e ofertas.</p>
          </div>
          <div className="rounded-lg border p-4">
            <h2 className="font-semibold mb-1">Processos</h2>
            <p className="text-sm text-black/70 dark:text-white/70">Folha, férias, avaliações e documentos.</p>
          </div>
        </section>
      </main>
      <footer className="max-w-5xl mx-auto px-6 py-8 text-xs text-black/60 dark:text-white/60">
        © {new Date().getFullYear()} Portal de RH — Construindo o SaaS.
      </footer>
    </div>
  );
}
