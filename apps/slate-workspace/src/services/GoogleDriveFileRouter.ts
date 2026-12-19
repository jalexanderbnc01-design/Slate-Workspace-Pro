/**
 * GoogleDriveFileRouter.ts
 * Routing and MIME type classification for Google Drive, Docs, Sheets, Slides, PDFs, and Office files.
 * Prevents file-type mismatching (such as .xlsx appearing in Docs) and provides canonical embedding URLs.
 */

import { DriveItem } from '../types/slate';

export type DriveFileCategory =
  | 'google-doc'
  | 'google-sheet'
  | 'google-slide'
  | 'docx'
  | 'xlsx'
  | 'pdf'
  | 'text'
  | 'image'
  | 'folder'
  | 'generic';

export interface FileTypeMeta {
  category: DriveFileCategory;
  label: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  isNativeGoogle: boolean;
  canEmbedInDocs: boolean;
  canEmbedInSheets: boolean;
}

/**
 * Accurately classifies a Drive item based on exact MIME type and file extension.
 */
export function getDriveFileCategory(file: { name?: string; mimeType?: string; type?: string }): DriveFileCategory {
  const mime = (file.mimeType || '').toLowerCase();
  const name = (file.name || '').toLowerCase();

  // 1. Native Google Workspace files
  if (mime === 'application/vnd.google-apps.document') return 'google-doc';
  if (mime === 'application/vnd.google-apps.spreadsheet') return 'google-sheet';
  if (mime === 'application/vnd.google-apps.presentation') return 'google-slide';
  if (mime === 'application/vnd.google-apps.folder') return 'folder';

  // 2. Microsoft Office Spreadsheets (.xlsx, .xls, .csv)
  if (
    mime.includes('spreadsheetml') ||
    mime.includes('ms-excel') ||
    name.endsWith('.xlsx') ||
    name.endsWith('.xls') ||
    name.endsWith('.csv')
  ) {
    return 'xlsx';
  }

  // 3. Microsoft Office Word (.docx, .doc)
  if (
    mime.includes('wordprocessingml') ||
    mime.includes('msword') ||
    name.endsWith('.docx') ||
    name.endsWith('.doc')
  ) {
    return 'docx';
  }

  // 4. PDFs
  if (mime === 'application/pdf' || name.endsWith('.pdf')) {
    return 'pdf';
  }

  // 5. Plain text / Markdown / RTF / Code
  if (
    mime.startsWith('text/') ||
    name.endsWith('.txt') ||
    name.endsWith('.md') ||
    name.endsWith('.rtf') ||
    name.endsWith('.json') ||
    name.endsWith('.ts') ||
    name.endsWith('.js')
  ) {
    return 'text';
  }

  // 6. Images
  if (mime.startsWith('image/')) {
    return 'image';
  }

  // Fallback to item.type if available
  if (file.type === 'doc') return 'google-doc';
  if (file.type === 'sheet') return 'google-sheet';
  if (file.type === 'slide') return 'google-slide';
  if (file.type === 'pdf') return 'pdf';

  return 'generic';
}

/**
 * Returns UI badge metadata for displaying file format in explorers and headers.
 */
