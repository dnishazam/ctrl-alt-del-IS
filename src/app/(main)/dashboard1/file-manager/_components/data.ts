import { File, FileArchive, FileChartColumn, FileImage, FileText } from "lucide-react";

export type FileKind = "document" | "spreadsheet" | "design" | "pdf" | "archive";
export type FileManagerView = "grid" | "list";

export const fileIcons = {
  archive: FileArchive,
  design: FileImage,
  document: FileText,
  pdf: File,
  spreadsheet: FileChartColumn,
} satisfies Record<FileKind, typeof File>;

export const fileKindLabels: Record<FileKind, string> = {
  archive: "Archive",
  design: "Design",
  document: "Document",
  pdf: "PDF",
  spreadsheet: "Spreadsheet",
};

export interface DispatchSlipItem {
  assetCode: string;
  toolName: string;
  qtyOut: number;
  qtyReturned: number;
  qtyMissing: number;
  checkoutCondition: string;
  returnCondition: string | null;
}

export interface DispatchPdfDocument {
  dispatchCode: string;
  projectName: string;
  destination: string;
  picName: string;
  approvedByName: string;
  departDate: string;
  expectedReturnDate: string;
  actualReturnDate: string;
  status: string;
  remarks: string;
  items: DispatchSlipItem[];
}

export interface FileManagerFolder {
  id: string;
  name: string;
  fileCount: number;
  size: string;
  updatedAt: string;
}

export interface FileManagerFile {
  id: string;
  folderId: string;
  name: string;
  kind: FileKind;
  size: string;
  owner: string;
  ownerInitials: string;
  modifiedAt: string;
  shared: boolean;
  starred: boolean;
  previewUrl?: string;
  details?: string;
  pdfDoc?: DispatchPdfDocument;
}