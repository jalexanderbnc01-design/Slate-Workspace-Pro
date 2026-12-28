/**
 * WorkspaceGoogleServicesPanel.tsx
 *
 * Backend-driven Google service registry panel for the APIs & Services Hub catalog tab.
 * All requests route through same-origin slateFetch + slateApiUrl with explicit accountId.
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { slateApiUrl, slateFetch } from '../../services/GoogleOAuthManager';

export interface WorkspaceGoogleServicesPanelProps {
  accountId?: string | null;
  onConfirmAction?: (config: {
    title: string;
    description: string;
    confirmLabel: string;
    destructive?: boolean;
    onConfirm: () => Promise<void> | void;
  }) => void;
}

interface BackendService {
  serviceId: string;
  serviceName: string;
  version: string;
  configurationStatus: string;
  connectionStatus: string;
  operationCount: number;
  requiredScopes: string[];
  missingScopes: string[];
  lastVerification: { authorized: boolean; operational: boolean; error: string | null; at: string } | null;
  deprecationStatus: string;
  documentationLink: string | null;
}

interface DirectoryApi {
  id: string;
  name?: string;
  version?: string;
  title?: string;
  description?: string;
  discoveryRestUrl?: string;
  preferred?: boolean;
}

interface ActivityRow {
  seq: number;
  at: string;
  capabilityId: string;
  method?: string;
  status: string;
  httpStatus?: number;
  latencyMs?: number;
  error?: string;
}

const STATUS_BADGE: Record<string, { label: string; cls: string }> = {
  OPERATIONAL: { label: 'Operational', cls: 'bg-[#0f2e1b] text-[#81c995] border-[#1e6138]' },
  AUTHORIZED: { label: 'Authorized', cls: 'bg-[#0f2e1b] text-[#81c995] border-[#1e6138]' },
  SCOPE_DEFICIT: { label: 'Scope Needed', cls: 'bg-[#302313] text-[#ffd27a] border-[#664400]' },
  DISCONNECTED: { label: 'Disconnected', cls: 'bg-[#302313] text-[#ffd27a] border-[#664400]' },
  DISCOVERED: { label: 'Discovered', cls: 'bg-[#282a2d] text-[#c4c7c5] border-[#444746]' },
};

const STATUS_BADGE_FALLBACK = { label: 'Unknown', cls: 'bg-[#282a2d] text-[#c4c7c5] border-[#444746]' };

function describeStatusError(status: number, payload: any, fallback: string): string {
  if (payload?.error) return payload.error;
  if (status === 503) return 'Google backend route is unavailable on this local-only host (503).';
  if (status === 401) return 'Google authorization expired or missing (401).';
  if (status === 403) return 'Permission denied by Google service authority (403).';
  return fallback;
}

export const WorkspaceGoogleServicesPanel: React.FC<WorkspaceGoogleServicesPanelProps> = ({
  accountId = null,
  onConfirmAction,
}) => {
  const [services, setServices] = useState<BackendService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(true);

  // Directory discovery
  const [dirQuery, setDirQuery] = useState('');
  const [dirResults, setDirResults] = useState<DirectoryApi[] | null>(null);
  const [dirLoading, setDirLoading] = useState(false);
  const [dirError, setDirError] = useState<string | null>(null);

  // Activity
  const [activity, setActivity] = useState<ActivityRow[]>([]);
  const [stats, setStats] = useState<{ inFlight: number; requestsLastHour: number; errorsLastHour: number } | null>(null);

  const loadServices = useCallback(async () => {
    try {
      const res = await slateFetch(slateApiUrl('/api/google/services'), undefined, { accountId });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) {
        setServices(json.services || []);
        setError(null);
      } else {
        setError(describeStatusError(res.status, json, 'Failed to load service registry'));
      }
    } catch {
      setError('Google service registry route is unreachable on this host.');
    } finally {
      setLoading(false);
    }
  }, [accountId]);

  const loadActivity = useCallback(async () => {
    try {
      const res = await slateFetch(slateApiUrl('/api/google/api-activity?limit=12'), undefined, { accountId });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) {
        setActivity(json.activity || []);
        setStats(json.stats || null);
      }
    } catch {
      // Activity is best-effort telemetry.
    }
  }, [accountId]);

  useEffect(() => {
    loadServices();
    loadActivity();
    const t = setInterval(() => {
      loadServices();
      loadActivity();
    }, 20000);
    return () => clearInterval(t);
  }, [loadServices, loadActivity]);

  const postServiceAction = async (
    action: 'discover' | 'activate' | 'deactivate' | 'verify',
    serviceId: string,
    version?: string
  ) => {
    setBusyKey(`${action}:${serviceId}`);
    try {
      const res = await slateFetch(
        slateApiUrl(`/api/google/services/${action}`),
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ serviceId, version, accountId }),
        },
        { accountId }
      );
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        setError(describeStatusError(res.status, json, `Service ${action} failed`));
      } else {
        setError(null);
      }
      await Promise.all([loadServices(), loadActivity()]);
    } catch (err: any) {
      setError(err?.message || `Service ${action} failed`);
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeactivateClick = (svc: BackendService) => {
    const run = () => postServiceAction('deactivate', svc.serviceId, svc.version);
    if (onConfirmAction) {
      onConfirmAction({
        title: `Deactivate ${svc.serviceName}?`,
        description: `This removes the active backend capability for ${svc.serviceId}@${svc.version} and reverts it to Discovered state.`,
        confirmLabel: 'Confirm Deactivate',
        destructive: true,
        onConfirm: run,
      });
    } else {
      run();
    }
  };

  const searchDirectory = async () => {
    setDirLoading(true);
    setDirError(null);
    try {
      const res = await slateFetch(
        slateApiUrl(`/api/google/discovery/directory?query=${encodeURIComponent(dirQuery)}`),
        undefined,
        { accountId }
      );
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) {
        setDirResults((json.apis || json.directory || json.items || []).slice(0, 40));
        setDirError(null);
      } else {
        setDirError(describeStatusError(res.status, json, 'Directory lookup failed'));
      }
    } catch (err: any) {
      setDirError(err?.message || 'Directory lookup failed');
    } finally {
      setDirLoading(false);
    }
  };

  return (
    <div className="rounded-2xl bg-[#1e2022] border border-[#444746] overflow-hidden">
      {/* Header */}
      <div
        className="flex items-center justify-between gap-2 p-4 cursor-pointer select-none"
        onClick={() => setExpanded((v) => !v)}
      >
        <div className="flex items-center gap-2 min-w-0">
          <ShieldCheck className="w-4 h-4 text-[#a8c7fa] shrink-0" />
          <h3 className="text-sm font-bold text-white tracking-tight">
            Google Service Registry <span className="text-[10px] font-medium text-[#8e918f]">(backend authority)</span>
          </h3>
          <span className="text-[10px] font-bold px-2 py-0.2 rounded-full bg-[#282a2d] text-[#c4c7c5] border border-[#444746]">
            {services.length} registered
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={(e) => {
              e.stopPropagation();
              loadServices();
              loadActivity();
            }}
            className="p-1.5 rounded-lg bg-[#282a2d] hover:bg-[#333538] text-[#c4c7c5] transition cursor-pointer"
            title="Refresh registry"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
          {expanded ? <ChevronUp className="w-4 h-4 text-[#8e918f]" /> : <ChevronDown className="w-4 h-4 text-[#8e918f]" />}
        </div>
      </div>

      {expanded && (
        <div className="px-4 pb-4 space-y-3 border-t border-[#333538] pt-3">
          {error && (
            <div className="text-[11px] text-[#ffb4ab] bg-[#3f191b]/60 border border-[#602528] rounded-xl px-3 py-2 flex items-center gap-2">
              <XCircle className="w-3.5 h-3.5 shrink-0" />
              <span className="break-words">{error}</span>
            </div>
          )}

          {/* Executor telemetry strip */}
          {stats && (
            <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono text-[#8e918f]">
              <span className="px-2 py-0.5 rounded-full bg-[#16181a] border border-[#333538]">in-flight: {stats.inFlight}</span>
              <span className="px-2 py-0.5 rounded-full bg-[#16181a] border border-[#333538]">1h: {stats.requestsLastHour} req</span>
              <span
                className={`px-2 py-0.5 rounded-full border ${
                  stats.errorsLastHour
                    ? 'bg-[#3f191b]/60 border-[#602528] text-[#ffb4ab]'
                    : 'bg-[#16181a] border-[#333538]'
                }`}
              >
                {stats.errorsLastHour} errors
              </span>
            </div>
          )}

          {/* Registered services */}
          {loading ? (
            <div className="flex items-center gap-2 text-xs text-[#8e918f] p-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#a8c7fa]" /> Loading registry…
            </div>
          ) : services.length === 0 ? (
            <p className="text-[11px] text-[#8e918f] px-1">
              No backend APIs registered yet. When a Google host is connected, search Google&apos;s API Discovery directory below to register a service.
            </p>
          ) : (
            <div className="space-y-2">
              {services.map((svc) => {
                const badge = STATUS_BADGE[svc.connectionStatus] || STATUS_BADGE_FALLBACK;
                return (
                  <div key={`${svc.serviceId}@${svc.version}`} className="rounded-xl bg-[#16181a] border border-[#333538] p-3 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold text-white">{svc.serviceName}</span>
                          <span className="text-[10px] font-mono px-1.5 rounded bg-[#282a2d] text-[#a8c7fa] border border-[#444746]">
                            {svc.serviceId}@{svc.version}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-1 text-[10px] text-[#8e918f] font-mono">
                          <span>{svc.operationCount} ops</span>
                          {svc.lastVerification?.at && (
                            <span title={svc.lastVerification.error || ''}>
                              · verified {new Date(svc.lastVerification.at).toLocaleTimeString()}
                            </span>
                          )}
                        </div>
                        {svc.missingScopes.length > 0 && (
                          <div className="text-[10px] text-[#ffd27a] mt-1">
                            Missing {svc.missingScopes.length} scope(s)
                          </div>
                        )}
                      </div>
                      <span className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold border ${badge.cls}`}>{badge.label}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {svc.configurationStatus !== 'CONFIGURED' ? (
                        <button
                          onClick={() => postServiceAction('activate', svc.serviceId, svc.version)}
                          disabled={busyKey === `activate:${svc.serviceId}`}
                          className="px-2.5 py-1 rounded-lg bg-[#004a77] hover:bg-[#005b94] text-[#c2e7ff] text-[10px] font-bold transition cursor-pointer disabled:opacity-50 flex items-center gap-1"
                        >
                          {busyKey === `activate:${svc.serviceId}` ? <Loader2 className="w-3 h-3 animate-spin" /> : <ShieldCheck className="w-3 h-3" />}
                          Activate
                        </button>
                      ) : (
                        <button
                          onClick={() => handleDeactivateClick(svc)}
                          disabled={busyKey === `deactivate:${svc.serviceId}`}
                          className="px-2.5 py-1 rounded-lg bg-[#282a2d] hover:bg-[#333538] text-[#c4c7c5] text-[10px] font-bold transition cursor-pointer disabled:opacity-50 flex items-center gap-1"
                        >
                          {busyKey === `deactivate:${svc.serviceId}` ? <Loader2 className="w-3 h-3 animate-spin" /> : <XCircle className="w-3 h-3" />}
                          Deactivate
                        </button>
                      )}
                      <button
                        onClick={() => postServiceAction('verify', svc.serviceId)}
                        disabled={busyKey === `verify:${svc.serviceId}`}
                        className="px-2.5 py-1 rounded-lg bg-[#282a2d] hover:bg-[#333538] text-[#c4c7c5] text-[10px] font-bold transition cursor-pointer disabled:opacity-50 flex items-center gap-1"
                      >
                        {busyKey === `verify:${svc.serviceId}` ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
                        Test Connection
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Directory discovery */}
          <div className="rounded-xl bg-[#16181a] border border-[#333538] p-3 space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#8e918f]">
              Google API Discovery Directory
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={dirQuery}
                onChange={(e) => setDirQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') searchDirectory();
                }}
                placeholder="e.g. drive, docs, calendar, meet, sheets…"
                className="flex-1 bg-[#1e2022] border border-[#444746] rounded-xl px-3 py-1.5 text-xs text-white placeholder-[#8e918f] focus:outline-none focus:border-[#a8c7fa]"
              />
              <button
                onClick={searchDirectory}
                disabled={dirLoading}
                className="px-3 py-1.5 rounded-xl bg-[#004a77] hover:bg-[#005b94] text-[#c2e7ff] text-[10px] font-bold transition cursor-pointer disabled:opacity-50 flex items-center gap-1"
              >
                {dirLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Search className="w-3 h-3" />}
                Search
              </button>
            </div>
            {dirError && <p className="text-[10px] text-[#ffb4ab]">{dirError}</p>}
            {dirResults && (
              <div className="max-h-44 overflow-y-auto space-y-1.5">
                {dirResults.length === 0 && <p className="text-[10px] text-[#8e918f]">No APIs matched.</p>}
                {dirResults.map((api) => {
                  const already = services.some((s) => s.serviceId === api.id);
                  return (
                    <div key={api.id} className="flex items-center justify-between gap-2 rounded-lg bg-[#1e2022] border border-[#333538] px-2.5 py-1.5">
                      <div className="min-w-0">
                        <span className="text-[11px] font-semibold text-white truncate block">{api.title || api.name}</span>
                        <span className="text-[9px] font-mono text-[#8e918f]">
                          {api.id} {api.version ? `v${api.version}` : ''}
                        </span>
                      </div>
                      <button
                        onClick={() => postServiceAction('discover', api.id, api.version)}
                        disabled={busyKey === `discover:${api.id}`}
                        className={`shrink-0 px-2 py-0.5 rounded-lg text-[10px] font-bold transition cursor-pointer disabled:opacity-50 ${
                          already ? 'bg-[#282a2d] text-[#8e918f]' : 'bg-[#004a77] hover:bg-[#005b94] text-[#c2e7ff]'
                        }`}
                      >
                        {busyKey === `discover:${api.id}` ? '…' : already ? 'Re-fetch' : 'Register'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Recent executor activity */}
          {activity.length > 0 && (
            <div className="rounded-xl bg-[#16181a] border border-[#333538] p-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#8e918f] mb-2">Recent Google API Activity</p>
              <div className="space-y-1">
                {activity.slice(0, 8).map((row) => (
                  <div key={row.seq} className="flex items-center justify-between gap-2 text-[10px] font-mono">
                    <span className="text-[#c4c7c5] truncate">
                      {row.capabilityId}
                      {row.method ? ` · ${row.method}` : ''}
                    </span>
                    <span className="flex items-center gap-2 shrink-0">
                      {row.httpStatus ? <span className="text-[#8e918f]">{row.httpStatus}</span> : null}
                      {row.latencyMs != null && <span className="text-[#8e918f]">{row.latencyMs}ms</span>}
                      {row.error ? (
                        <span className="text-[#ffb4ab]">{row.error}</span>
                      ) : (
                        <CheckCircle2 className="w-3 h-3 text-[#81c995]" />
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default WorkspaceGoogleServicesPanel;
