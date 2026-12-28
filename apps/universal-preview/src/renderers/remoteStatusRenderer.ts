import type { RendererInstance, RendererMountContext } from "../core/types";
import { escapeHTML } from "../services/securityService";

function formatSourceBadge(ctx: RendererMountContext): string {
  const { fileItem } = ctx;
  if (fileItem.isRemote) {
    const label = fileItem.sourceType || fileItem.sourceLabel || "google-drive";
    return `Remote · ${label}`;
  }
  return `Local · ${fileItem.sourceLabel}`;
}

export async function mountRemoteStatusRenderer(ctx: RendererMountContext): Promise<RendererInstance> {
  const { fileItem, container } = ctx;
  const isRemote = Boolean(fileItem.isRemote);
  const canDownload = fileItem.permissions?.canDownload !== false && (Boolean(fileItem.file) || isRemote || Boolean(fileItem.localPath));
  const isFolder = fileItem.mime === "application/vnd.google-apps.folder";

  let heading = "Preview Unavailable";
  let detail =
    fileItem.remoteStatusMessage ||
    "Inline preview is not supported for this file format in the browser preview stage.";
  let badgeTone = "#f59e0b";

  if (isFolder) {
    heading = "Google Drive Folder";
    detail = "Folders cannot be rendered as a single preview. Select a document or file inside File Browser to preview it.";
    badgeTone = "#60a5fa";
  } else if (isRemote) {
    if (fileItem.remoteStatus === "unauthorized") {
      heading = "Google Authorization Required";
      detail =
        fileItem.remoteStatusMessage ||
        "The active Google account lacks permission or an active token to preview this remote file. Reconnect or authorize Drive scopes in Workspace APIs & Services.";
      badgeTone = "#f87171";
    } else if (fileItem.remoteStatus === "offline") {
      heading = "Remote File Offline";
      detail =
        fileItem.remoteStatusMessage ||
        "Remote Google file bytes could not be fetched while offline or disconnected. Metadata is preserved below, and authorized download remains available when connected.";
      badgeTone = "#fbbf24";
    } else if (fileItem.remoteStatus === "error") {
      heading = "Remote Preview Unavailable";
      detail =
        fileItem.remoteStatusMessage ||
        "The authorized Google proxy could not fetch preview content for this remote file.";
      badgeTone = "#f87171";
    } else if (fileItem.remoteStatus === "unsupported" || fileItem.supportStatus === "Unsupported" || !fileItem.file) {
      heading = "Unsupported Remote Preview";
      detail =
        fileItem.remoteStatusMessage ||
        `Inline preview is not available for ${fileItem.mime || fileItem.ext}. You can still download or open this remote file via authorized Google routes.`;
      badgeTone = "#fbbf24";
    }
  } else if (fileItem.supportStatus === "Unsupported") {
    heading = "Unsupported Preview Format";
    detail =
      fileItem.remoteStatusMessage ||
      `Universal Preview cannot render .${fileItem.ext} files inline. Metadata is preserved and download remains available.`;
  } else if (!fileItem.file && !fileItem.demo) {
    heading = "Local File Content Unavailable";
    detail =
      fileItem.remoteStatusMessage ||
      "This local file entry carries metadata only and has no readable file bytes loaded in this browser frame.";
  }

  ctx.onStatusChange(isRemote ? "Remote Status" : "Unsupported Format", "Status & Download Inspector");
  ctx.onControlsChange([]);

  const permsSummary = [
    fileItem.permissions?.canPreview === false ? "Preview: Blocked" : "Preview: Allowed",
    fileItem.permissions?.canDownload === false ? "Download: Blocked" : "Download: Allowed",
    fileItem.permissions?.canEdit ? "Edit: Allowed" : "Edit: Read-only"
  ].join(" · ");

  container.innerHTML = `
    <div
      data-testid="${isRemote ? "remote-status-preview-state" : "unsupported-preview-state"}"
      style="max-width:620px;margin:28px auto;padding:24px;border-radius:16px;background:rgba(20,23,27,0.94);border:1px solid #2e343d;color:#e6e8eb;font-family:Inter,system-ui,sans-serif;box-shadow:0 16px 40px rgba(0,0,0,0.4);"
    >
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:14px;">
        <span style="display:inline-flex;align-items:center;gap:8px;padding:4px 10px;border-radius:999px;font-size:11px;font-weight:700;background:rgba(255,255,255,0.06);border:1px solid ${badgeTone};color:${badgeTone};">
          ${escapeHTML(formatSourceBadge(ctx))}
        </span>
        <span style="font-size:11px;color:#9aa3af;font-family:ui-monospace,monospace;">
          ${escapeHTML(fileItem.ext)} · ${escapeHTML(fileItem.sizeLabel)}
        </span>
      </div>

      <h2 style="margin:0 0 8px 0;font-size:18px;font-weight:700;color:#ffffff;">${escapeHTML(heading)}</h2>
      <p style="margin:0 0 18px 0;font-size:13px;line-height:1.55;color:#c4c9d0;">${escapeHTML(detail)}</p>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;padding:14px;border-radius:12px;background:#0f1216;border:1px solid #262b33;font-size:12px;margin-bottom:18px;">
        <div><span style="color:#8b949e;display:block;font-size:10px;text-transform:uppercase;letter-spacing:0.06em;">File Name</span><strong style="color:#fff;word-break:break-word;">${escapeHTML(fileItem.name)}</strong></div>
        <div><span style="color:#8b949e;display:block;font-size:10px;text-transform:uppercase;letter-spacing:0.06em;">MIME Type</span><strong style="color:#c2e7ff;font-family:ui-monospace,monospace;word-break:break-all;">${escapeHTML(fileItem.mime || "application/octet-stream")}</strong></div>
        <div><span style="color:#8b949e;display:block;font-size:10px;text-transform:uppercase;letter-spacing:0.06em;">Modified</span><strong style="color:#e6e8eb;">${escapeHTML(fileItem.modifiedLabel)}</strong></div>
        <div><span style="color:#8b949e;display:block;font-size:10px;text-transform:uppercase;letter-spacing:0.06em;">Permissions</span><strong style="color:#e6e8eb;">${escapeHTML(permsSummary)}</strong></div>
        ${
          isRemote
            ? `<div><span style="color:#8b949e;display:block;font-size:10px;text-transform:uppercase;letter-spacing:0.06em;">Google Account ID</span><strong style="color:#a8c7fa;font-family:ui-monospace,monospace;">${escapeHTML(fileItem.accountId || "Unscoped")}</strong></div>`
            : ""
        }
        ${
          fileItem.providerFileId
            ? `<div><span style="color:#8b949e;display:block;font-size:10px;text-transform:uppercase;letter-spacing:0.06em;">Remote File ID</span><strong style="color:#e6e8eb;font-family:ui-monospace,monospace;word-break:break-all;">${escapeHTML(fileItem.providerFileId)}</strong></div>`
            : ""
        }
      </div>

      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
        <button
          type="button"
          data-testid="preview-download-btn"
          ${canDownload ? "" : "disabled"}
          style="padding:9px 16px;border-radius:10px;border:1px solid ${canDownload ? "#2563eb" : "#374151"};background:${canDownload ? "#1d4ed8" : "#1f2937"};color:${canDownload ? "#ffffff" : "#9ca3af"};font-size:12px;font-weight:700;cursor:${canDownload ? "pointer" : "not-allowed"};"
        >
          ${isRemote ? "Download Authorized Copy" : "Download File"}
        </button>

        ${
          fileItem.file && !isRemote
            ? `<button type="button" data-testid="preview-hex-inspect-btn" style="padding:9px 14px;border-radius:10px;border:1px solid #34383e;background:#1b1f24;color:#e6e8eb;font-size:12px;font-weight:600;cursor:pointer;">Inspect Raw Bytes (Hex)</button>`
            : ""
        }

        ${
          fileItem.webViewLink
            ? `<a href="${escapeHTML(fileItem.webViewLink)}" target="_blank" rel="noopener noreferrer" style="padding:9px 14px;border-radius:10px;border:1px solid #34383e;background:#1b1f24;color:#c2e7ff;font-size:12px;font-weight:600;text-decoration:none;">Open Remote Link</a>`
            : ""
        }
      </div>
    </div>
  `;

  container.querySelector<HTMLButtonElement>('[data-testid="preview-download-btn"]')?.addEventListener("click", () => {
    if (!canDownload) {
      ctx.onToast("Download is disabled by file permissions.", true);
      return;
    }
    ctx.onOpenExternalRequest();
  });

  container.querySelector<HTMLButtonElement>('[data-testid="preview-hex-inspect-btn"]')?.addEventListener("click", () => {
    window.SlatePreviewBridge?.switchRenderer("hex");
  });

  return {
    dispose: () => {
      container.replaceChildren();
    }
  };
}
