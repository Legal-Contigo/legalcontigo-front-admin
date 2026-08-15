"use client";

import * as React from "react";
import { Check, ChevronsUpDown, User as UserIcon } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/shared/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/components/ui/popover";
import { cn } from "@/shared/lib/utils";

export interface UserComboboxOption {
    id: string | number;
    name: string;
    email?: string;
}

interface UserComboboxProps {
    users: UserComboboxOption[];
    selectedUserId: string;
    onSelectUser: (userId: string) => void;
    disabled?: boolean;
}

export function UserCombobox({
    users,
    selectedUserId,
    onSelectUser,
    disabled = false,
}: UserComboboxProps) {
    const [open, setOpen] = React.useState(false);

    const selectedUser = React.useMemo(() => {
        if (selectedUserId === "all") return null;
        return users.find((u) => String(u.id) === selectedUserId);
    }, [users, selectedUserId]);

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    disabled={disabled}
                    className="h-8 w-full sm:w-52 justify-between bg-background text-xs font-normal"
                >
                    <div className="flex items-center gap-1.5 truncate">
                        <UserIcon className="size-3.5 shrink-0 text-muted-foreground" />
                        <span className="truncate">
                            {selectedUser ? selectedUser.name : "Todos los autores"}
                        </span>
                    </div>
                    <ChevronsUpDown className="ml-1 size-3 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>

            <PopoverContent className="w-56 p-0" align="start">
                <Command>
                    <CommandInput placeholder="Buscar autor por nombre..." className="h-8 text-xs" />
                    <CommandList>
                        <CommandEmpty className="py-2 text-center text-xs text-muted-foreground">
                            No se encontraron autores
                        </CommandEmpty>
                        <CommandGroup>
                            <CommandItem
                                value="todos-los-autores"
                                onSelect={() => {
                                    onSelectUser("all");
                                    setOpen(false);
                                }}
                                className="text-xs"
                            >
                                <Check
                                    className={cn(
                                        "mr-2 size-3.5",
                                        selectedUserId === "all" ? "opacity-100" : "opacity-0"
                                    )}
                                />
                                Todos los autores
                            </CommandItem>
                            {users.map((user) => (
                                <CommandItem
                                    key={user.id}
                                    value={`${user.name} ${user.email ?? ""}`}
                                    onSelect={() => {
                                        onSelectUser(String(user.id));
                                        setOpen(false);
                                    }}
                                    className="text-xs"
                                >
                                    <Check
                                        className={cn(
                                            "mr-2 size-3.5",
                                            String(user.id) === selectedUserId ? "opacity-100" : "opacity-0"
                                        )}
                                    />
                                    <div className="flex flex-col">
                                        <span className="font-medium">{user.name}</span>
                                        {user.email && (
                                            <span className="text-[10px] text-muted-foreground">{user.email}</span>
                                        )}
                                    </div>
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
