import Link from "next/link";

export default function LoginPage() {
  return (
    <div className="min-h-screen grid place-items-center p-6">
      <div className="w-full max-w-sm border rounded-lg p-6">
        <h1 className="text-xl font-semibold mb-4">Entrar</h1>
        <p className="text-sm text-black/70 dark:text-white/70 mb-4">
          A autenticação será configurada em breve (Supabase/Clerk/NextAuth). Este é um placeholder.
        </p>
        <Link href="/" className="text-sm underline">Voltar</Link>
      </div>
    </div>
  );
}