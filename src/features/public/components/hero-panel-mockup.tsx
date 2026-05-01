"use client";

import { Phone, AlertTriangle, MessageSquare, Scale, Shield } from "lucide-react";

export function HeroPanelMockup() {
  return (
    <div className="relative flex justify-center animate-fade-in-up">
      {/* Phone frame */}
      <div className="relative w-[280px] rounded-[3rem] border-2 border-white/15 bg-[#0a1314] p-3 shadow-2xl shadow-black/40">
        {/* Notch */}
        <div className="absolute left-1/2 top-3 z-10 h-6 w-24 -translate-x-1/2 rounded-full bg-black" />

        {/* Screen */}
        <div className="overflow-hidden rounded-[2.25rem] bg-gradient-to-b from-[#0d191a] to-[#081112]">
          {/* Status bar */}
          <div className="flex items-center justify-between px-6 pb-2 pt-8">
            <span className="text-xs font-medium text-white/50">9:41</span>
            <div className="flex gap-1">
              <div className="h-2.5 w-2.5 rounded-full bg-white/30" />
              <div className="h-2.5 w-2.5 rounded-full bg-white/30" />
              <div className="h-2.5 w-2.5 rounded-full bg-white/30" />
            </div>
          </div>

          {/* App header */}
          <div className="px-5 pb-4 pt-2">
            <p className="text-lg font-bold text-white">Legal Contigo</p>
            <p className="text-xs text-white/50">Tu abogado en el bolsillo</p>
          </div>

          {/* Quick actions */}
          <div className="grid grid-cols-2 gap-2 px-4">
            <div className="rounded-2xl border border-gold/20 bg-gold/10 p-3 text-center">
              <Phone className="mx-auto h-5 w-5 text-gold" />
              <p className="mt-1.5 text-[10px] font-medium text-white/80">Consulta</p>
            </div>
            <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-3 text-center">
              <AlertTriangle className="mx-auto h-5 w-5 text-red-400" />
              <p className="mt-1.5 text-[10px] font-medium text-white/80">Emergencia</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-center">
              <MessageSquare className="mx-auto h-5 w-5 text-white/60" />
              <p className="mt-1.5 text-[10px] font-medium text-white/80">Mensajes</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-center">
              <Scale className="mx-auto h-5 w-5 text-white/60" />
              <p className="mt-1.5 text-[10px] font-medium text-white/80">Servicios</p>
            </div>
          </div>

          {/* Recent activity */}
          <div className="px-4 pb-6 pt-4">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-white/40">
              Actividad reciente
            </p>
            <div className="mt-3 space-y-2">
              <div className="rounded-xl bg-white/5 p-3">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-emerald-400" />
                  <p className="text-xs font-medium text-white/80">Consulta confirmada</p>
                </div>
                <p className="mt-1 text-[10px] text-white/40">Hoy, 3:00 PM — Dr. Hernandez</p>
              </div>
              <div className="rounded-xl bg-white/5 p-3">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-gold" />
                  <p className="text-xs font-medium text-white/80">Documento revisado</p>
                </div>
                <p className="mt-1 text-[10px] text-white/40">Ayer — Blindaje inmobiliario</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating badge */}
      <div className="animate-float absolute -right-4 top-16 rounded-2xl border border-gold/20 bg-black/60 px-3 py-2 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-gold" />
          <span className="text-xs font-semibold text-white">24/7 Activo</span>
        </div>
      </div>
    </div>
  );
}
