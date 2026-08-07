import { ActivityItem } from "../types";

export const MOCK_ACTIVITIES: ActivityItem[] = [
    {
        id: "act-1",
        description: "Revisión de contrato de arrendamiento para el caso #402. Se ajustaron las cláusulas de penalización por mora.",
        category: "documento",
        createdAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(), // hace 25 min
        author: {
            name: "Dra. Sofía Martínez",
            role: "Abogado Asociado",
        },
        tags: ["Contratos", "Caso #402"],
    },
    {
        id: "act-2",
        description: "Llamada con cliente Juan Pérez para coordinar envío de poder judicial notariado.",
        category: "llamada",
        createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(), // hace 3 hrs
        author: {
            name: "Lic. Carlos Rodríguez",
            role: "Master / Socio Senior",
        },
        tags: ["Llamada", "Poder Judicial"],
    },
    {
        id: "act-3",
        description: "Reunión estratégica con el equipo legal para evaluar jurisprudencia reciente en derecho laboral.",
        category: "reunion",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(), // hace 6 hrs
        author: {
            name: "Dra. Sofía Martínez",
            role: "Abogado Asociado",
        },
        tags: ["Reunión", "Laboral"],
    },
    {
        id: "act-4",
        description: "Investigación sobre precedentes del Tribunal Supremo referentes a demandas de arbitraje comercial.",
        category: "investigacion",
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // hace 1 día
        author: {
            name: "Lic. Carlos Rodríguez",
            role: "Master / Socio Senior",
        },
        tags: ["Investigación", "Mercantil"],
    },
];
