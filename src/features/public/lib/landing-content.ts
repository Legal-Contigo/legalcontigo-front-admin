export const legalBranches = ["Penal", "Civil", "Laboral", "Mercantil", "Familia"] as const;

export const heroStats = [
  { value: "24/7", label: "Respaldo legal inmediato" },
  { value: "5", label: "Areas juridicas cubiertas" },
  { value: "APP", label: "Atencion directa desde movil" },
] as const;

export const aboutCopy = [
  "En Legal Contigo nacimos con una mision clara: transformar la manera en que los venezolanos acceden a la justicia. Somos un equipo de abogados comprometidos con la idea de que el derecho debe estar al servicio de la gente, y no al reves.",
  "Somos especialistas en diversas areas juridicas que hemos unido nuestra experiencia con la tecnologia para crear el primer sistema de acompanamiento legal continuo en Venezuela.",
  "Fundada por Steven Rodriguez y Ronald Hernandez, Legal Contigo apuesta por humanizar la justicia con una conviccion simple: estar protegido no debe ser un lujo, sino una base real de tranquilidad.",
] as const;

import {
  Shield, Briefcase, Scale, Users, FileText, HardHat, Gavel,
  Phone, Calculator, PhoneCall, Stethoscope, Building2, Map, Car,
} from "lucide-react";

export const servicePillars = [
  {
    title: "Atencion especializada",
    description:
      "Intervencion profesional para procesos judiciales, negociaciones corporativas y tramites de mayor complejidad.",
    icon: Shield,
  },
  {
    title: "Honorarios preferenciales",
    description:
      "Condiciones preferentes para miembros cuando el caso excede la cobertura incluida en el plan.",
    icon: Briefcase,
  },
  {
    title: "Respaldo experto",
    description:
      "Una estructura de defensa y gestion que mantiene el control legal en situaciones de alta exigencia.",
    icon: Scale,
  },
] as const;

export const practiceAreas = [
  {
    title: "Familia",
    description: "Custodia, divorcio y pension alimenticia.",
    icon: Users,
  },
  {
    title: "Mercantil",
    description: "Contratos, sociedades e insolvencias.",
    icon: Briefcase,
  },
  {
    title: "Civil",
    description: "Propiedad, contratos y herencias.",
    icon: FileText,
  },
  {
    title: "Laboral",
    description: "Despidos, demandas e indemnizaciones.",
    icon: HardHat,
  },
  {
    title: "Penal",
    description: "Delitos, denuncias y defensa legal.",
    icon: Gavel,
  },
] as const;

export const includedFeatures = [
  "Consulta telematica",
  "Calculo de prestaciones sociales",
  "Llamada de emergencia",
  "Diagnostico laboral",
  "Blindaje inmobiliario",
  "Hoja de ruta sucesoral",
  "Blindaje de compra y venta de vehiculos",
] as const;

export const includedFeaturesDetailed = [
  {
    title: "Consulta telematica",
    description: "Orientacion legal directa con un abogado desde tu telefono, sin desplazamientos ni esperas.",
    icon: Phone,
  },
  {
    title: "Calculo de prestaciones sociales",
    description: "Analisis preciso de tus derechos laborales y montos correspondientes.",
    icon: Calculator,
  },
  {
    title: "Llamada de emergencia",
    description: "Respuesta inmediata ante detenciones, citaciones o riesgos legales urgentes.",
    icon: PhoneCall,
  },
  {
    title: "Diagnostico laboral",
    description: "Evaluacion completa de tu situacion laboral y recomendaciones preventivas.",
    icon: Stethoscope,
  },
  {
    title: "Blindaje inmobiliario",
    description: "Revision y proteccion legal en operaciones con bienes inmuebles.",
    icon: Building2,
  },
  {
    title: "Hoja de ruta sucesoral",
    description: "Planificacion ordenada para la distribucion de patrimonio y herencias.",
    icon: Map,
  },
  {
    title: "Blindaje de compra y venta de vehiculos",
    description: "Verificacion documental y proteccion legal en transacciones vehiculares.",
    icon: Car,
  },
] as const;

type PlanBenefit = {
  label: string;
  included?: boolean;
};

type Plan = {
  name: string;
  tagline: string;
  totalPrice: string;
  monthlyEquivalent: string;
  badge: string;
  featured?: boolean;
  benefits: PlanBenefit[];
};

