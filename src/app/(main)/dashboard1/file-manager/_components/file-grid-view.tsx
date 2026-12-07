"use client";

import { cn } from "cn";
import { Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

import { type FileManagerFile, fileIcons, fileKindLabels } from "./data";
import { FileActions } from "./file-actions";

interface FileGridViewProps {
  files: FileManagerFile[];
  starredIds: Record<string, boolean>;
  onToggleStar: (fileId: string, currentStarred: boolean) => void;
  onViewFile: (file: FileManagerFile) => void;
}

export function FileGridView({ files, starredIds, onToggleStar, onViewFile }: FileGridViewProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {files.map((file) => {
        const FileIcon = fileIcons[file.kind];
        const isStarred = starredIds[file.id] ?? file.starred;

        return (
          <Card key={file.id} size="sm" className="group/file">
            <CardContent>
              <div
                role="button"
                tabIndex={0}
                onClick={() => onViewFile(file)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onViewFile(file);
                  }
                }}
                className="bg-muted/50 relative flex h-36 cursor-pointer items-center justify-center overflow-hidden rounded-lg"
              >
                {file.previewUrl ? (
                  <img src={file.previewUrl} alt={file.name} className="h-full w-full object-cover" />
                ) : (
                  <FileIcon className="text-muted-foreground size-12" aria-hidden="true" />
                )}
                <Button
                  type="button"
                  variant="secondary"
                  size="icon-sm"
                  className={cn(
                    "absolute top-2 right-2 opacity-0 group-hover/file:opacity-100 focus-visible:opacity-100",
                    isStarred && "opacity-100",
                  )}
                  aria-label={isStarred ? `Unstar ${file.name}` : `Star ${file.name}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleStar(file.id, file.starred);
                  }}
                >
                  <Star className={cn(isStarred && "fill-current")} />
                </Button>
                <div className="text-muted-foreground bg-background/85 absolute inset-x-2 bottom-2 flex items-center justify-between gap-3 rounded px-2 py-0.5 text-xs">
                  <span>{fileKindLabels[file.kind]}</span>
                  <span className="truncate">{file.size}</span>
                </div>
              </div>
            </CardContent>
            <CardHeader>
              <CardTitle
                className="cursor-pointer truncate"
                onClick={() => onViewFile(file)}
              >
                {file.name}
              </CardTitle>
              <CardDescription className="truncate">
                {file.details ?? `Modified ${file.modifiedAt} by ${file.owner}`}
              </CardDescription>
              <CardAction>
                <FileActions
                  file={{ ...file, starred: isStarred }}
                  onToggleStar={() => onToggleStar(file.id, file.starred)}
                  onViewFile={onViewFile}
                />
              </CardAction>
            </CardHeader>
          </Card>
        );
      })}
    </div>
  );
}