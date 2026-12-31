import { Directory, File, FileMode, Paths } from 'expo-file-system';

const downloadsDirectory = new Directory(Paths.document, 'study-documents');

function getDestination(document) {
  return new File(downloadsDirectory, `${document.id}.pdf`);
}

function validateDocumentUrl(url) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error('This document does not have a valid download address.');
  }
  if (parsed.protocol !== 'https:') {
    throw new Error('For your security, documents must use a secure HTTPS address.');
  }
}

function hasPdfHeader(file) {
  const handle = file.open(FileMode.ReadOnly);
  try {
    const header = handle.readBytesSync(5);
    return header.length === 5 && String.fromCharCode(...header) === '%PDF-';
  } finally {
    handle.close();
  }
}

export function getDownloadedDocument(document) {
  const file = getDestination(document);
  if (!file.exists || (file.size ?? 0) === 0) return null;
  try {
    return hasPdfHeader(file) ? file : null;
  } catch {
    return null;
  }
}

export async function downloadStudyDocument(document, onProgress) {
  validateDocumentUrl(document.url);
  downloadsDirectory.create({ intermediates: true, idempotent: true });

  const destination = getDestination(document);
  const existing = getDownloadedDocument(document);
  if (existing) return existing;
  if (destination.exists) destination.delete();

  const task = File.createDownloadTask(document.url, destination, {
    onProgress: ({ bytesWritten, totalBytes }) => {
      if (totalBytes > 0) onProgress(Math.min(1, bytesWritten / totalBytes));
    },
  });

  try {
    const downloaded = await task.downloadAsync();
    if (!downloaded || !downloaded.exists || (downloaded.size ?? 0) === 0) {
      throw new Error('The document download was empty or incomplete.');
    }
    if (!hasPdfHeader(downloaded)) {
      throw new Error('The address did not return a PDF file.');
    }
    onProgress(1);
    return downloaded;
  } catch (error) {
    if (destination.exists) destination.delete();
    throw error;
  }
}

export async function openStudyDocument(document) {
  const file = getDownloadedDocument(document);
  if (!file) throw new Error('Download this document before opening it.');

  if (!(await File.canPreview(file, { mimeType: 'application/pdf' }))) {
    throw new Error('No PDF viewer is available on this device. Install or enable a PDF viewer, then try again.');
  }
  await File.preview(file, { title: document.title, mimeType: 'application/pdf' });
}