export const plansByCycle = {
  trimestral: [
    {
      name: "Plan Esencial",
      tagline: "Proteccion basica para tramites puntuales.",
      totalPrice: "$44,97",
      monthlyEquivalent: "Equivalente a $14,99 por mes",
      badge: "Gestion estandar",
      benefits: [
        { label: "3 consultas telematicas" },
        { label: "Blindaje compra y venta de vehiculos" },
        { label: "Respaldo documental basico" },
        { label: "Llamada de emergencia", included: false },
        { label: "Blindaje inmobiliario", included: false },
        { label: "Calculo de prestaciones laborales", included: false },
      ],
    },
    {
      name: "Plan Contigo",
      tagline: "Tu abogado de cabecera siempre disponible.",
      totalPrice: "$79,97",
      monthlyEquivalent: "Equivalente a $26,66 por mes",
      badge: "Prioridad de agenda",
      featured: true,
      benefits: [
        { label: "6 consultas telematicas" },
        { label: "Llamadas de emergencia 24/7" },
        { label: "Plan de seguridad legal" },
        { label: "Blindaje inmobiliario y vehiculos" },
        { label: "Hoja de ruta sucesoral" },
        { label: "Calculo de conceptos laborales" },
      ],
    },
    {
      name: "Plan Contigo Plus",
      tagline: "Blindaje total para proyectos y empresas.",
      totalPrice: "$194,7",
      monthlyEquivalent: "Equivalente a $64,9 por mes",
      badge: "Atencion inmediata",
      benefits: [
        { label: "12 consultas telematicas" },
        { label: "Llamadas de emergencia ilimitadas" },
        { label: "Mediacion de conflictos" },
        { label: "Estructuracion de proyectos" },
        { label: "Redaccion de contratos" },
        { label: "Analisis de viabilidad legal" },
      ],
    },
  ] satisfies Plan[],
  semestral: [
    {
      name: "Plan Esencial",
      tagline: "Proteccion basica para tramites puntuales.",
      totalPrice: "$59,97",
      monthlyEquivalent: "Equivalente a $9,99 por mes",
      badge: "Gestion estandar",
      benefits: [
        { label: "3 consultas telematicas" },
        { label: "Blindaje compra y venta de vehiculos" },
        { label: "Respaldo documental basico" },
        { label: "Llamada de emergencia", included: false },
        { label: "Blindaje inmobiliario", included: false },
        { label: "Calculo de prestaciones laborales", included: false },
      ],
    },
    {
      name: "Plan Contigo",
      tagline: "Tu abogado de cabecera siempre disponible.",
      totalPrice: "$112,97",
      monthlyEquivalent: "Equivalente a $18,82 por mes",
      badge: "Prioridad de agenda",
      featured: true,
      benefits: [
        { label: "6 consultas telematicas" },
        { label: "Llamadas de emergencia 24/7" },
        { label: "Plan de seguridad legal" },
        { label: "Blindaje inmobiliario y vehiculos" },
        { label: "Hoja de ruta sucesoral" },
        { label: "Calculo de conceptos laborales" },
      ],
    },
    {
      name: "Plan Contigo Plus",
      tagline: "Blindaje total para proyectos y empresas.",
      totalPrice: "$274,97",
      monthlyEquivalent: "Equivalente a $45,82 por mes",
      badge: "Atencion inmediata",
      benefits: [
        { label: "12 consultas telematicas" },
        { label: "Llamadas de emergencia ilimitadas" },
        { label: "Mediacion de conflictos" },
        { label: "Estructuracion de proyectos" },
        { label: "Redaccion de contratos" },
        { label: "Analisis de viabilidad legal" },
      ],
    },
  ] satisfies Plan[],
} as const;

export type PlanCycle = keyof typeof plansByCycle;

export const faqs = [
  {
    number: "01",
    question: "Como son las consultas?",
    answer:
      "Se realizan por llamada a traves de la aplicacion. Recibes orientacion clara y, si aplica, respaldo por escrito.",
  },
  {
    number: "02",
    question: "Atienden emergencias?",
    answer:
      "Si. Ante detencion, citacion o riesgo inminente se activa una orientacion inmediata segun el caso y la disponibilidad prioritaria del plan.",
  },
  {
    number: "03",
    question: "Pueden redactar documentos?",
    answer:
      "Si. Redactamos y revisamos poderes, contratos, escritos y otros documentos segun la necesidad juridica concreta.",
  },
  {
    number: "04",
    question: "Trabajan con emprendedores no registrados?",
    answer:
      "Si. Podemos ayudarte a operar con prevencion, formalizar tu actividad y cumplir obligaciones desde una base legal mas solida.",
  },
] as const;

export const footerDetails = {
  email: "contacto@legalcontigo.com",
  phone: "+58 201-1597",
  location: "Av. Universidad, Edif. Mercantil San Francisco, Piso Mezanina, Of. M10, Zona Centro, Caracas, Distrito Capital, 1010",
  legalName: "Escritorio Juridico Legal Contigo S.C.",
  rif: "J-508183657",
} as const;