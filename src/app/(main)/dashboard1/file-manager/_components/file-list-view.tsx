"use client";

import { cn } from "cn";
import { Star } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

import { type FileManagerFile, fileIcons } from "./data";
import { FileActions } from "./file-actions";

interface FileListViewProps {
  files: FileManagerFile[];
  starredIds: Record<string, boolean>;
  onToggleStar: (fileId: string, currentStarred: boolean) => void;
  onViewFile: (file: FileManagerFile) => void;
}

export function FileListView({ files, starredIds, onToggleStar, onViewFile }: FileListViewProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="pl-0">Name</TableHead>
          <TableHead className="hidden md:table-cell">Owner</TableHead>
          <TableHead className="hidden lg:table-cell">Modified</TableHead>
          <TableHead className="hidden sm:table-cell">Size</TableHead>
          <TableHead className="w-20">
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {files.map((file) => {
          const FileIcon = fileIcons[file.kind];
          const isStarred = starredIds[file.id] ?? file.starred;

          return (
            <TableRow key={file.id}>
              <TableCell className="pl-0">
                <div className="flex min-w-0 items-center gap-3">
                  {file.previewUrl ? (
                    <img
                      src={file.previewUrl}
                      alt={file.name}
                      className="size-6 shrink-0 rounded object-cover"
                    />
                  ) : (
                    <FileIcon className="text-muted-foreground size-5 shrink-0" />
                  )}
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    className="h-auto max-w-72 justify-start px-0"
                    onClick={() => onViewFile(file)}
                  >
                    <span className="truncate">{file.name}</span>
                  </Button>
                  {file.shared && (
                    <Badge variant="outline" className="hidden xl:inline-flex">
                      Shared
                    </Badge>
                  )}
                </div>
              </TableCell>
              <TableCell className="hidden md:table-cell">
                <div className="flex items-center gap-2">
                  <Avatar size="sm">
                    <AvatarFallback>{file.ownerInitials}</AvatarFallback>
                  </Avatar>
                  <span>{file.owner}</span>
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground hidden lg:table-cell">{file.modifiedAt}</TableCell>
              <TableCell className="text-muted-foreground hidden sm:table-cell">{file.size}</TableCell>
              <TableCell>
                <div className="flex items-center justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={isStarred ? `Unstar ${file.name}` : `Star ${file.name}`}
                    onClick={() => onToggleStar(file.id, file.starred)}
                  >
                    <Star className={cn(isStarred && "fill-current")} />
                  </Button>
                  <FileActions
                    file={{ ...file, starred: isStarred }}
                    onToggleStar={() => onToggleStar(file.id, file.starred)}
                    onViewFile={onViewFile}
                  />
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}