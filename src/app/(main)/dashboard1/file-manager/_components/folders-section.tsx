"use client";

import { Clock, Folder } from "lucide-react";

import { cn } from "cn";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";

import type { FileManagerFolder } from "./data";

interface FoldersSectionProps {
  folders: FileManagerFolder[];
  selectedFolderId: string | null;
  onSelectFolder: (folderId: string | null) => void;
}

export function FoldersSection({ folders, selectedFolderId, onSelectFolder }: FoldersSectionProps) {
  return (
    <section className="flex flex-col gap-2" aria-labelledby="folders-heading">
      <div className="flex items-center justify-between">
        <h2 id="folders-heading" className="text-lg font-medium">
          Folders
        </h2>
        <span className="text-muted-foreground text-sm">{folders.length} folders</span>
      </div>
      {folders.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {folders.map((folder) => {
            const isSelected = selectedFolderId === folder.id;

            return (
              <Card
                key={folder.id}
                size="sm"
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                onClick={() => onSelectFolder(isSelected ? null : folder.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectFolder(isSelected ? null : folder.id);
                  }
                }}
                className={cn(
                  "cursor-pointer transition-colors",
                  isSelected ? "border-primary bg-muted/40" : "hover:bg-muted/20",
                )}
              >
                <CardHeader>
                  <div className="flex min-w-0 items-center gap-2">
                    <div className="bg-muted text-muted-foreground flex size-9 shrink-0 items-center justify-center rounded-lg">
                      <Folder className="size-4.5" />
                    </div>
                    <div className="flex min-w-0 flex-col gap-1">
                      <CardTitle className="truncate leading-none">{folder.name}</CardTitle>
                      <CardDescription className="text-xs">{folder.fileCount} files</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="text-muted-foreground flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-1.5">
                    <Clock className="size-3.5" />
                    <span>Updated {folder.updatedAt}</span>
                  </div>
                  <span>{folder.size}</span>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Empty className="min-h-32">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Folder />
            </EmptyMedia>
            <EmptyTitle>No folders yet</EmptyTitle>
            <EmptyDescription>No folders available.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </section>
  );
}