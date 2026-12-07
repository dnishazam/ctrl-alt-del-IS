"use client";

import * as React from "react";
import Link from "next/link";

import { Grid2X2, List, Printer, X } from "lucide-react";
import { createPortal } from "react-dom";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { getCompanyNameAction } from "@/server/company-actions";

import type { FileManagerFile, FileManagerFolder, FileManagerView } from "./data";
import { FileGridView } from "./file-grid-view";
import { FileListView } from "./file-list-view";
import { FileManagerToolbar } from "./file-manager-toolbar";
import { FoldersSection } from "./folders-section";

function FileDocumentSheet({
  file,
  companyName,
  forPrint = false,
}: {
  file: FileManagerFile;
  companyName: string;
  forPrint?: boolean;
}) {
  return (
    <div
      className={
        forPrint
          ? "relative min-h-[1056px] w-full overflow-hidden bg-white p-10 text-stone-900"
          : "relative overflow-hidden"
      }
    >
      {/* Centered Big Watermark */}
      <div
        aria-hidden="true"
        className={`pointer-events-none z-20 overflow-hidden select-none ${
          forPrint ? "fixed inset-0" : "absolute inset-0"
        }`}
      >
        <span className="absolute top-1/2 left-1/2 w-[90%] -translate-x-1/2 -translate-y-1/2 -rotate-[30deg] text-center text-7xl leading-tight font-black tracking-[0.2em] break-words uppercase text-stone-900 opacity-[0.08] print:opacity-[0.1]">
          {companyName}
        </span>
      </div>

      <div className="relative z-10 space-y-4 text-sm">
        {forPrint && (
          <div className="border-b-2 border-stone-900 pb-4">
            <p className="text-xs font-semibold tracking-wider text-stone-500 uppercase">
              {companyName} · File Archive
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-stone-900">{file.name}</h2>
            <p className="mt-1 text-xs text-stone-600">
              Owner: {file.owner} · Modified: {file.modifiedAt}
            </p>
          </div>
        )}

        {file.pdfDoc ? (
          <div className="space-y-4">
            <div className="grid gap-3 rounded-lg border p-4 sm:grid-cols-2">
              <div>
                <span className="text-muted-foreground text-xs">Dispatch Code</span>
                <div className="font-semibold">{file.pdfDoc.dispatchCode}</div>
              </div>
              <div>
                <span className="text-muted-foreground text-xs">Project</span>
                <div className="font-semibold">{file.pdfDoc.projectName}</div>
              </div>
              <div>
                <span className="text-muted-foreground text-xs">Destination</span>
                <div>{file.pdfDoc.destination}</div>
              </div>
              <div>
                <span className="text-muted-foreground text-xs">Status</span>
                <div className="uppercase">{file.pdfDoc.status}</div>
              </div>
              <div>
                <span className="text-muted-foreground text-xs">PIC</span>
                <div>{file.pdfDoc.picName}</div>
              </div>
              <div>
                <span className="text-muted-foreground text-xs">Approved By</span>
                <div>{file.pdfDoc.approvedByName}</div>
              </div>
              <div>
                <span className="text-muted-foreground text-xs">Depart / Expected Return</span>
                <div>
                  {file.pdfDoc.departDate} → {file.pdfDoc.expectedReturnDate}
                </div>
              </div>
              <div>
                <span className="text-muted-foreground text-xs">Remarks</span>
                <div>{file.pdfDoc.remarks}</div>
              </div>
            </div>

            {file.pdfDoc.items.length > 0 && (
              <div className="overflow-x-auto rounded-lg border">
                <table className="w-full text-left text-xs">
                  <thead className="bg-muted/50 border-b">
                    <tr>
                      <th className="p-2.5">Asset Code</th>
                      <th className="p-2.5">Tool</th>
                      <th className="p-2.5">Qty Out</th>
                      <th className="p-2.5">Returned</th>
                      <th className="p-2.5">Missing</th>
                      <th className="p-2.5">Condition</th>
                    </tr>
                  </thead>
                  <tbody>
                    {file.pdfDoc.items.map((it, idx) => (
                      <tr key={`${it.assetCode}-${idx}`} className="border-b last:border-0">
                        <td className="p-2.5 font-medium">{it.assetCode}</td>
                        <td className="p-2.5">{it.toolName}</td>
                        <td className="p-2.5">{it.qtyOut}</td>
                        <td className="p-2.5">{it.qtyReturned}</td>
                        <td className="p-2.5">{it.qtyMissing}</td>
                        <td className="p-2.5">{it.returnCondition ?? it.checkoutCondition}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          <>
            <p>{file.details ?? file.name}</p>
            {file.previewUrl && (
              <img
                src={file.previewUrl}
                alt={file.name}
                className="max-h-80 w-auto rounded-md border object-contain"
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}

export function FileManagerClient({
  folders,
  files,
  initialView,
  companyName: initialCompanyName,
}: {
  folders: FileManagerFolder[];
  files: FileManagerFile[];
  initialView: FileManagerView;
  companyName?: string;
}) {
  const [mounted, setMounted] = React.useState(false);
  const [companyName, setCompanyName] = React.useState(initialCompanyName || "IILMU Audit System");
  const [selectedFolderId, setSelectedFolderId] = React.useState<string | null>(null);
  const [activeView, setActiveView] = React.useState<FileManagerView>(initialView);
  const [searchQuery, setSearchQuery] = React.useState<string>("");
  const [starredIds, setStarredIds] = React.useState<Record<string, boolean>>({});
  const [viewingFile, setViewingFile] = React.useState<FileManagerFile | null>(null);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (initialCompanyName) {
      setCompanyName(initialCompanyName);
      return;
    }
    let active = true;
    void getCompanyNameAction().then((name) => {
      if (active && name) setCompanyName(name);
    });
    return () => {
      active = false;
    };
  }, [initialCompanyName]);

  const selectedFolder = React.useMemo(
    () => folders.find((f) => f.id === selectedFolderId) ?? null,
    [folders, selectedFolderId],
  );

  const visibleFiles = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return files.filter((file) => {
      const matchesFolder = !selectedFolderId || file.folderId === selectedFolderId;
      const matchesSearch =
        !q ||
        file.name.toLowerCase().includes(q) ||
        file.owner.toLowerCase().includes(q) ||
        (file.details ?? "").toLowerCase().includes(q);
      return matchesFolder && matchesSearch;
    });
  }, [files, selectedFolderId, searchQuery]);

  function handleToggleStar(fileId: string, currentStarred: boolean) {
    setStarredIds((prev) => ({
      ...prev,
      [fileId]: !(prev[fileId] ?? currentStarred),
    }));
  }

  return (
    <div className="flex flex-col gap-4">
      {mounted && viewingFile
        ? createPortal(
            <div data-print-root>
              <FileDocumentSheet file={viewingFile} companyName={companyName} forPrint />
            </div>,
            document.body,
          )
        : null}

      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl leading-none tracking-tight">My files</h1>
          <p className="text-muted-foreground text-sm">Browse folders and files.</p>
        </div>
      </div>

      <FileManagerToolbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      <FoldersSection
        folders={folders}
        selectedFolderId={selectedFolderId}
        onSelectFolder={setSelectedFolderId}
      />

      {viewingFile && (
        <Card className="border-primary/40">
          <CardHeader className="flex flex-row items-start justify-between gap-4 border-b">
            <div>
              <CardTitle>{viewingFile.name}</CardTitle>
              <CardDescription>
                Owner: {viewingFile.owner} · Modified: {viewingFile.modifiedAt}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              {viewingFile.kind === "pdf" && (
                <Button type="button" variant="outline" size="sm" onClick={() => window.print()}>
                  <Printer className="mr-1.5 size-4" />
                  Print PDF
                </Button>
              )}
              <Button type="button" variant="ghost" size="icon-sm" onClick={() => setViewingFile(null)}>
                <X className="size-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-5">
            <FileDocumentSheet file={viewingFile} companyName={companyName} />
          </CardContent>
        </Card>
      )}

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-medium">{selectedFolder ? selectedFolder.name : "All files"}</h2>
            {selectedFolder && (
              <Button type="button" variant="ghost" size="sm" onClick={() => setSelectedFolderId(null)}>
                Show all
              </Button>
            )}
          </div>
          <ToggleGroup
            type="single"
            variant="outline"
            size="sm"
            spacing={0}
            value={activeView}
            onValueChange={(val) => {
              if (val === "grid" || val === "list") setActiveView(val);
            }}
            aria-label="File view"
          >
            <ToggleGroupItem value="grid" asChild>
              <Link href="?view=grid" prefetch={false} replace scroll={false}>
                <Grid2X2 />
                Grid View
              </Link>
            </ToggleGroupItem>
            <ToggleGroupItem value="list" asChild>
              <Link href="?view=list" prefetch={false} replace scroll={false}>
                <List />
                List View
              </Link>
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
        {activeView === "list" ? (
          <FileListView
            files={visibleFiles}
            starredIds={starredIds}
            onToggleStar={handleToggleStar}
            onViewFile={setViewingFile}
          />
        ) : (
          <FileGridView
            files={visibleFiles}
            starredIds={starredIds}
            onToggleStar={handleToggleStar}
            onViewFile={setViewingFile}
          />
        )}
      </div>
    </div>
  );
}