export function getFileTypeMeta(file: { name?: string; mimeType?: string; type?: string }): FileTypeMeta {
  const category = getDriveFileCategory(file);

  switch (category) {
    case 'google-doc':
      return {
        category,
        label: 'Google Doc',
        badgeBg: 'bg-[#004a77]/30',
        badgeText: 'text-[#a8c7fa]',
        badgeBorder: 'border-[#00609b]',
        isNativeGoogle: true,
        canEmbedInDocs: true,
        canEmbedInSheets: false,
      };
    case 'google-sheet':
      return {
        category,
        label: 'Google Sheet',
        badgeBg: 'bg-[#0f5223]/30',
        badgeText: 'text-[#4caf50]',
        badgeBorder: 'border-[#235835]',
        isNativeGoogle: true,
        canEmbedInDocs: false,
        canEmbedInSheets: true,
      };
    case 'google-slide':
      return {
        category,
        label: 'Google Slide',
        badgeBg: 'bg-[#5c3800]/30',
        badgeText: 'text-[#ffb74d]',
        badgeBorder: 'border-[#8c5300]',
        isNativeGoogle: true,
        canEmbedInDocs: false,
        canEmbedInSheets: false,
      };
    case 'docx':
      return {
        category,
        label: 'Word (.docx)',
        badgeBg: 'bg-[#1a365d]/40',
        badgeText: 'text-[#90cdf4]',
        badgeBorder: 'border-[#2b6cb0]',
        isNativeGoogle: false,
        canEmbedInDocs: true,
        canEmbedInSheets: false,
      };
    case 'xlsx':
      return {
        category,
        label: 'Excel (.xlsx)',
        badgeBg: 'bg-[#1c4532]/40',
        badgeText: 'text-[#9ae6b4]',
        badgeBorder: 'border-[#276749]',
        isNativeGoogle: false,
        canEmbedInDocs: false,
        canEmbedInSheets: true,
      };
    case 'pdf':
      return {
        category,
        label: 'PDF Document',
        badgeBg: 'bg-[#742a2a]/40',
        badgeText: 'text-[#feb2b2]',
        badgeBorder: 'border-[#9b2c2c]',
        isNativeGoogle: false,
        canEmbedInDocs: true,
        canEmbedInSheets: false,
      };
    case 'text':
      return {
        category,
        label: 'Text Document',
        badgeBg: 'bg-[#2d3748]/50',
        badgeText: 'text-[#e2e8f0]',
        badgeBorder: 'border-[#4a5568]',
        isNativeGoogle: false,
        canEmbedInDocs: true,
        canEmbedInSheets: false,
      };
    default:
      return {
        category,
        label: 'Document',
        badgeBg: 'bg-[#282a2d]',
        badgeText: 'text-[#c4c7c5]',
        badgeBorder: 'border-[#444746]',
        isNativeGoogle: false,
        canEmbedInDocs: true,
        canEmbedInSheets: false,
      };
  }
}

/**
 * Filter function to determine whether a Drive file belongs in Google Docs Explorer.
 * Excludes spreadsheets, presentation decks, folders, and image files.
 */
export function isDocExplorerItem(file: DriveItem): boolean {
  const category = getDriveFileCategory(file);
  return (
    category === 'google-doc' ||
    category === 'docx' ||
    category === 'text' ||
    (file.type === 'doc' && category !== 'xlsx' && category !== 'google-sheet' && category !== 'google-slide')
  );
}

/**
 * Filter function to determine whether a Drive file belongs in Google Sheets Explorer.
 */
export function isSheetExplorerItem(file: DriveItem): boolean {
  const category = getDriveFileCategory(file);
  return (
    category === 'google-sheet' ||
    category === 'xlsx' ||
    file.type === 'sheet'
  );
}

/**
 * Returns the proper Google URL for embedding or opening a document.
 */
export function constructDocUrl(
  file: DriveItem,
  mode: 'edit' | 'preview' | 'embed' = 'edit'
): { embedUrl: string; directUrl: string; isNativeGoogle: boolean } {
  const cleanId = file.id.replace(/^(doc-|sheet-|file-)/, '');
  const category = getDriveFileCategory(file);

  if (category === 'google-doc') {
    let embedUrl = `https://docs.google.com/document/d/${cleanId}/edit?usp=drivesdk&embedded=true`;
    if (mode === 'preview') {
      embedUrl = `https://docs.google.com/document/d/${cleanId}/preview`;
    } else if (mode === 'embed') {
      embedUrl = `https://docs.google.com/document/d/${cleanId}/pub?embedded=true`;
    }
    const directUrl = file.webViewLink || `https://docs.google.com/document/d/${cleanId}/edit`;
    return { embedUrl, directUrl, isNativeGoogle: true };
  }

  if (category === 'docx' || category === 'pdf' || category === 'text') {
    // For non-native files in Google Drive, Google Drive Preview provides safe embedded viewing
    const embedUrl = `https://drive.google.com/file/d/${cleanId}/preview`;
    const directUrl = file.webViewLink || `https://drive.google.com/file/d/${cleanId}/view`;
    return { embedUrl, directUrl, isNativeGoogle: false };
  }

  // Fallback
  const embedUrl = `https://docs.google.com/document/d/${cleanId}/edit?usp=drivesdk&embedded=true`;
  const directUrl = file.webViewLink || `https://docs.google.com/document/d/${cleanId}/edit`;
  return { embedUrl, directUrl, isNativeGoogle: false };
}
