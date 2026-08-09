export type ActivityCategory =
    | "llamada"
    | "reunion"
    | "documento"
    | "documentos"
    | "entregas"
    | "investigacion"
    | "general";

export interface ActivityItem {
    id: string;
    description: string;
    category: ActivityCategory;
    createdAt: string; // ISO String or relative display string
    author: {
        name: string;
        avatarUrl?: string;
        role: string;
    };
    tags?: string[];
}

export interface CreateActivityInput {
    description: string;
    category: ActivityCategory;
}
