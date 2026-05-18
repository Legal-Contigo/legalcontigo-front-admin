"use client";

import * as React from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import {
    IconLoader2,
    IconMail,
    IconLock,
    IconEye,
    IconEyeOff,
    IconShieldCheck,
    IconScale,
    IconGavel,
} from "@tabler/icons-react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import Image from "next/image";

function getLoginErrorMessage(error?: string, code?: string) {
    if (error !== "CredentialsSignin") {
        return "Ocurrió un error. Intenta de nuevo.";
    }

    switch (code) {
        case "401":
            return "Tu usuario no tiene acceso para iniciar sesión en este momento.";
        case "500":
            return "Ocurrió un error del servidor al iniciar sesión. Intenta más tarde.";
        case "0":
            return "No se pudo conectar con el servidor. Intenta de nuevo.";
        case "422":
        case "credentials":
        default:
            return "Credenciales inválidas. Intenta de nuevo.";
    }
}

export function LoginForm() {
    const [error, setError] = React.useState("");
    const [isLoading, setIsLoading] = React.useState(false);
    const [showPassword, setShowPassword] = React.useState(false);
    const formRef = React.useRef<HTMLFormElement>(null);
    const router = useRouter();
    const searchParams = useSearchParams();
    const sessionExpired = searchParams.get("reason") === "session_expired";

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setIsLoading(true);

        const formData = new FormData(formRef.current!);
        const email = (formData.get("email") as string) ?? "";
        const password = (formData.get("password") as string) ?? "";

        if (!email || !password) {
            setError("Por favor ingresa tu correo y contraseña.");
            setIsLoading(false);
            return;
        }

        try {
            const result = await signIn("credentials", {
                email,
                password,
                redirect: false,
            });

            if (result?.error) {
                setError(getLoginErrorMessage(result.error, result.code));
            } else if (result?.ok) {
                const targetUrl = result.url
                    ? new URL(result.url, window.location.origin)
                    : null;

                router.replace(
                    targetUrl
                        ? `${targetUrl.pathname}${targetUrl.search}${targetUrl.hash}`
                        : "/"
                );
            } else {
                setError("Ocurrió un error. Intenta de nuevo.");
            }
        } catch {
            setError("Ocurrió un error. Intenta de nuevo.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex">
            {/* ── Panel izquierdo: Branding ── */}
            <div className="hidden lg:flex lg:w-[52%] bg-petroleo-texture relative flex-col items-center justify-center overflow-hidden">
                {/* Ornamentos decorativos */}
                <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
                    <div className="absolute -top-20 -left-20 w-72 h-72 rounded-full bg-gold/5 blur-3xl" />
                    <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-gold/3 blur-3xl" />
                    <div className="absolute top-1/4 right-0 w-px h-32 bg-linear-to-b from-transparent via-gold/20 to-transparent" />
                    <div className="absolute bottom-1/4 left-12 w-px h-24 bg-linear-to-b from-transparent via-gold/15 to-transparent" />
                </div>

                {/* Contenido del branding */}
                <div className="relative z-10 flex flex-col items-center text-center px-12 max-w-lg animate-fade-in">
                    <Image
                        src="/isotipo-textured.png"
                        alt="Legal Contigo"
                        width={96}
                        height={96}
                        className="mb-8 drop-shadow-2xl"
                        priority
                    />
                    <h1 className="text-4xl font-bold text-white tracking-tight leading-tight">
                        Legal
                        <span className="text-gold"> Contigo</span>
                    </h1>
                    <p className="mt-4 text-white/60 text-base leading-relaxed max-w-sm">
                        Plataforma integral de gestión legal.
                        <br />
                        Administra casos, clientes y equipo en un solo lugar.
                    </p>

                    {/* Feature highlights */}
                    <div className="mt-12 space-y-4 w-full max-w-xs">
                        {[
                            { icon: IconShieldCheck, text: "Gestión segura de casos" },
                            { icon: IconScale, text: "Control total del equipo legal" },
                            { icon: IconGavel, text: "Seguimiento en tiempo real" },
                        ].map(({ icon: Icon, text }) => (
                            <div
                                key={text}
                                className="flex items-center gap-3 text-left animate-slide-in-left"
                            >
                                <div className="shrink-0 flex items-center justify-center w-9 h-9 rounded-lg bg-gold/10 border border-gold/20">
                                    <Icon className="w-4.5 h-4.5 text-gold" />
                                </div>
                                <span className="text-sm text-white/75">{text}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Footer branding panel */}
                <p className="absolute bottom-8 text-xs text-white/30 tracking-wider">
                    &copy; {new Date().getFullYear()} Legal Contigo — Todos los derechos reservados.
                </p>
            </div>

            {/* ── Panel derecho: Formulario ── */}
            <div className="w-full lg:w-[48%] flex flex-col items-center justify-center bg-background relative p-6 sm:p-10">
                {/* Línea decorativa superior */}
                <div className="absolute top-0 left-0 w-full h-1 bg-linear-to-r from-petroleo via-gold-dark to-gold" />

                <div className="w-full max-w-100 animate-fade-in-up">
                    {/* Logo mobile */}
                    <div className="lg:hidden flex flex-col items-center mb-10">
                        <Image
                            src="/isotipo-textured.png"
                            alt="Legal Contigo"
                            width={64}
                            height={64}
                            className="mb-4"
                            priority
                        />
                        <h1 className="text-2xl font-bold text-petroleo tracking-tight">
                            Legal <span className="text-gold-dark">Contigo</span>
                        </h1>
                    </div>

                    {/* Header */}
                    <div className="mb-8">
                        <h2 className="text-2xl font-bold text-foreground tracking-tight">
                            Iniciar Sesión
                        </h2>
                        <p className="mt-2 text-sm text-muted-foreground">
                            Ingresa tus credenciales para acceder al panel
                        </p>
                    </div>

                    {/* Form */}
                    <form ref={formRef} onSubmit={handleSubmit} className="space-y-5">
                        {sessionExpired && !error && (
                            <div className="flex items-center gap-2 rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-sm text-amber-800 dark:bg-amber-950/30 dark:border-amber-800 dark:text-amber-200">
                                <svg
                                    className="h-4 w-4 shrink-0"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth={2}
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                                    />
                                </svg>
                                Tu sesión ha expirado. Por favor, inicia sesión nuevamente.
                            </div>
                        )}
                        <div className="space-y-1.5">
                            <Label htmlFor="email" className="text-foreground/80 text-sm font-medium">
                                Correo electrónico
                            </Label>
                            <div className="relative group">
                                <IconMail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-muted-foreground transition-colors group-focus-within:text-gold-dark" />
                                <Input
                                    id="email"
                                    name="email"
                                    type="email"
                                    placeholder="correo@ejemplo.com"
                                    autoComplete="email"
                                    required
                                    disabled={isLoading}
                                    className="h-12 pl-11 bg-muted/40 border-border/80 rounded-xl text-sm placeholder:text-muted-foreground/60 focus:border-gold-dark focus:ring-2 focus:ring-gold-dark/20 transition-all"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="password" className="text-foreground/80 text-sm font-medium">
                                    Contraseña
                                </Label>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="xs"
                                    className="h-auto px-0 py-0 text-xs font-medium text-gold-dark hover:bg-transparent hover:text-gold-dark/80"
                                    
                                    title="Próximamente"
                                >
                                    ¿Olvidaste tu contraseña?
                                </Button>
                            </div>
                            <div className="relative group">
                                <IconLock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-muted-foreground transition-colors group-focus-within:text-gold-dark" />
                                <Input
                                    id="password"
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="••••••••"
                                    autoComplete="current-password"
                                    required
                                    disabled={isLoading}
                                    className="h-12 pl-11 pr-11 bg-muted/40 border-border/80 rounded-xl text-sm placeholder:text-muted-foreground/60 focus:border-gold-dark focus:ring-2 focus:ring-gold-dark/20 transition-all"
                                />
                                <button
                                    type="button"
                                    tabIndex={-1}
                                    onClick={() => setShowPassword((v) => !v)}
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                                    aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                                >
                                    {showPassword ? (
                                        <IconEyeOff className="h-4.5 w-4.5" />
                                    ) : (
                                        <IconEye className="h-4.5 w-4.5" />
                                    )}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <div className="flex items-center gap-2 rounded-xl bg-destructive/10 border border-destructive/20 p-3.5 text-sm text-destructive">
                                <svg
                                    className="h-4 w-4 shrink-0"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth={2}
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
                                    />
                                </svg>
                                {error}
                            </div>
                        )}

                        <Button
                            type="submit"
                            className="w-full h-12 bg-gold-dark hover:bg-gold-dark/85 text-white font-semibold text-sm rounded-xl shadow-lg shadow-gold-dark/25 transition-all active:scale-[0.98] cursor-pointer"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <IconLoader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Iniciando sesión...
                                </>
                            ) : (
                                "Iniciar Sesión"
                            )}
                        </Button>
                    </form>

                    {/* Footer mobile */}
                    <p className="mt-8 text-center text-[11px] text-muted-foreground/50 lg:hidden">
                        &copy; {new Date().getFullYear()} Legal Contigo
                    </p>
                </div>
            </div>
        </div>
    );
}
