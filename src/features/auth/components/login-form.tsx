"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { IconScale, IconLoader2, IconMail, IconLock } from "@tabler/icons-react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import Image from "next/image";

export function LoginForm() {
    const router = useRouter();
    const [error, setError] = React.useState("");
    const [isLoading, setIsLoading] = React.useState(false);
    const formRef = React.useRef<HTMLFormElement>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setIsLoading(true);

        // Read directly from form to handle browser autofill correctly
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
                setError("Credenciales inválidas. Intenta de nuevo.");
            } else {
                router.push("/");
                router.refresh();
            }
        } catch {
            setError("Ocurrió un error. Intenta de nuevo.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-petroleo-texture p-4">
            <Card className="w-full max-w-md border-0 shadow-2xl">
                <CardHeader className="text-center space-y-4 pb-2">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                        <IconScale className="h-9 w-9 text-petroleo" />
                    </div>
                    <div>
                        <CardTitle className="text-2xl font-bold tracking-tight text-petroleo">
                            Legal Contigo
                        </CardTitle>
                        <CardDescription className="mt-1 text-muted-foreground">
                            Ingresa tus credenciales para acceder al sistema
                        </CardDescription>
                    </div>
                </CardHeader>
                <CardContent>
                    <form ref={formRef} onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-2">
                            <Label htmlFor="email" className="text-foreground font-medium">
                                Correo electrónico
                            </Label>
                            <div className="relative">
                                <IconMail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    id="email"
                                    name="email"
                                    type="email"
                                    placeholder="correo@ejemplo.com"
                                    autoComplete="email"
                                    required
                                    disabled={isLoading}
                                    className="h-11 pl-10 bg-muted/50 border-border focus:border-gold focus:ring-gold/30"
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password" className="text-foreground font-medium">
                                Contraseña
                            </Label>
                            <div className="relative">
                                <IconLock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    id="password"
                                    name="password"
                                    type="password"
                                    placeholder="••••••••"
                                    autoComplete="current-password"
                                    required
                                    disabled={isLoading}
                                    className="h-11 pl-10 bg-muted/50 border-border focus:border-gold focus:ring-gold/30"
                                />
                            </div>
                            <div className="flex justify-end">
                                <a href="#" className="text-xs text-gold hover:text-gold/80 transition-colors">
                                    ¿Olvidaste tu contraseña?
                                </a>
                            </div>
                        </div>

                        {error && (
                            <div className="rounded-lg bg-destructive/10 border border-destructive/20 p-3 text-sm text-destructive">
                                {error}
                            </div>
                        )}

                        <Button
                            type="submit"
                            className="w-full h-11 bg-gold hover:bg-gold/90 text-white font-semibold shadow-md transition-all"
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

                    {/* Demo credentials */}
                    <div className="mt-6 rounded-lg border border-border bg-muted/30 p-4">
                        <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-3">
                            Credenciales de prueba
                        </p>
                        <div className="space-y-1.5 font-mono text-xs text-foreground/80">
                            <p>
                                <span className="font-semibold text-petroleo">Master:</span>{" "}
                                admin@legalcontigo.com / admin123
                            </p>
                            <p>
                                <span className="font-semibold text-petroleo">Abogado:</span>{" "}
                                abogado1@legalcontigo.com / abogado123
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
