/**
 * WorkspaceApis.tsx
 * Google APIs Management Hub, OAuth Scope Inspector & Live Interactive REST Console.
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  Layers,
  Sparkles,
  Cloud,
  MapPin,
  Video,
  ShieldCheck,
  BarChart3,
  Briefcase,
  Search,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Play,
  Copy,
  Check,
  RefreshCw,
  Sliders,
  Code2,
  Terminal,
  KeyRound,
  Send,
  Zap,
  Info,
  ShieldAlert,
  Clock,
  ArrowRight,
  Database,
  Activity,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Gauge,
  SlidersHorizontal,
  Save,
  RotateCcw,
  Bell,
  Shield,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';
import { WorkspaceFileRegistryPanel } from './WorkspaceFileRegistryPanel';
import {
  GOOGLE_APIS_CATALOG,
  GOOGLE_API_CATEGORIES,
  GoogleApiItem,
  GoogleApiEndpoint,
} from '../../data/googleApisData';
import {
  CORE_GOOGLE_SERVICES,
  CoreGoogleServiceDefinition,
  GoogleOAuthManager,
  GoogleOAuthManagerService,
  OAuthState,
  slateApiUrl,
  slateFetch,
} from '../../services/GoogleOAuthManager';
import { AccountState, GoogleAccountManager } from '../../services/GoogleAccountManager';
import { AccountGoogleSettings, GoogleSyncManager } from '../../services/GoogleSyncManager';
import { WorkspaceGoogleServicesPanel } from './WorkspaceGoogleServicesPanel';
import { CoreGoogleServiceId, GoogleAuthStatus, PersistenceStatus } from '../../types/slate';
import {
  ConnectionProgressAttemptState,
  GoogleConnectionProgress,
} from '../../services/GoogleConnectionProgress';

interface WorkspaceApisProps {
  authStatus: GoogleAuthStatus;
  isDemoMode: boolean;
  onOpenSetupGuide?: () => void;
  onRefresh?: () => void;
}

export interface HourlyApiVolumeData {
  time: string;
  hour: number;
  fullTime: string;
  calls: number;
  latency: number;
  errors: number;
  successRate: number;
}

// Generate realistic 24-hour baseline curve leading up to the current hour
const generateInitial24hVolumeData = (): HourlyApiVolumeData[] => {
  const data: HourlyApiVolumeData[] = [];
  const now = new Date();

  // Typical hourly activity weights (0:00 to 23:00)
  const activityWeights = [
    3, 2, 1, 1, 2, 4, 7, 13, 20, 26, 32, 28, 25, 30, 36, 33, 27, 19, 15, 11, 8, 6, 4, 3,
  ];

  for (let i = 23; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 60 * 60 * 1000);
    const hourOfDay = d.getHours();
    const baseWeight = activityWeights[hourOfDay] || 10;
    const calls = Math.max(1, Math.round(baseWeight * 0.8 + (hourOfDay % 4) * 1.6));
    const latency = Math.round(112 + (calls * 1.5) + ((hourOfDay * 3) % 20));
    const errors = calls > 24 ? 1 : 0;
    const successRate = Math.round(((calls - errors) / calls) * 100);

    const timeLabel = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    const fullTimeLabel =
      d.toLocaleDateString([], { month: 'short', day: 'numeric' }) +
      ', ' +
      d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

    data.push({
      time: timeLabel,
      hour: hourOfDay,
      fullTime: fullTimeLabel,
      calls,
      latency,
      errors,
      successRate,
    });
  }

  return data;
};

// Custom Tooltip for the Recharts Line Chart
const CustomVolumeTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const item: HourlyApiVolumeData = payload[0].payload;
    return (
      <div className="bg-[#1e2022] border border-[#444746] rounded-xl p-3 shadow-2xl text-xs font-sans">
        <div className="flex items-center justify-between gap-4 mb-1.5 border-b border-[#383b3e] pb-1">
          <span className="text-[#c4c7c5] font-mono text-[11px] font-semibold">{item.fullTime}</span>
          <span className="px-1.5 py-0.5 rounded-full bg-[#0f2e1b] text-[#81c995] text-[9px] font-bold border border-[#1e6138]">
            {item.successRate}% Success
          </span>
        </div>
        <div className="space-y-1">
          <p className="text-white font-bold text-sm flex items-center justify-between gap-3">
            <span className="flex items-center gap-1.5 text-[#a8c7fa]">
              <span className="w-2 h-2 rounded-full bg-[#a8c7fa] shadow-xs" />
              API Requests:
            </span>
            <span className="font-mono text-base text-white">{item.calls}</span>
          </p>
          <div className="flex items-center justify-between gap-4 text-[11px] text-[#8e918f] pt-0.5">
            <span>Avg Latency:</span>
            <span className="font-mono text-[#c2e7ff] font-semibold">{item.latency}ms</span>
          </div>
          {item.errors > 0 && (
            <div className="flex items-center justify-between gap-4 text-[11px] text-[#ffb4ab]">
              <span>Failed / Rate Limited:</span>
              <span className="font-mono font-semibold">{item.errors}</span>
            </div>
          )}
        </div>
      </div>
    );
  }
  return null;
};

export const WorkspaceApis: React.FC<WorkspaceApisProps> = ({
  authStatus,
  isDemoMode,
  onOpenSetupGuide,
  onRefresh,
}) => {
  // Navigation & Sub-views
  const [activeTab, setActiveTab] = useState<'catalog' | 'playground' | 'scopes' | 'quotas' | 'console_links' | 'files_registry'>('catalog');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'authorized' | 'needs_scope'>('all');

  // OAuth, Account & Local Persistence State
  const [oauthState, setOauthState] = useState<OAuthState>(GoogleOAuthManager.getState());
  const [accountState, setAccountState] = useState<AccountState>(GoogleAccountManager.getState());
  const [storageState, setStorageState] = useState<{ status: PersistenceStatus; message: string | null }>(() =>
    GoogleSyncManager.getStorageStatus()
  );
  const [accountSettings, setAccountSettings] = useState<AccountGoogleSettings>(() =>
    GoogleSyncManager.getAccountSettings(GoogleAccountManager.getState().activeAccountId)
  );
  const [serviceActionState, setServiceActionState] = useState<Record<string, { busy?: boolean; lastCheckedAt?: string; error?: string | null; status?: string }>>({});
  const [confirmModal, setConfirmModal] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    destructive?: boolean;
    onConfirm: () => Promise<void> | void;
  } | null>(null);
  const [isConfirmBusy, setIsConfirmBusy] = useState<boolean>(false);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  // Playground / Request Builder State
  const [requestMethod, setRequestMethod] = useState<'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'>('GET');
  const [requestUrl, setRequestUrl] = useState<string>(
    'https://www.googleapis.com/drive/v3/files?pageSize=10&fields=files(id,name,mimeType,modifiedTime)'
  );
  const [requestHeaders, setRequestHeaders] = useState<string>('');
  const [requestBody, setRequestBody] = useState<string>('');
  const [isLoadingResponse, setIsLoadingResponse] = useState<boolean>(false);
  const [responseStatus, setResponseStatus] = useState<number | null>(null);
  const [responseStatusText, setResponseStatusText] = useState<string | null>(null);
  const [responseLatency, setResponseLatency] = useState<number | null>(null);
  const [responseData, setResponseData] = useState<string | null>(null);
  const [responseHeaders, setResponseHeaders] = useState<Record<string, string>>({});
  const [selectedEndpointScope, setSelectedEndpointScope] = useState<string | null>(null);

  // Backend execution: operations run through the canonical same-origin Slate
  // backend executor — discovery-validated, credential-injected server-side.
  const [backendServices, setBackendServices] = useState<Array<{ serviceId: string; serviceName: string; version: string; connectionStatus: string; lastVerification?: { at: string; error: string | null; operational: boolean; authorized: boolean } | null }>>([]);
  const [execServiceId, setExecServiceId] = useState<string>('');
  const [backendOps, setBackendOps] = useState<Array<{ id: string; httpMethod: string; pathTemplate: string; scopes: string[]; parameters: Record<string, any> }>>([]);
  const [execOperationId, setExecOperationId] = useState<string>('');
  const [execParams, setExecParams] = useState<string>('{}');
  const [pendingApprovalId, setPendingApprovalId] = useState<string | null>(null);
  const [responsePagination, setResponsePagination] = useState<{ pageTokenParam: string; nextPageToken: string | null; hasMore: boolean } | null>(null);

  // Real-time ticking timer (updates every 1 second)
  const [currentTime, setCurrentTime] = useState<number>(Date.now());
  const [isRefreshingToken, setIsRefreshingToken] = useState<boolean>(false);
  const [showSessionDetails, setShowSessionDetails] = useState<boolean>(true);

  // Scope requester modal / action state
  const [requestingScope, setRequestingScope] = useState<boolean>(false);
  const [scopeRequestFeedback, setScopeRequestFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [connectionProgress, setConnectionProgress] = useState<ConnectionProgressAttemptState>(() =>
    GoogleConnectionProgress.getState()
  );

  const effectiveAccountId = accountState.activeAccountId || oauthState.activeAccountId || null;

  useEffect(() => {
    const unsubOAuth = GoogleOAuthManager.subscribe((state) => {
      setOauthState(state);
    });
    const unsubAccount = GoogleAccountManager.subscribe((state) => {
      setAccountState(state);
      const nextSettings = GoogleSyncManager.getAccountSettings(state.activeAccountId);
      setAccountSettings(nextSettings);
    });
    const unsubStorage = GoogleSyncManager.subscribeStorageStatus((status) => {
      setStorageState(status);
    });
    const unsubProgress = GoogleConnectionProgress.subscribe((progress) => {
      setConnectionProgress(progress);
      if (progress.status === 'succeeded' && progress.attemptId) {
        slateFetch(slateApiUrl('/api/google/services'), undefined, {
          accountId: progress.accountId || GoogleAccountManager.getState().activeAccountId,
        })
          .then((r) => r.json())
          .then((json) => {
            if (json.ok) {
              setBackendServices((json.services || []).filter((s: any) => s.configurationStatus === 'CONFIGURED'));
            }
          })
          .catch(() => {});
      }
    });
    return () => {
      unsubOAuth();
      unsubAccount();
      unsubStorage();
      unsubProgress();
    };
  }, []);

  // Load CONFIGURED backend services for the executor dropdown.
  useEffect(() => {
    slateFetch(slateApiUrl('/api/google/services'), undefined, { accountId: effectiveAccountId })
      .then((r) => r.json())
      .then((json) => {
        if (json.ok) setBackendServices((json.services || []).filter((s: any) => s.configurationStatus === 'CONFIGURED'));
      })
      .catch(() => {});
  }, [effectiveAccountId]);

  // Load operations for the selected backend service.
  useEffect(() => {
    if (!execServiceId) { setBackendOps([]); setExecOperationId(''); return; }
    const svc = backendServices.find((s) => s.serviceId === execServiceId);
    const ver = svc?.version ? `&version=${encodeURIComponent(svc.version)}` : '';
    slateFetch(
      slateApiUrl(`/api/google/services/operations?serviceId=${encodeURIComponent(execServiceId)}${ver}`),
      undefined,
      { accountId: effectiveAccountId }
    )
      .then((r) => r.json())
      .then((json) => { if (json.ok) setBackendOps(json.operations || []); })
      .catch(() => setBackendOps([]));
  }, [execServiceId, effectiveAccountId, backendServices]);

  // Selecting a backend operation presets method, path and a required-params skeleton.
  const handleSelectBackendOperation = (operationId: string) => {
    setExecOperationId(operationId);
    setPendingApprovalId(null);
    const op = backendOps.find((o) => o.id === operationId);
    if (!op) return;
    setRequestMethod(op.httpMethod as any);
    setRequestUrl(`discovery://${execServiceId}/${op.pathTemplate}`);
    setSelectedEndpointScope(op.scopes?.[0] || null);
    const skeleton: Record<string, any> = {};
    for (const [name, rawSpec] of Object.entries(op.parameters || {})) {
      const spec = rawSpec as { required?: boolean; enum?: any[] };
      if (spec.required) skeleton[name] = spec.enum ? spec.enum[0] : '';
    }
    setExecParams(JSON.stringify(skeleton, null, 2));
    GoogleSyncManager.updateAccountPreferences(
      {
        lastApiOperation: {
          serviceId: execServiceId,
          operationId,
          at: new Date().toISOString(),
        },
      },
      effectiveAccountId
    );
    setAccountSettings(GoogleSyncManager.getAccountSettings(effectiveAccountId));
  };


  // 1-second countdown ticker
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Calculate live remaining seconds
  const tokenExpiresInSeconds = useMemo(() => {
    if (!oauthState.expiresAt) return null;
    const diff = Math.floor((oauthState.expiresAt - currentTime) / 1000);
    return diff > 0 ? diff : 0;
  }, [oauthState.expiresAt, currentTime]);

  // Session duration status
  const tokenStatusCategory = useMemo(() => {
    if (!oauthState.accessToken || !oauthState.expiresAt) return 'none';
    if (tokenExpiresInSeconds === null || tokenExpiresInSeconds <= 0) return 'expired';
    if (tokenExpiresInSeconds <= 120) return 'critical'; // < 2 mins
    if (tokenExpiresInSeconds <= 600) return 'warning'; // < 10 mins
    return 'healthy';
  }, [oauthState.accessToken, oauthState.expiresAt, tokenExpiresInSeconds]);

  // Formatted countdown clock display
  const formattedCountdown = useMemo(() => {
    if (tokenExpiresInSeconds === null) return null;
    if (tokenExpiresInSeconds <= 0) return '00m 00s (Expired)';
    const mins = Math.floor(tokenExpiresInSeconds / 60);
    const secs = tokenExpiresInSeconds % 60;
    return `${mins}m ${secs < 10 ? '0' : ''}${secs}s`;
  }, [tokenExpiresInSeconds]);

  // Session progress percentage (standard Google token is 3600 seconds)
  const sessionProgressPct = useMemo(() => {
    if (tokenExpiresInSeconds === null) return 0;
    return Math.min(100, Math.max(0, (tokenExpiresInSeconds / 3600) * 100));
  }, [tokenExpiresInSeconds]);

  // 24-Hour API Call Volume Telemetry State
  const [apiVolumeData, setApiVolumeData] = useState<HourlyApiVolumeData[]>(() =>
    generateInitial24hVolumeData()
  );
  const [isVolumeChartExpanded, setIsVolumeChartExpanded] = useState<boolean>(true);
  const [isPingingApi, setIsPingingApi] = useState<boolean>(false);

  // Google API Daily Quota & Threshold Configuration State (reusing GoogleSyncManager per account)
  const [dailyThreshold, setDailyThreshold] = useState<number>(() =>
    GoogleSyncManager.getAccountSettings(effectiveAccountId).preferences.dailyApiThreshold || 250
  );
  const [thresholdInputVal, setThresholdInputVal] = useState<string>(() => String(dailyThreshold));
  const [warningSensitivity, setWarningSensitivity] = useState<'standard' | 'proactive' | 'strict'>('proactive');
  const [isBannerDismissed, setIsBannerDismissed] = useState<boolean>(false);
  const [thresholdSaveFeedback, setThresholdSaveFeedback] = useState<string | null>(null);

  useEffect(() => {
    const savedThreshold = GoogleSyncManager.getAccountSettings(effectiveAccountId).preferences.dailyApiThreshold || 250;
    setDailyThreshold(savedThreshold);
    setThresholdInputVal(String(savedThreshold));
  }, [effectiveAccountId]);

  // Google API Daily Quota Reset Countdown (Midnight Pacific Time / 00:00 PT)
  const calculateSecondsUntilQuotaReset = (): { seconds: number; formattedResetTarget: string } => {
    const now = new Date();
    try {
      const ptString = now.toLocaleString('en-US', { timeZone: 'America/Los_Angeles' });
      const ptNow = new Date(ptString);
      const ptMidnight = new Date(ptNow);
      ptMidnight.setDate(ptMidnight.getDate() + 1);
      ptMidnight.setHours(0, 0, 0, 0);
      const diffMs = ptMidnight.getTime() - ptNow.getTime();
      const seconds = Math.max(0, Math.floor(diffMs / 1000));
      return {
        seconds,
        formattedResetTarget: '00:00 PT (Midnight)',
      };
    } catch {
      const localMidnight = new Date(now);
      localMidnight.setDate(localMidnight.getDate() + 1);
      localMidnight.setHours(0, 0, 0, 0);
      const seconds = Math.max(0, Math.floor((localMidnight.getTime() - now.getTime()) / 1000));
      return {
        seconds,
        formattedResetTarget: '00:00 Local',
      };
    }
  };

  const [resetCountdown, setResetCountdown] = useState<{ seconds: number; formattedResetTarget: string }>(() =>
    calculateSecondsUntilQuotaReset()
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setResetCountdown(calculateSecondsUntilQuotaReset());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedResetCountdown = useMemo(() => {
    const hours = Math.floor(resetCountdown.seconds / 3600);
    const mins = Math.floor((resetCountdown.seconds % 3600) / 60);
    const secs = resetCountdown.seconds % 60;
    return `${hours.toString().padStart(2, '0')}h ${mins.toString().padStart(2, '0')}m ${secs.toString().padStart(2, '0')}s`;
  }, [resetCountdown.seconds]);

  // Computed 24-hour Telemetry Summary KPIs
  const total24hCalls = useMemo(
    () => apiVolumeData.reduce((acc, curr) => acc + curr.calls, 0),
    [apiVolumeData]
  );

  const peakVolume = useMemo(
    () => Math.max(...apiVolumeData.map((d) => d.calls), 1),
    [apiVolumeData]
  );

  const avgLatency = useMemo(() => {
    if (apiVolumeData.length === 0) return 120;
    const totalCalls = apiVolumeData.reduce((acc, curr) => acc + curr.calls, 0);
    if (totalCalls === 0) return 120;
    const weightedSum = apiVolumeData.reduce((acc, curr) => acc + curr.latency * curr.calls, 0);
    return Math.round(weightedSum / totalCalls);
  }, [apiVolumeData]);

  const overallSuccessRate = useMemo(() => {
    const totalCalls = apiVolumeData.reduce((acc, curr) => acc + curr.calls, 0);
    const totalErrors = apiVolumeData.reduce((acc, curr) => acc + curr.errors, 0);
    if (totalCalls === 0) return 100;
    return Math.round(((totalCalls - totalErrors) / totalCalls) * 100);
  }, [apiVolumeData]);

  // Quota & Threshold Computations
  const usageRatio = useMemo(() => {
    if (dailyThreshold <= 0) return 0;
    return total24hCalls / dailyThreshold;
  }, [total24hCalls, dailyThreshold]);

  const usagePct = useMemo(() => Math.round(usageRatio * 100), [usageRatio]);

  const isThresholdExceeded = useMemo(() => total24hCalls >= dailyThreshold, [total24hCalls, dailyThreshold]);

  const isThresholdApproaching = useMemo(() => {
    if (isThresholdExceeded) return false;
    const triggerRatio = warningSensitivity === 'strict' ? 0.75 : warningSensitivity === 'proactive' ? 0.85 : 0.95;
    return usageRatio >= triggerRatio;
  }, [isThresholdExceeded, usageRatio, warningSensitivity]);

  const thresholdStatus = useMemo<'exceeded' | 'warning' | 'healthy'>(() => {
    if (isThresholdExceeded) return 'exceeded';
    if (isThresholdApproaching) return 'warning';
    return 'healthy';
  }, [isThresholdExceeded, isThresholdApproaching]);

  // Save Threshold Handler (per-account via GoogleSyncManager)
  const handleSaveThreshold = (newThreshold: number) => {
    const valid = Math.max(10, Math.min(100000, newThreshold));
    setDailyThreshold(valid);
    setThresholdInputVal(String(valid));
    setIsBannerDismissed(false);
    GoogleSyncManager.updateAccountPreferences({ dailyApiThreshold: valid }, effectiveAccountId);
    setAccountSettings(GoogleSyncManager.getAccountSettings(effectiveAccountId));
    setThresholdSaveFeedback(`Daily threshold set to ${valid.toLocaleString()} calls/day for current account`);
    setTimeout(() => setThresholdSaveFeedback(null), 4000);
  };

  // Simulate traffic burst / inject test calls
  const handleSimulateBurst = (addedCalls: number) => {
    setIsBannerDismissed(false);
    setApiVolumeData((prev) => {
      const updated = [...prev];
      if (updated.length > 0) {
        const lastIdx = updated.length - 1;
        const current = updated[lastIdx];
        const newCalls = current.calls + addedCalls;
        const newErrors = current.errors + (addedCalls > 50 ? 2 : 0);
        const newSuccessRate = Math.round(((newCalls - newErrors) / newCalls) * 100);

        updated[lastIdx] = {
          ...current,
          calls: newCalls,
          errors: newErrors,
          latency: Math.round(current.latency + (addedCalls > 100 ? 35 : 10)),
          successRate: newSuccessRate,
        };
      }
      return updated;
    });
  };

  // Reset 24-hour Telemetry
  const handleResetTelemetry = () => {
    setIsBannerDismissed(false);
    const now = new Date();
    const cleanData: HourlyApiVolumeData[] = [];
    for (let i = 23; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 60 * 60 * 1000);
      cleanData.push({
        time: d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
        hour: d.getHours(),
        fullTime: d.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ', ' + d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
        calls: 0,
        latency: 110,
        errors: 0,
        successRate: 100,
      });
    }
    setApiVolumeData(cleanData);
    setThresholdSaveFeedback('24-Hour Telemetry Volume Reset to 0 requests.');
    setTimeout(() => setThresholdSaveFeedback(null), 4000);
  };

  // Record an API call event in the current hour's telemetry bucket
  const recordApiCall = (latency: number, success: boolean) => {
    setApiVolumeData((prev) => {
      const updated = [...prev];
      if (updated.length > 0) {
        const lastIdx = updated.length - 1;
        const current = updated[lastIdx];
        const newCalls = current.calls + 1;
        const newErrors = current.errors + (success ? 0 : 1);
        const newLatency = Math.round((current.latency * current.calls + latency) / newCalls);
        const newSuccessRate = Math.round(((newCalls - newErrors) / newCalls) * 100);

        updated[lastIdx] = {
          ...current,
          calls: newCalls,
          errors: newErrors,
          latency: newLatency,
          successRate: newSuccessRate,
        };
      }
      return updated;
    });
  };

  // Quick live ping / test endpoint through safe same-origin wrapper
  const handleQuickPing = async () => {
    setIsPingingApi(true);
    const t0 = performance.now();
    try {
      const res = await slateFetch(slateApiUrl('/api/google/status'), undefined, {
        accountId: effectiveAccountId,
      });
      const t1 = performance.now();
      recordApiCall(Math.round(t1 - t0), res.ok);
    } catch {
      const t1 = performance.now();
      recordApiCall(Math.round(t1 - t0), false);
    } finally {
      setIsPingingApi(false);
    }
  };

  // Proactive token refresh handler
  const handleRefreshToken = async () => {
    setIsRefreshingToken(true);
    setScopeRequestFeedback(null);
    try {
      const success = await GoogleAccountManager.refreshGoogleToken();
      if (success) {
        recordApiCall(185, true);
        setScopeRequestFeedback({
          type: 'success',
          message: 'Access Token proactively refreshed! Session duration extended for another 60 minutes.',
        });
        onRefresh?.();
      } else {
        recordApiCall(240, false);
        setScopeRequestFeedback({
          type: 'error',
          message: 'Could not refresh token automatically. Please click Re-Authenticate.',
        });
      }
    } catch (err: any) {
      recordApiCall(300, false);
      setScopeRequestFeedback({
        type: 'error',
        message: err?.message || 'Failed to refresh token. Please check popup permissions.',
      });
    } finally {
      setIsRefreshingToken(false);
      setTimeout(() => setScopeRequestFeedback(null), 6000);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(id);
    setTimeout(() => {
      setCopiedText(null);
    }, 2000);
  };

  // Filter Catalog
  const filteredApis = useMemo(() => {
    return GOOGLE_APIS_CATALOG.filter((api) => {
      // Category filter
      if (selectedCategory !== 'all' && api.category !== selectedCategory) {
        return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = api.name.toLowerCase().includes(q);
        const matchesDesc = api.description.toLowerCase().includes(q);
        const matchesId = api.id.toLowerCase().includes(q);
        const matchesEndpoint = api.endpoints.some(
          (e) => e.name.toLowerCase().includes(q) || e.url.toLowerCase().includes(q)
        );
        const matchesScope = api.scopes.some((s) => s.toLowerCase().includes(q));
        if (!matchesName && !matchesDesc && !matchesId && !matchesEndpoint && !matchesScope) {
          return false;
        }
      }

      // Status filter
      if (statusFilter === 'authorized') {
        const isAuthorized =
          api.scopes.length === 0 ||
          api.scopes.some((s) => oauthState.grantedScopes.includes(s));
        if (!isAuthorized) return false;
      } else if (statusFilter === 'needs_scope') {
        const hasScope =
          api.scopes.length > 0 &&
          api.scopes.some((s) => oauthState.grantedScopes.includes(s));
        if (hasScope) return false;
      }

      return true;
    });
  }, [selectedCategory, searchQuery, statusFilter, oauthState.grantedScopes]);

  // Load endpoint into playground without exposing bearer tokens in URLs
  const handleLoadEndpoint = (endpoint: GoogleApiEndpoint, api: GoogleApiItem) => {
    setRequestMethod(endpoint.method);
    setRequestUrl(endpoint.url);
    setRequestBody(endpoint.sampleBody || '');
    setSelectedEndpointScope(endpoint.scopeNeeded || api.primaryScope || null);
    setActiveTab('playground');
  };

  // Core per-service helpers
  const getServiceAllScopes = (svc: CoreGoogleServiceDefinition): string[] =>
    Array.from(new Set([...svc.readScopes, ...svc.writeScopes]));

  const handleToggleCoreService = (svc: CoreGoogleServiceDefinition) => {
    const currentlyEnabled = accountSettings.enabledServices[svc.id] !== false;
    GoogleSyncManager.setServiceEnabled(svc.id, !currentlyEnabled, effectiveAccountId);
    setAccountSettings(GoogleSyncManager.getAccountSettings(effectiveAccountId));
  };

  const handleTestCoreService = async (svc: CoreGoogleServiceDefinition) => {
    setServiceActionState((prev) => ({
      ...prev,
      [svc.id]: { ...prev[svc.id], busy: true, error: null },
    }));
    try {
      const res = await slateFetch(
        slateApiUrl('/api/google/services/verify'),
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ serviceId: svc.backendServiceId, accountId: effectiveAccountId }),
        },
        { accountId: effectiveAccountId }
      );
      const json = await res.json().catch(() => ({}));
      const nowIso = new Date().toLocaleTimeString();
      if (!res.ok || !json.ok) {
        const msg =
          json?.error ||
          (res.status === 503
            ? 'Offline / local-only host: Google backend route unavailable (503).'
            : res.status === 401
            ? 'Authorization expired or missing (401).'
            : res.status === 403
            ? 'Permission denied (403). Grant required scopes.'
            : `Check failed (HTTP ${res.status}).`);
        setServiceActionState((prev) => ({
          ...prev,
          [svc.id]: { busy: false, lastCheckedAt: nowIso, error: msg, status: res.status === 401 ? 'expired' : res.status === 403 ? 'denied' : 'offline' },
        }));
      } else {
        setServiceActionState((prev) => ({
          ...prev,
          [svc.id]: {
            busy: false,
            lastCheckedAt: nowIso,
            error: json.lastVerification?.error || null,
            status: json.lastVerification?.operational ? 'operational' : 'checked',
          },
        }));
      }
      await GoogleOAuthManager.syncWithBackend(effectiveAccountId);
    } catch (err: any) {
      setServiceActionState((prev) => ({
        ...prev,
        [svc.id]: {
          busy: false,
          lastCheckedAt: new Date().toLocaleTimeString(),
          error: err?.message || 'Could not reach Slate Google verification route.',
          status: 'offline',
        },
      }));
    }
  };

  const handleGrantCoreServiceScopes = async (svc: CoreGoogleServiceDefinition) => {
    const allScopes = getServiceAllScopes(svc);
    GoogleSyncManager.recordConsentMetadata(svc.id, allScopes, effectiveAccountId);
    setAccountSettings(GoogleSyncManager.getAccountSettings(effectiveAccountId));
    setRequestingScope(true);
    setScopeRequestFeedback(null);
    try {
      const ok = await GoogleAccountManager.requestServiceScopes(allScopes, effectiveAccountId);
      if (ok) {
        setScopeRequestFeedback({
          type: 'success',
          message: `Authorization updated for ${svc.name}.`,
        });
      } else {
        setScopeRequestFeedback({
          type: 'error',
          message: GoogleAccountManager.getState().errorMessage || `Could not authorize ${svc.name}.`,
        });
      }
    } catch (err: any) {
      setScopeRequestFeedback({
        type: 'error',
        message: err?.message || `Could not authorize ${svc.name}.`,
      });
    } finally {
      setRequestingScope(false);
    }
  };

  const handleConfirmRevokeAccount = (targetId?: string, label?: string) => {
    setConfirmModal({
      title: targetId ? `Revoke access for ${label || targetId}?` : 'Revoke Google account access?',
      description:
        'This disconnects the selected Google account from Slate, clears its locally saved Google service preferences, and requires re-authorization before future Google API calls.',
      confirmLabel: 'Confirm Revoke',
      destructive: true,
      onConfirm: async () => {
        if (targetId) {
          await GoogleAccountManager.removeAccount(targetId);
        } else {
          await GoogleAccountManager.disconnect(true);
        }
        setAccountSettings(GoogleSyncManager.getAccountSettings(GoogleAccountManager.getState().activeAccountId));
        setScopeRequestFeedback({ type: 'success', message: 'Google account access revoked and local settings cleared.' });
      },
    });
  };

  const handleSwitchAccount = async (accountId: string) => {
    const ok = await GoogleAccountManager.switchAccount(accountId);
    setAccountSettings(GoogleSyncManager.getAccountSettings(accountId));
    setScopeRequestFeedback({
      type: ok ? 'success' : 'error',
      message: ok
        ? 'Switched account and revalidated live session.'
        : 'Switched local settings bucket, but live Google session could not be verified on this host.',
    });
  };

  // Run the actual HTTP request inside Playground (called directly for reads, or after explicit confirmation for writes)
  const executeDirectRequest = async () => {
    if (!requestUrl.trim()) return;

    setIsLoadingResponse(true);
    setResponseStatus(null);
    setResponseStatusText(null);
    setResponseData(null);
    setResponseHeaders({});

    const startTime = performance.now();

    try {
      const headers: Record<string, string> = {};

      if (requestHeaders.trim()) {
        try {
          const lines = requestHeaders.split('\n');
          for (const line of lines) {
            const idx = line.indexOf(':');
            if (idx > 0) {
              const k = line.substring(0, idx).trim();
              const v = line.substring(idx + 1).trim();
              if (k && v && k.toLowerCase() !== 'authorization') headers[k] = v;
            }
          }
        } catch {
          // ignore
        }
      }

      if (['POST', 'PUT', 'PATCH'].includes(requestMethod) && !headers['Content-Type']) {
        headers['Content-Type'] = 'application/json';
      }

      const options: RequestInit = {
        method: requestMethod,
        headers,
      };

      if (['POST', 'PUT', 'PATCH'].includes(requestMethod) && requestBody.trim()) {
        options.body = requestBody;
      }

      const res = await slateFetch(requestUrl, options, { accountId: effectiveAccountId });
      const endTime = performance.now();
      const latencyMs = Math.round(endTime - startTime);
      setResponseLatency(latencyMs);
      setResponseStatus(res.status);
      setResponseStatusText(res.statusText || (res.ok ? 'OK' : 'Error'));
      recordApiCall(latencyMs, res.ok);

      const resHeadersObj: Record<string, string> = {};
      res.headers.forEach((val, key) => {
        resHeadersObj[key] = val;
      });
      setResponseHeaders(resHeadersObj);

      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const json = await res.json();
        setResponseData(JSON.stringify(json, null, 2));
      } else {
        const text = await res.text();
        setResponseData(text);
      }
    } catch (err: any) {
      const endTime = performance.now();
      const latencyMs = Math.round(endTime - startTime);
      setResponseLatency(latencyMs);
      setResponseStatus(0);
      setResponseStatusText('Network / Offline Error');
      recordApiCall(latencyMs, false);
      setResponseData(
        JSON.stringify(
          {
            error: 'Request failed',
            message: err?.message || 'Could not reach the Google proxy route.',
          },
          null,
          2
        )
      );
    } finally {
      setIsLoadingResponse(false);
    }
  };

  // Execute HTTP Request in Playground — mutating calls require explicit user approval
  const handleExecuteRequest = async () => {
    const isMutating = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(requestMethod);
    if (isMutating) {
      setConfirmModal({
        title: `Confirm ${requestMethod} Google API write request`,
        description: `This action sends a mutating ${requestMethod} request to ${requestUrl}${effectiveAccountId ? ` (account: ${effectiveAccountId})` : ''}. Proceed only if you intend to modify remote data.`,
        confirmLabel: `Approve ${requestMethod}`,
        destructive: requestMethod === 'DELETE',
        onConfirm: async () => {
          if (execServiceId && execOperationId) {
            await handleExecuteBackendCall(true);
          } else {
            await executeDirectRequest();
          }
        },
      });
      return;
    }

    if (execServiceId && execOperationId) {
      return handleExecuteBackendCall(false);
    }
    return executeDirectRequest();
  };

  // Execute a discovery-validated operation through the canonical same-origin Slate backend executor.
  const handleExecuteBackendCall = async (approvedByUser: boolean = false) => {
    setIsLoadingResponse(true);
    setResponseStatus(null);
    setResponseStatusText(null);
    setResponseData(null);
    setResponseHeaders({});
    setResponsePagination(null);

    const startTime = performance.now();
    let parsedParams: Record<string, any> = {};
    try {
      parsedParams = execParams.trim() ? JSON.parse(execParams) : {};
    } catch {
      setIsLoadingResponse(false);
      setResponseStatus(0);
      setResponseStatusText('Invalid Params JSON');
      setResponseData(JSON.stringify({ error: 'Request params is not valid JSON.' }, null, 2));
      return;
    }

    const svc = backendServices.find((s) => s.serviceId === execServiceId);
    try {
      if (approvedByUser && pendingApprovalId) {
        const decideRes = await slateFetch(
          slateApiUrl(`/api/openclaw/approvals/${encodeURIComponent(pendingApprovalId)}/decide`),
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ decision: 'APPROVE_ONCE', accountId: effectiveAccountId }),
          },
          { accountId: effectiveAccountId }
        );
        if (!decideRes.ok) {
          throw new Error(`Approval decision rejected (HTTP ${decideRes.status}).`);
        }
      }

      const res = await slateFetch(
        slateApiUrl('/api/google/api-call'),
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            serviceId: execServiceId,
            version: svc?.version,
            operationId: execOperationId,
            params: parsedParams,
            accountId: effectiveAccountId,
            ...(pendingApprovalId ? { approvalId: pendingApprovalId } : {}),
            ...(requestBody.trim() && ['POST', 'PUT', 'PATCH'].includes(requestMethod) ? { body: JSON.parse(requestBody) } : {}),
          }),
        },
        { accountId: effectiveAccountId }
      );
      const route = await res.json().catch(() => ({}));
      const latencyMs = Math.round(performance.now() - startTime);
      setResponseLatency(latencyMs);
      recordApiCall(latencyMs, res.ok);

      if (res.status === 202 || route.status === 'WAITING_APPROVAL') {
        const approvalId = route.approvalId || route.result?.approval?.approvalId || null;
        setPendingApprovalId(approvalId);
        setResponseStatus(202);
        setResponseStatusText('Waiting Approval');
        setResponseData(
          JSON.stringify(
            {
              note: 'This remote write requires explicit user approval before it executes.',
              approvalId,
              approval: route.result?.approval || route.approval || null,
            },
            null,
            2
          )
        );
      } else if (!res.ok) {
        setResponseStatus(res.status);
        setResponseStatusText(route.code || 'Rejected');
        setResponseData(JSON.stringify({ error: route.error || 'Execution rejected', code: route.code || null }, null, 2));
      } else {
        const execResult = route.result || route;
        setResponseStatus(execResult.httpStatus ?? res.status);
        setResponseStatusText(route.status || execResult.status || 'Completed');
        setResponsePagination(execResult.pagination || null);
        setPendingApprovalId(null);
        setResponseData(JSON.stringify(execResult.data ?? execResult, null, 2));
      }
    } catch (err: any) {
      const latencyMs = Math.round(performance.now() - startTime);
      setResponseLatency(latencyMs);
      setResponseStatus(0);
      setResponseStatusText('Slate Backend Unreachable');
      recordApiCall(latencyMs, false);
      setResponseData(
        JSON.stringify(
          { error: 'Request failed', message: err?.message || 'Could not reach the same-origin Slate Google proxy.' },
          null,
          2
        )
      );
    } finally {
      setIsLoadingResponse(false);
    }
  };

  // Request scope on-demand
  const handleRequestScope = async (scope: string) => {
    setRequestingScope(true);
    setScopeRequestFeedback(null);
    try {
      await GoogleAccountManager.connectGoogleAccount([
        ...oauthState.grantedScopes,
        scope,
      ]);
      setScopeRequestFeedback({
        type: 'success',
        message: `Scope authorized: ${scope}`,
      });
    } catch (err: any) {
      setScopeRequestFeedback({
        type: 'error',
        message: err?.message || 'Scope authorization was cancelled or failed.',
      });
    } finally {
      setRequestingScope(false);
      setTimeout(() => setScopeRequestFeedback(null), 5000);
    }
  };

  return (
    <div className="h-full flex flex-col bg-[#111214] text-[#e2e2e6] overflow-hidden">
      {/* ─────────────────────────────────────────────────────────────
          1. TOP APIS HEADER & QUICK TELEMETRY
         ───────────────────────────────────────────────────────────── */}
      <header className="px-5 py-3.5 border-b border-[#444746] bg-[#1a1c1e] shrink-0 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#004a77] flex items-center justify-center text-[#c2e7ff] shadow-sm">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-white tracking-tight">
                Google APIs & Services Hub
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#282a2d] text-[#c4c7c5] border border-[#444746]">
                {GOOGLE_APIS_CATALOG.length} APIs Cataloged
              </span>
            </div>
            <p className="text-xs text-[#c4c7c5] mt-0.5">
              Inspect endpoints, test live Google REST requests, and audit OAuth scopes.
            </p>
          </div>
        </div>

        {/* Telemetry Chips */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Auth State Pill */}
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#282a2d] border border-[#444746] text-xs">
            <div
              className={`w-2 h-2 rounded-full ${
                oauthState.hasValidToken
                  ? 'bg-[#81c995]'
                  : authStatus === 'CONNECTED'
                  ? 'bg-[#fdd663]'
                  : 'bg-[#8e918f]'
              }`}
            />
            <span className="text-[11px] font-medium text-[#c4c7c5]">
              {oauthState.hasValidToken
                ? 'Bearer Token Active'
                : isDemoMode
                ? 'Demo Sandbox'
                : 'No Active Token'}
            </span>
          </div>

          {/* Header Token Expiry Countdown & Quick Refresh */}
          {oauthState.expiresAt && (
            <div
              className={`flex items-center gap-2 px-3 py-1 rounded-full border text-xs transition ${
                tokenStatusCategory === 'healthy'
                  ? 'bg-[#12281d] border-[#1e6138] text-[#81c995]'
                  : tokenStatusCategory === 'warning'
                  ? 'bg-[#2e260c] border-[#5e4b17] text-[#fdd663]'
                  : 'bg-[#3f191b] border-[#602528] text-[#ffb4ab]'
              }`}
            >
              <Clock
                className={`w-3.5 h-3.5 ${
                  tokenStatusCategory !== 'healthy' ? 'animate-pulse' : ''
                }`}
              />
              <span className="font-mono text-[11px]">
                Expires: <strong className="font-bold">{formattedCountdown}</strong>
              </span>
              <button
                onClick={handleRefreshToken}
                disabled={isRefreshingToken}
                title="Proactively renew Google OAuth session (+60 min duration)"
                className="ml-1 px-2 py-0.5 rounded-full bg-[#004a77] hover:bg-[#005b94] text-[#c2e7ff] text-[10px] font-bold flex items-center gap-1 transition cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-2.5 h-2.5 ${isRefreshingToken ? 'animate-spin' : ''}`} />
                <span>{isRefreshingToken ? 'Refreshing...' : 'Refresh'}</span>
              </button>
            </div>
          )}

          {/* Scopes Count */}
          <button
            onClick={() => setActiveTab('scopes')}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#282a2d] hover:bg-[#333538] border border-[#444746] text-[11px] text-[#e2e2e6] transition cursor-pointer"
          >
            <KeyRound className="w-3 h-3 text-[#a8c7fa]" />
            <span>{oauthState.grantedScopes.length} Scopes Active</span>
          </button>

          {/* Setup Guide Launcher */}
          {onOpenSetupGuide && (
            <button
              onClick={onOpenSetupGuide}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#004a77] hover:bg-[#005b94] text-[#c2e7ff] text-xs font-semibold transition cursor-pointer"
            >
              <Sliders className="w-3 h-3" />
              <span>GCP Config</span>
            </button>
          )}
        </div>
      </header>

      {/* ─────────────────────────────────────────────────────────────
          ACCESS TOKEN EXPIRY & PROACTIVE REFRESH BANNER
         ───────────────────────────────────────────────────────────── */}
      <div className="px-5 py-3 border-b border-[#444746] bg-[#16181b] shrink-0">
        <div className="p-4 rounded-2xl bg-[#1e2022] border border-[#383b3e] shadow-xs flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          {/* Left: Clock, Status and Countdown */}
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border ${
                tokenStatusCategory === 'healthy'
                  ? 'bg-[#0f2e1b] border-[#1e6138] text-[#81c995]'
                  : tokenStatusCategory === 'warning'
                  ? 'bg-[#2e260c] border-[#5e4b17] text-[#fdd663]'
                  : tokenStatusCategory === 'critical' || tokenStatusCategory === 'expired'
                  ? 'bg-[#3f191b] border-[#602528] text-[#ffb4ab]'
                  : 'bg-[#282a2d] border-[#444746] text-[#8e918f]'
              }`}
            >
              <Clock
                className={`w-5 h-5 ${
                  tokenStatusCategory === 'warning' || tokenStatusCategory === 'critical'
                    ? 'animate-pulse'
                    : ''
                }`}
              />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#c4c7c5]">
                  Access Token Expiry
                </h2>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border flex items-center gap-1.5 ${
                    tokenStatusCategory === 'healthy'
                      ? 'bg-[#0f2e1b] text-[#81c995] border-[#1e6138]'
                      : tokenStatusCategory === 'warning'
                      ? 'bg-[#2e260c] text-[#fdd663] border-[#5e4b17]'
                      : tokenStatusCategory === 'critical' || tokenStatusCategory === 'expired'
                      ? 'bg-[#3f191b] text-[#ffb4ab] border-[#602528]'
                      : 'bg-[#282a2d] text-[#8e918f] border-[#444746]'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      tokenStatusCategory === 'healthy'
                        ? 'bg-[#81c995] animate-pulse'
                        : tokenStatusCategory === 'warning'
                        ? 'bg-[#fdd663] animate-ping'
                        : tokenStatusCategory === 'critical' || tokenStatusCategory === 'expired'
                        ? 'bg-[#ffb4ab] animate-ping'
                        : 'bg-[#8e918f]'
                    }`}
                  />
                  {tokenStatusCategory === 'healthy'
                    ? 'Session Active (> 10m)'
                    : tokenStatusCategory === 'warning'
                    ? 'Expiring Soon (< 10m)'
                    : tokenStatusCategory === 'critical'
                    ? 'Expiring Immediately (< 2m)'
                    : tokenStatusCategory === 'expired'
                    ? 'Token Expired'
                    : 'No Active Token'}
                </span>
              </div>

              <div className="flex items-baseline gap-2 mt-1">
                <span className="font-mono text-xl font-extrabold text-white tracking-tight">
                  {formattedCountdown || (isDemoMode ? 'Demo Sandbox Mode' : 'Not Authenticated')}
                </span>
                {oauthState.expiresAt && (
                  <span className="text-xs text-[#8e918f] hidden sm:inline font-mono">
                    (Expires at{' '}
                    {new Date(oauthState.expiresAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                    )
                  </span>
                )}
              </div>

              {/* Dynamic Progress Bar */}
              {oauthState.expiresAt && (
                <div className="w-full max-w-xs sm:max-w-sm mt-2">
                  <div className="w-full h-1.5 bg-[#282a2d] rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-1000 ${
                        tokenStatusCategory === 'healthy'
                          ? 'bg-[#81c995]'
                          : tokenStatusCategory === 'warning'
                          ? 'bg-[#fdd663]'
                          : 'bg-[#ffb4ab]'
                      }`}
                      style={{ width: `${sessionProgressPct}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: Proactive Refresh & Action Buttons */}
          <div className="flex items-center gap-2 flex-wrap w-full lg:w-auto justify-start lg:justify-end">
            {oauthState.accessToken && (
              <button
                onClick={() => handleCopy(oauthState.accessToken || '', 'top-token')}
                className="px-3 py-2 rounded-xl bg-[#282a2d] hover:bg-[#333538] border border-[#444746] text-xs text-[#c4c7c5] hover:text-white transition flex items-center gap-1.5 cursor-pointer"
                title="Copy full active Bearer Token"
              >
                {copiedText === 'top-token' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#81c995]" />
                    <span>Copied Token</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Token</span>
                  </>
                )}
              </button>
            )}

            <button
              onClick={handleRefreshToken}
              disabled={isRefreshingToken}
              className="px-4 py-2 rounded-xl bg-[#004a77] hover:bg-[#005b94] text-[#c2e7ff] text-xs font-bold transition flex items-center gap-2 shadow-xs cursor-pointer disabled:opacity-50"
              title="Proactively renew Google OAuth token without losing active session"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingToken ? 'animate-spin' : ''}`} />
              <span>{isRefreshingToken ? 'Refreshing Token...' : 'Refresh Token'}</span>
            </button>

            {!oauthState.hasValidToken && (
              <button
                onClick={() => GoogleAccountManager.connectGoogleAccount()}
                className="px-4 py-2 rounded-xl bg-[#282a2d] hover:bg-[#333538] border border-[#444746] text-xs font-bold text-white transition flex items-center gap-1.5 cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5 text-[#a8c7fa]" />
                <span>Connect Google</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          DAILY API CALL THRESHOLD WARNING BANNER
         ───────────────────────────────────────────────────────────── */}
      {(isThresholdExceeded || isThresholdApproaching) && !isBannerDismissed && (
        <div
          className={`px-5 py-3 border-b flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-md animate-fade-in ${
            isThresholdExceeded
              ? 'bg-gradient-to-r from-[#3f191b] via-[#331416] to-[#250d0f] border-[#8a2a2f] text-[#ffb4ab]'
              : 'bg-gradient-to-r from-[#2e260c] via-[#241e0a] to-[#1a1507] border-[#7d651e] text-[#fdd663]'
          }`}
        >
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <div
              className={`p-2 rounded-xl shrink-0 ${
                isThresholdExceeded
                  ? 'bg-[#ffb4ab]/20 text-[#ffb4ab] animate-pulse ring-1 ring-[#ffb4ab]/40'
                  : 'bg-[#fdd663]/20 text-[#fdd663]'
              }`}
            >
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider ${
                    isThresholdExceeded
                      ? 'bg-[#93000a] text-white'
                      : 'bg-[#5e4b17] text-[#fdd663]'
                  }`}
                >
                  {isThresholdExceeded ? 'Daily API Quota Exceeded' : 'Approaching Quota Threshold'}
                </span>
                <span className="font-mono text-xs font-extrabold text-white">
                  {total24hCalls.toLocaleString()} / {dailyThreshold.toLocaleString()} Calls ({usagePct}%)
                </span>
                <span className="px-2 py-0.5 rounded-md bg-black/40 border border-white/10 text-[#fdd663] text-[10px] font-mono font-bold flex items-center gap-1">
                  <Clock className="w-3 h-3 text-[#fdd663]" />
                  Resets in {formattedResetCountdown} ({resetCountdown.formattedResetTarget})
                </span>
              </div>
              <p className="text-xs text-[#e2e2e6]/90 mt-0.5 leading-relaxed">
                {isThresholdExceeded
                  ? `Daily usage exceeded the configured ${dailyThreshold.toLocaleString()} call limit by ${(
                      total24hCalls - dailyThreshold
                    ).toLocaleString()} requests. Subsequent Google API calls may experience rate limits (HTTP 429) or quota throttles until the midnight reset.`
                  : `You have consumed ${usagePct}% of your daily API budget (${total24hCalls.toLocaleString()} calls). The quota window resets in ${formattedResetCountdown}.`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
            <button
              onClick={() => setActiveTab('quotas')}
              className="px-3 py-1.5 rounded-xl bg-[#a8c7fa] hover:bg-[#c2e7ff] text-[#003355] text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs whitespace-nowrap"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Configure Threshold</span>
            </button>
            <button
              onClick={() => setIsBannerDismissed(true)}
              className="px-2.5 py-1.5 rounded-xl bg-black/30 hover:bg-black/50 text-[#c4c7c5] hover:text-white text-xs transition cursor-pointer"
              title="Dismiss warning banner"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          24-HOUR API CALL VOLUME & SYSTEM USAGE TELEMETRY (RECHARTS)
         ───────────────────────────────────────────────────────────── */}
      <div className="px-5 py-2.5 border-b border-[#444746] bg-[#141618] shrink-0">
        <div className="p-3.5 rounded-2xl bg-[#1e2022] border border-[#383b3e] shadow-xs">
          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-2 border-b border-[#333639]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#004a77]/60 border border-[#005b94] flex items-center justify-center text-[#a8c7fa] shrink-0">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                    API Call Volume (Last 24 Hours)
                  </h3>
                  <span className="px-2 py-0.5 rounded-full bg-[#0f2e1b] border border-[#1e6138] text-[#81c995] text-[10px] font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#81c995] animate-pulse" />
                    Live Telemetry
                  </span>
                  {isThresholdExceeded && (
                    <span className="px-2 py-0.5 rounded-full bg-[#3f191b] border border-[#8a2a2f] text-[#ffb4ab] text-[10px] font-bold flex items-center gap-1 animate-pulse">
                      <AlertTriangle className="w-3 h-3 text-[#ffb4ab]" />
                      Quota Exceeded ({usagePct}%)
                    </span>
                  )}
                  {isThresholdApproaching && (
                    <span className="px-2 py-0.5 rounded-full bg-[#2e260c] border border-[#7d651e] text-[#fdd663] text-[10px] font-bold flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3 text-[#fdd663]" />
                      Near Limit ({usagePct}%)
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[#8e918f]">
                  System request volume, latency tracking, and threshold metrics across Google Workspace services.
                </p>
              </div>
            </div>

            {/* Quick Metrics & Actions */}
            <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap w-full sm:w-auto justify-between sm:justify-end">
              {/* KPI Badges */}
              <div className="flex items-center gap-2 flex-wrap">
                {/* 24h Total */}
                <div className="px-2.5 py-1 rounded-xl bg-[#282a2d] border border-[#444746] text-center">
                  <span className="text-[9px] uppercase tracking-wider text-[#8e918f] block">24h Total</span>
                  <span className="font-mono text-xs font-extrabold text-white">{total24hCalls} reqs</span>
                </div>

                {/* Quota Threshold Usage Indicator Pill */}
                <div
                  onClick={() => setActiveTab('quotas')}
                  className={`px-2.5 py-1 rounded-xl border text-center cursor-pointer transition ${
                    isThresholdExceeded
                      ? 'bg-[#3f191b] border-[#8a2a2f] text-[#ffb4ab] ring-1 ring-[#ffb4ab]/40 animate-pulse'
                      : isThresholdApproaching
                      ? 'bg-[#2e260c] border-[#7d651e] text-[#fdd663]'
                      : 'bg-[#282a2d] border-[#444746] hover:border-[#a8c7fa] text-white'
                  }`}
                  title="Click to configure daily API threshold and quotas"
                >
                  <div className="flex items-center justify-center gap-1">
                    <span className="text-[9px] uppercase tracking-wider text-[#8e918f]">Daily Quota</span>
                    {isThresholdExceeded ? (
                      <AlertTriangle className="w-2.5 h-2.5 text-[#ffb4ab]" />
                    ) : (
                      <Gauge className="w-2.5 h-2.5 text-[#a8c7fa]" />
                    )}
                  </div>
                  <span
                    className={`font-mono text-xs font-extrabold block ${
                      isThresholdExceeded
                        ? 'text-[#ffb4ab]'
                        : isThresholdApproaching
                        ? 'text-[#fdd663]'
                        : 'text-[#81c995]'
                    }`}
                  >
                    {usagePct}% ({total24hCalls}/{dailyThreshold})
                  </span>
                </div>

                {/* Quota Reset Countdown Indicator Pill (Next to Threshold Indicator) */}
                <div
                  onClick={() => setActiveTab('quotas')}
                  className="px-2.5 py-1 rounded-xl bg-[#282a2d] border border-[#444746] hover:border-[#fdd663] text-center cursor-pointer transition group"
                  title={`Google API Daily Quotas reset at ${resetCountdown.formattedResetTarget} (Midnight Pacific Time)`}
                >
                  <div className="flex items-center justify-center gap-1">
                    <Clock className="w-2.5 h-2.5 text-[#fdd663] group-hover:animate-spin transition" />
                    <span className="text-[9px] uppercase tracking-wider text-[#8e918f]">Quota Resets</span>
                  </div>
                  <span className="font-mono text-xs font-extrabold text-[#fdd663] block">
                    {formattedResetCountdown}
                  </span>
                </div>

                {/* Peak Traffic */}
                <div className="px-2.5 py-1 rounded-xl bg-[#282a2d] border border-[#444746] text-center hidden sm:block">
                  <span className="text-[9px] uppercase tracking-wider text-[#8e918f] block">Peak Traffic</span>
                  <span className="font-mono text-xs font-extrabold text-[#a8c7fa]">{peakVolume}/hr</span>
                </div>

                {/* Avg Latency */}
                <div className="px-2.5 py-1 rounded-xl bg-[#282a2d] border border-[#444746] text-center hidden md:block">
                  <span className="text-[9px] uppercase tracking-wider text-[#8e918f] block">Avg Latency</span>
                  <span className="font-mono text-xs font-extrabold text-[#c2e7ff]">{avgLatency}ms</span>
                </div>

                {/* Success Rate */}
                <div className="px-2.5 py-1 rounded-xl bg-[#282a2d] border border-[#444746] text-center hidden lg:block">
                  <span className="text-[9px] uppercase tracking-wider text-[#8e918f] block">Success Rate</span>
                  <span className="font-mono text-xs font-extrabold text-[#81c995]">{overallSuccessRate}%</span>
                </div>
              </div>

              {/* Interactive Quick Ping & Collapse Button */}
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleQuickPing}
                  disabled={isPingingApi}
                  title="Send a quick live ping to Google API endpoint and record latency"
                  className="px-2.5 py-1.5 rounded-xl bg-[#004a77] hover:bg-[#005b94] text-[#c2e7ff] text-[11px] font-bold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                >
                  <Zap className={`w-3 h-3 ${isPingingApi ? 'animate-bounce text-[#fdd663]' : ''}`} />
                  <span>{isPingingApi ? 'Pinging...' : 'Quick Ping'}</span>
                </button>

                <button
                  onClick={() => setIsVolumeChartExpanded((prev) => !prev)}
                  title={isVolumeChartExpanded ? 'Collapse Chart' : 'Expand Chart'}
                  className="p-1.5 rounded-xl bg-[#282a2d] hover:bg-[#333538] border border-[#444746] text-[#c4c7c5] hover:text-white transition cursor-pointer"
                >
                  {isVolumeChartExpanded ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Recharts Line Chart View */}
          {isVolumeChartExpanded && (
            <div className="pt-3">
              <div className="w-full h-32">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={apiVolumeData}
                    margin={{ top: 8, right: 12, left: -24, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#282a2d" vertical={false} />
                    <XAxis
                      dataKey="time"
                      stroke="#8e918f"
                      fontSize={10}
                      tickLine={false}
                      axisLine={{ stroke: '#383b3e' }}
                      interval={2}
                    />
                    <YAxis
                      stroke="#8e918f"
                      fontSize={10}
                      tickLine={false}
                      axisLine={false}
                      allowDecimals={false}
                    />
                    <Tooltip content={<CustomVolumeTooltip />} />
                    
                    {/* Hourly Quota Target Reference Line */}
                    <ReferenceLine
                      y={Math.max(1, Math.round(dailyThreshold / 24))}
                      stroke={isThresholdExceeded ? '#ff8f73' : '#fdd663'}
                      strokeDasharray="4 4"
                      strokeWidth={1.5}
                      label={{
                        value: `Quota Pace (~${Math.round(dailyThreshold / 24)}/hr)`,
                        fill: isThresholdExceeded ? '#ffb4ab' : '#fdd663',
                        fontSize: 9,
                        position: 'insideTopRight',
                      }}
                    />

                    <Line
                      type="monotone"
                      dataKey="calls"
                      name="API Requests"
                      stroke="#a8c7fa"
                      strokeWidth={2.5}
                      dot={{ r: 2, fill: '#a8c7fa', strokeWidth: 0 }}
                      activeDot={{ r: 5, fill: '#669df6', stroke: '#ffffff', strokeWidth: 2 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Quota Progress Meter Bar & Legend */}
              <div className="pt-2 border-t border-[#282a2d] mt-1 space-y-1.5">
                {/* Visual Capacity Progress Bar */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2.5 w-full sm:w-auto flex-1 max-w-lg">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[#8e918f] shrink-0">
                      Daily Quota Budget:
                    </span>
                    <div className="h-2 flex-1 bg-[#282a2d] rounded-full overflow-hidden border border-[#383b3e] relative">
                      <div
                        className={`h-full transition-all duration-500 rounded-full ${
                          isThresholdExceeded
                            ? 'bg-[#ffb4ab]'
                            : isThresholdApproaching
                            ? 'bg-[#fdd663]'
                            : 'bg-[#81c995]'
                        }`}
                        style={{ width: `${Math.min(100, usagePct)}%` }}
                      />
                    </div>
                    <span
                      className={`font-mono text-[11px] font-extrabold shrink-0 ${
                        isThresholdExceeded
                          ? 'text-[#ffb4ab]'
                          : isThresholdApproaching
                          ? 'text-[#fdd663]'
                          : 'text-[#81c995]'
                      }`}
                    >
                      {total24hCalls.toLocaleString()} / {dailyThreshold.toLocaleString()} ({usagePct}%)
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5 text-[10px] text-[#8e918f] shrink-0 self-end sm:self-auto">
                    <div className="flex items-center gap-1.5 text-[11px] text-[#fdd663] bg-[#282a2d] px-2.5 py-1 rounded-lg border border-[#444746]" title="Daily quota bucket resets at 00:00 PT (Midnight Pacific Time)">
                      <Clock className="w-3 h-3 text-[#fdd663] animate-pulse" />
                      <span className="font-mono font-bold">Resets in {formattedResetCountdown}</span>
                    </div>

                    <button
                      onClick={() => setActiveTab('quotas')}
                      className="text-[#a8c7fa] hover:text-white font-bold flex items-center gap-1 transition cursor-pointer"
                    >
                      <SlidersHorizontal className="w-3 h-3" />
                      <span>Set Threshold ({dailyThreshold.toLocaleString()}/day)</span>
                    </button>
                  </div>
                </div>

                {/* Chart Legend */}
                <div className="flex items-center justify-between text-[10px] text-[#8e918f] pt-1">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#a8c7fa]" />
                      <span className="text-[#c4c7c5]">Hourly Request Volume</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-0.5 bg-[#fdd663]" />
                      <span className="text-[#c4c7c5]">Hourly Quota Target</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-2 hidden sm:flex">
                    <span>Interactive: Hover points to inspect latency & success</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Scope Request Feedback Notification */}
      {scopeRequestFeedback && (
        <div
          className={`px-4 py-2 border-b flex items-center justify-between text-xs animate-fade-in ${
            scopeRequestFeedback.type === 'success'
              ? 'bg-[#0f2e1b] border-[#1e6138] text-[#81c995]'
              : 'bg-[#3f191b] border-[#602528] text-[#ffb4ab]'
          }`}
        >
          <div className="flex items-center gap-2">
            {scopeRequestFeedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <AlertCircle className="w-4 h-4" />
            )}
            <span>{scopeRequestFeedback.message}</span>
          </div>
          <button
            onClick={() => setScopeRequestFeedback(null)}
            className="text-xs opacity-70 hover:opacity-100 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          2. VIEW SELECTOR TABS
         ───────────────────────────────────────────────────────────── */}
      <div className="px-5 border-b border-[#444746] bg-[#1a1c1e]/60 flex items-center justify-between gap-4 shrink-0 overflow-x-auto">
        <div className="flex items-center gap-1">
          {[
            { id: 'catalog', label: 'API Directory & Endpoints', icon: Layers },
            { id: 'playground', label: 'REST Console & Tester', icon: Terminal },
            { id: 'scopes', label: 'OAuth Scopes & Permissions', icon: KeyRound },
            {
              id: 'quotas',
              label: 'Thresholds & Quotas',
              icon: SlidersHorizontal,
              badge: isThresholdExceeded
                ? 'Exceeded'
                : isThresholdApproaching
                ? 'Warning'
                : null,
            },
            { id: 'console_links', label: 'Google Cloud Console', icon: Cloud },
            { id: 'files_registry', label: 'File Registry & Transfers', icon: Database },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-3.5 py-3 text-xs font-semibold transition border-b-2 cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'border-[#a8c7fa] text-[#a8c7fa]'
                    : 'border-transparent text-[#c4c7c5] hover:text-[#e2e2e6] hover:bg-[#282a2d]/50'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    className={`px-1.5 py-0.2 text-[9px] font-extrabold rounded-full ${
                      tab.badge === 'Exceeded'
                        ? 'bg-[#93000a] text-white animate-pulse'
                        : 'bg-[#5e4b17] text-[#fdd663]'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {activeTab === 'catalog' && (
          <div className="hidden md:flex items-center gap-2 py-2">
            <span className="text-[11px] text-[#8e918f]">Filter:</span>
            {(['all', 'authorized', 'needs_scope'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setStatusFilter(mode)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition cursor-pointer ${
                  statusFilter === mode
                    ? 'bg-[#004a77] text-[#c2e7ff]'
                    : 'bg-[#282a2d] text-[#c4c7c5] hover:bg-[#333538]'
                }`}
              >
                {mode === 'all' ? 'All' : mode === 'authorized' ? 'Granted' : 'Needs Scope'}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ─────────────────────────────────────────────────────────────
          3. MAIN TAB VIEWS
         ───────────────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-hidden flex flex-col">
        {/* ───────── TAB 1: API CATALOG ───────── */}
        {activeTab === 'catalog' && (
          <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
            {/* Left Category Filter Rail */}
            <aside className="w-full md:w-56 p-3.5 border-b md:border-b-0 md:border-r border-[#444746] bg-[#16181a] shrink-0 overflow-y-auto">
              <p className="text-[10px] font-bold tracking-wider uppercase text-[#8e918f] px-2 mb-2">
                Categories
              </p>
              <div className="flex md:flex-col gap-1 overflow-x-auto md:overflow-visible pb-1 md:pb-0">
                {GOOGLE_API_CATEGORIES.map((cat) => {
                  const count =
                    cat.id === 'all'
                      ? GOOGLE_APIS_CATALOG.length
                      : GOOGLE_APIS_CATALOG.filter((a) => a.category === cat.id).length;
                  const isSelected = selectedCategory === cat.id;

                  return (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition cursor-pointer whitespace-nowrap shrink-0 ${
                        isSelected
                          ? 'bg-[#004a77] text-[#c2e7ff]'
                          : 'text-[#c4c7c5] hover:bg-[#282a2d] hover:text-[#e2e2e6]'
                      }`}
                    >
                      <span className="truncate">{cat.label}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ml-2 ${
                          isSelected ? 'bg-[#c2e7ff] text-[#004a77]' : 'bg-[#282a2d] text-[#8e918f]'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Main API List & Cards */}
            <div className="flex-1 p-5 overflow-y-auto space-y-4">
              {/* Connected Google Account Identity, Switcher & Local Persistence Status */}
              <div className="rounded-2xl bg-[#1e2022] border border-[#444746] p-4 space-y-3" data-testid="google-account-settings-bar">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-sm font-bold text-white tracking-tight">Connected Google Account</h2>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          oauthState.hasValidToken
                            ? 'bg-[#0f2e1b] text-[#81c995] border-[#1e6138]'
                            : accountState.status === 'TOKEN_EXPIRED'
                            ? 'bg-[#3f191b] text-[#ffb4ab] border-[#602528]'
                            : 'bg-[#282a2d] text-[#c4c7c5] border-[#444746]'
                        }`}
                      >
                        {oauthState.hasValidToken
                          ? 'Connected (Live)'
                          : accountState.status === 'TOKEN_EXPIRED'
                          ? 'Expired'
                          : 'Offline / Not Connected'}
                      </span>
                      <span
                        data-testid="persistence-status-badge"
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                          storageState.status === 'saved' && accountState.storageStatus === 'saved'
                            ? 'bg-[#0f2e1b]/60 text-[#81c995] border-[#1e6138]'
                            : storageState.status === 'loading'
                            ? 'bg-[#282a2d] text-[#a8c7fa] border-[#444746]'
                            : storageState.status === 'unavailable' || accountState.storageStatus === 'unavailable'
                            ? 'bg-[#302313] text-[#ffd27a] border-[#664400]'
                            : 'bg-[#3f191b] text-[#ffb4ab] border-[#602528]'
                        }`}
                      >
                        {storageState.status === 'loading'
                          ? 'Loading settings…'
                          : storageState.status === 'unavailable' || accountState.storageStatus === 'unavailable'
                          ? 'Storage unavailable'
                          : storageState.status === 'error' || accountState.storageStatus === 'error'
                          ? 'Storage error / recovered'
                          : 'Saved locally (non-secret)'}
                      </span>
                    </div>
                    <p className="text-xs text-[#c4c7c5]">
                      {accountState.profile
                        ? `${accountState.profile.name} (${accountState.profile.email})`
                        : accountState.accounts.find((a) => a.id === effectiveAccountId)
                        ? `Saved profile ref: ${accountState.accounts.find((a) => a.id === effectiveAccountId)?.email} — live session not verified`
                        : 'No live Google account connected. Settings below use same-origin Google routes and never fabricate live status.'}
                    </p>
                    {(storageState.message || accountState.storageMessage) && (
                      <p className="text-[11px] text-[#ffd27a]">
                        {storageState.message || accountState.storageMessage}
                      </p>
                    )}
                    {oauthState.lastError && (
                      <p className="text-[11px] text-[#ffb4ab]" data-testid="oauth-runtime-error">
                        Runtime check: {oauthState.lastError}
                      </p>
                    )}
                    {oauthState.lastCheckedAt && (
                      <p className="text-[10px] font-mono text-[#8e918f]">
                        Last live check: {new Date(oauthState.lastCheckedAt).toLocaleTimeString()} · Active account ID: {effectiveAccountId || 'none'}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      onClick={() => GoogleOAuthManager.syncWithBackend(effectiveAccountId)}
                      className="px-3 py-1.5 rounded-xl bg-[#282a2d] hover:bg-[#333538] border border-[#444746] text-xs font-semibold text-[#e2e2e6] flex items-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Revalidate Status
                    </button>
                    <button
                      onClick={() => handleRefreshToken()}
                      disabled={isRefreshingToken}
                      className="px-3 py-1.5 rounded-xl bg-[#004a77] hover:bg-[#005b94] text-[#c2e7ff] text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      {oauthState.hasValidToken ? 'Refresh' : 'Reconnect'}
                    </button>
                    {(oauthState.hasValidToken || effectiveAccountId) && (
                      <button
                        onClick={() =>
                          handleConfirmRevokeAccount(
                            effectiveAccountId || undefined,
                            accountState.accounts.find((a) => a.id === effectiveAccountId)?.email
                          )
                        }
                        className="px-3 py-1.5 rounded-xl bg-[#3f191b] hover:bg-[#532022] border border-[#602528] text-[#ffb4ab] text-xs font-semibold cursor-pointer"
                      >
                        Revoke / Disconnect
                      </button>
                    )}
                  </div>
                </div>

                {accountState.accounts.length > 0 && (
                  <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-[#333538]">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8e918f]">
                      Account Switcher (isolated settings):
                    </span>
                    {accountState.accounts.map((acc) => {
                      const isActive = acc.id === effectiveAccountId;
                      return (
                        <button
                          key={acc.id}
                          onClick={() => handleSwitchAccount(acc.id)}
                          data-testid={`account-switch-${acc.id}`}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                            isActive
                              ? 'bg-[#004a77] border-[#4d93c4] text-[#c2e7ff]'
                              : 'bg-[#16181a] border-[#444746] text-[#c4c7c5] hover:border-[#8e918f]'
                          }`}
                        >
                          {acc.email}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Core 8 Google Services Settings Grid */}
              <div className="rounded-2xl bg-[#1e2022] border border-[#444746] p-4 space-y-3" data-testid="core-google-services-grid">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-white tracking-tight">Google Services Managed in Slate (8 Core Services)</h2>
                    <p className="text-[11px] text-[#8e918f]">
                      Manage account preferences, OAuth scopes, read/write access, and connection checks in one place. Actual work stays in each service&apos;s destination app.
                    </p>
                  </div>
                  <span className="text-[10px] text-[#c4c7c5] bg-[#16181a] border border-[#333538] rounded-lg px-2.5 py-1">
                    Credentials stay server-side · never in browser storage
                  </span>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
                  {CORE_GOOGLE_SERVICES.map((svc) => {
                    const enabled = accountSettings.enabledServices[svc.id] !== false;
                    const allScopes = getServiceAllScopes(svc);
                    const grantedRead = svc.readScopes.filter((s) => oauthState.grantedScopes.includes(s));
                    const grantedWrite = svc.writeScopes.filter((s) => oauthState.grantedScopes.includes(s));
                    const missingScopes = allScopes.filter((s) => !oauthState.grantedScopes.includes(s));
                    const actionState = serviceActionState[svc.id];
                    const hasAllRead = svc.readScopes.length > 0 && grantedRead.length === svc.readScopes.length;
                    const hasAnyWrite = grantedWrite.length > 0;
                    const backendSvc = backendServices.find((b) => b.serviceId === svc.backendServiceId);
                    const lastCheck = actionState?.lastCheckedAt || (backendSvc?.lastVerification?.at ? new Date(backendSvc.lastVerification.at).toLocaleTimeString() : oauthState.lastCheckedAt ? new Date(oauthState.lastCheckedAt).toLocaleTimeString() : null);

                    const connBadge = !oauthState.hasValidToken
                      ? { label: actionState?.status === 'expired' ? 'Expired' : actionState?.status === 'denied' ? 'Denied' : 'Offline / Disconnected', cls: 'bg-[#302313] text-[#ffd27a] border-[#664400]' }
                      : missingScopes.length === 0
                      ? { label: 'Connected · Authorized', cls: 'bg-[#0f2e1b] text-[#81c995] border-[#1e6138]' }
                      : hasAllRead
                      ? { label: 'Read-Only Active', cls: 'bg-[#004a77]/60 text-[#c2e7ff] border-[#1b6ca8]' }
                      : { label: 'Missing Scopes', cls: 'bg-[#302313] text-[#ffd27a] border-[#664400]' };

                    return (
                      <div
                        key={svc.id}
                        data-testid={`core-service-card-${svc.id}`}
                        className="rounded-xl bg-[#16181a] border border-[#333538] p-3.5 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-bold text-white">{svc.name}</span>
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#282a2d] text-[#a8c7fa] border border-[#444746]">
                                {svc.destination}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 mt-1 flex-wrap text-[10px] text-[#8e918f]">
                              <span>
                                Read: <strong className={hasAllRead ? 'text-[#81c995]' : 'text-[#c4c7c5]'}>{hasAllRead ? 'Granted' : 'Not granted'}</strong>
                              </span>
                              <span>·</span>
                              <span>
                                Write: <strong className={hasAnyWrite ? 'text-[#81c995]' : 'text-[#c4c7c5]'}>{svc.writeScopes.length === 0 ? 'Read-only service' : hasAnyWrite ? 'Granted (approval required)' : 'Not granted'}</strong>
                              </span>
                            </div>
                          </div>
                          <span className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold border ${connBadge.cls}`}>
                            {connBadge.label}
                          </span>
                        </div>

                        <div className="text-[10px] text-[#8e918f] space-y-1">
                          <div>
                            Scopes: <span className="text-[#81c995]">{grantedRead.length + grantedWrite.length} granted</span> ·{' '}
                            <span className={missingScopes.length > 0 ? 'text-[#ffd27a]' : 'text-[#8e918f]'}>{missingScopes.length} missing</span>
                            {lastCheck ? ` · Last check: ${lastCheck}` : ''}
                          </div>
                          {svc.id === 'meet' && (
                            <div className="text-[#c2e7ff]">
                              Interview links and notes stay in Interview Workspace only (Calendar remains the event owner).
                            </div>
                          )}
                          {(actionState?.error || backendSvc?.lastVerification?.error) && (
                            <div className="text-[#ffb4ab]">
                              {actionState?.error || backendSvc?.lastVerification?.error}
                            </div>
                          )}
                        </div>

                        <div className="flex items-center justify-between gap-2 flex-wrap pt-2 border-t border-[#282a2d]">
                          <label className="flex items-center gap-1.5 text-[11px] text-[#c4c7c5] cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={enabled}
                              onChange={() => handleToggleCoreService(svc)}
                              data-testid={`toggle-service-${svc.id}`}
                              className="accent-[#a8c7fa] rounded"
                            />
                            <span>{enabled ? 'Enabled in Slate' : 'Disabled in Slate'}</span>
                          </label>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <button
                              onClick={() => handleTestCoreService(svc)}
                              disabled={Boolean(actionState?.busy)}
                              className="px-2.5 py-1 rounded-lg bg-[#282a2d] hover:bg-[#333538] text-[#e2e2e6] text-[10px] font-semibold cursor-pointer disabled:opacity-50"
                            >
                              {actionState?.busy ? 'Checking…' : 'Test Connection'}
                            </button>
                            <button
                              onClick={() => handleGrantCoreServiceScopes(svc)}
                              disabled={requestingScope}
                              className="px-2.5 py-1 rounded-lg bg-[#004a77] hover:bg-[#005b94] text-[#c2e7ff] text-[10px] font-semibold cursor-pointer disabled:opacity-50"
                            >
                              {missingScopes.length > 0 ? 'Grant Scopes' : 'Reconnect'}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Backend Google Service Registry */}
              <WorkspaceGoogleServicesPanel
                accountId={effectiveAccountId}
                onConfirmAction={(cfg) => setConfirmModal(cfg)}
              />

              {/* Search & Stats Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#8e918f]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search APIs, scopes, endpoints, or keywords..."
                    className="w-full bg-[#1e2022] border border-[#444746] rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-[#8e918f] focus:outline-none focus:border-[#a8c7fa] transition"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-2.5 text-xs text-[#8e918f] hover:text-white cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>

                <div className="text-xs text-[#8e918f]">
                  Showing <strong className="text-white">{filteredApis.length}</strong> of{' '}
                  {GOOGLE_APIS_CATALOG.length} APIs
                </div>
              </div>

              {/* API Cards Grid */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {filteredApis.map((api) => {
                  const hasPrimaryScope =
                    !api.primaryScope || oauthState.grantedScopes.includes(api.primaryScope);
                  const isCoreIntegrated = api.isWorkspaceCore;

                  return (
                    <div
                      key={api.id}
                      id={`api-card-${api.id}`}
                      className="p-4 rounded-2xl bg-[#1e2022] border border-[#444746] hover:border-[#5e6260] transition-all flex flex-col justify-between gap-3"
                    >
                      <div>
                        {/* Title & Badges */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-sm font-bold text-white tracking-tight truncate">
                                {api.name}
                              </h3>
                              <span className="text-[10px] font-mono px-2 py-0.2 rounded-full bg-[#282a2d] text-[#a8c7fa] border border-[#444746]">
                                {api.version}
                              </span>
                              {isCoreIntegrated && (
                                <span className="text-[10px] font-bold px-2 py-0.2 rounded-full bg-[#004a77] text-[#c2e7ff]">
                                  Active In Slate
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[#c4c7c5] mt-1 leading-relaxed line-clamp-2">
                              {api.description}
                            </p>
                          </div>

                          {/* Authorization Badge */}
                          <div className="shrink-0">
                            {api.authType === 'api_key' ? (
                              <span className="px-2.5 py-1 rounded-full bg-[#282a2d] text-[#c4c7c5] border border-[#444746] text-[10px] font-medium flex items-center gap-1">
                                <KeyRound className="w-3 h-3 text-[#fdd663]" />
                                API Key
                              </span>
                            ) : hasPrimaryScope ? (
                              <span className="px-2.5 py-1 rounded-full bg-[#0f2e1b] text-[#81c995] border border-[#1e6138] text-[10px] font-bold flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3" />
                                Authorized
                              </span>
                            ) : (
                              <span className="px-2.5 py-1 rounded-full bg-[#302313] text-[#ffd27a] border border-[#664400] text-[10px] font-medium flex items-center gap-1">
                                <Info className="w-3 h-3" />
                                Scope Needed
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Scopes Section */}
                        {api.scopes.length > 0 && (
                          <div className="mt-3 pt-3 border-t border-[#333538] space-y-1.5">
                            <div className="flex items-center justify-between text-[11px] text-[#8e918f]">
                              <span>OAuth Scopes:</span>
                              {api.primaryScope && !hasPrimaryScope && (
                                <button
                                  onClick={() => handleRequestScope(api.primaryScope!)}
                                  disabled={requestingScope}
                                  className="text-[10px] font-bold text-[#a8c7fa] hover:underline flex items-center gap-1 cursor-pointer"
                                >
                                  <Zap className="w-2.5 h-2.5" />
                                  Authorize Scope
                                </button>
                              )}
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {api.scopes.map((scope) => {
                                const isGranted = oauthState.grantedScopes.includes(scope);
                                return (
                                  <div
                                    key={scope}
                                    className={`text-[10px] font-mono px-2 py-0.5 rounded-lg border flex items-center gap-1.5 ${
                                      isGranted
                                        ? 'bg-[#0f2e1b]/70 border-[#1e6138] text-[#81c995]'
                                        : 'bg-[#282a2d] border-[#444746] text-[#c4c7c5]'
                                    }`}
                                    title={scope}
                                  >
                                    <span className="truncate max-w-[220px]">{scope}</span>
                                    <button
                                      onClick={() => handleCopy(scope, `scope-${scope}`)}
                                      className="text-[#8e918f] hover:text-white cursor-pointer"
                                      title="Copy scope URI"
                                    >
                                      {copiedText === `scope-${scope}` ? (
                                        <Check className="w-2.5 h-2.5 text-[#81c995]" />
                                      ) : (
                                        <Copy className="w-2.5 h-2.5" />
                                      )}
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* Sample Endpoints Quick Runner */}
                        {api.endpoints.length > 0 && (
                          <div className="mt-3 pt-2.5 border-t border-[#333538] space-y-1.5">
                            <span className="text-[10px] uppercase font-bold tracking-wider text-[#8e918f]">
                              Quick Test Endpoints
                            </span>
                            <div className="space-y-1">
                              {api.endpoints.map((ep, idx) => (
                                <div
                                  key={idx}
                                  className="flex items-center justify-between p-2 rounded-xl bg-[#16181a] border border-[#2f3133] hover:border-[#444746] text-xs transition"
                                >
                                  <div className="min-w-0 pr-2">
                                    <div className="flex items-center gap-1.5">
                                      <span
                                        className={`px-1.5 py-0.2 rounded text-[9px] font-bold uppercase font-mono ${
                                          ep.method === 'GET'
                                            ? 'bg-[#004a77] text-[#c2e7ff]'
                                            : ep.method === 'POST'
                                            ? 'bg-[#0f2e1b] text-[#81c995]'
                                            : 'bg-[#432300] text-[#ffd27a]'
                                        }`}
                                      >
                                        {ep.method}
                                      </span>
                                      <span className="text-white font-medium text-[11px] truncate">
                                        {ep.name}
                                      </span>
                                    </div>
                                    <p className="text-[10px] text-[#8e918f] truncate font-mono mt-0.5">
                                      {ep.url}
                                    </p>
                                  </div>

                                  <button
                                    onClick={() => handleLoadEndpoint(ep, api)}
                                    className="px-2.5 py-1 rounded-lg bg-[#282a2d] hover:bg-[#a8c7fa] hover:text-[#041e49] text-[#c4c7c5] text-[11px] font-bold transition flex items-center gap-1 shrink-0 cursor-pointer"
                                  >
                                    <Play className="w-2.5 h-2.5" />
                                    Test
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Footer External Links */}
                      <div className="pt-3 border-t border-[#333538] flex items-center justify-between text-xs">
                        <a
                          href={api.docsUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#a8c7fa] hover:underline flex items-center gap-1 text-[11px]"
                        >
                          <Code2 className="w-3 h-3" />
                          Official Documentation
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                        <a
                          href={api.consoleUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#c4c7c5] hover:text-white flex items-center gap-1 text-[11px]"
                        >
                          <Cloud className="w-3 h-3" />
                          GCP Enablement
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ───────── TAB 2: INTERACTIVE REST PLAYGROUND / TESTER ───────── */}
        {activeTab === 'playground' && (
          <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
            {/* Request Builder Panel (Left) */}
            <div className="w-full lg:w-1/2 p-5 border-b lg:border-b-0 lg:border-r border-[#444746] bg-[#16181a] overflow-y-auto space-y-4">
              <div>
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-[#a8c7fa]" />
                  HTTP Request Builder
                </h2>
                <p className="text-xs text-[#c4c7c5] mt-0.5">
                  Select a registered Google service operation to execute it through the canonical Slate backend executor (discovery-validated; credentials are injected server-side and never reach this browser).
                </p>
              </div>

              {/* Backend Execution Selector (Phase 2 §4) */}
              <div className="space-y-1.5 p-3 rounded-xl bg-[#10141f]/60 border border-[#2b3a5c]">
                <label className="text-[11px] font-bold uppercase text-[#a8c7fa] flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Backend-Executed Operation
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <select
                    value={execServiceId}
                    onChange={(e) => { setExecServiceId(e.target.value); setExecOperationId(''); }}
                    className="w-full bg-[#1e2022] border border-[#444746] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#a8c7fa] cursor-pointer"
                  >
                    <option value="">Select configured service…</option>
                    {backendServices.map((s) => (
                      <option key={s.serviceId} value={s.serviceId}>
                        {s.serviceName} ({s.serviceId} · {s.connectionStatus})
                      </option>
                    ))}
                  </select>
                  <select
                    value={execOperationId}
                    onChange={(e) => handleSelectBackendOperation(e.target.value)}
                    disabled={!execServiceId}
                    className="w-full bg-[#1e2022] border border-[#444746] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#a8c7fa] cursor-pointer disabled:opacity-50"
                  >
                    <option value="">{execServiceId ? 'Select operation…' : 'Select a service first'}</option>
                    {backendOps.map((op) => (
                      <option key={op.id} value={op.id}>
                        [{op.httpMethod}] {op.id}
                      </option>
                    ))}
                  </select>
                </div>
                {execOperationId && (
                  <div className="space-y-1.5 pt-1">
                    <label className="text-[11px] font-bold uppercase text-[#8e918f] block">
                      Operation Params (JSON — path &amp; query, validated against the discovery schema)
                    </label>
                    <textarea
                      value={execParams}
                      onChange={(e) => setExecParams(e.target.value)}
                      rows={4}
                      className="w-full bg-[#1e2022] border border-[#444746] rounded-xl p-3 text-xs text-white font-mono focus:outline-none focus:border-[#a8c7fa]"
                    />
                  </div>
                )}
                {responsePagination?.hasMore && (
                  <button
                    onClick={() => {
                      try {
                        const cur = execParams.trim() ? JSON.parse(execParams) : {};
                        cur[responsePagination.pageTokenParam || 'pageToken'] = responsePagination.nextPageToken;
                        setExecParams(JSON.stringify(cur, null, 2));
                      } catch {}
                    }}
                    className="text-[10px] font-bold text-[#a8c7fa] hover:underline cursor-pointer"
                  >
                    Load next page → ({responsePagination.pageTokenParam || 'pageToken'}: {String(responsePagination.nextPageToken).slice(0, 12)}…)
                  </button>
                )}
              </div>

              {/* Endpoint Preset Dropdown */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase text-[#8e918f]">
                  Quick Presets
                </label>
                <select
                  onChange={(e) => {
                    const foundApi = GOOGLE_APIS_CATALOG.find((a) =>
                      a.endpoints.some((ep) => ep.url === e.target.value)
                    );
                    const foundEp = foundApi?.endpoints.find((ep) => ep.url === e.target.value);
                    if (foundEp && foundApi) {
                      handleLoadEndpoint(foundEp, foundApi);
                    }
                  }}
                  value={requestUrl}
                  className="w-full bg-[#1e2022] border border-[#444746] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#a8c7fa] cursor-pointer"
                >
                  <option value="">Select a preset endpoint...</option>
                  {GOOGLE_APIS_CATALOG.map((api) => (
                    <optgroup key={api.id} label={`${api.name} (${api.category})`}>
                      {api.endpoints.map((ep, i) => (
                        <option key={i} value={ep.url}>
                          [{ep.method}] {ep.name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              {/* Method + URL Bar */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase text-[#8e918f]">
                  Endpoint URL
                </label>
                <div className="flex gap-2">
                  <select
                    value={requestMethod}
                    onChange={(e) => setRequestMethod(e.target.value as any)}
                    className="bg-[#1e2022] border border-[#444746] rounded-xl px-3 py-2 text-xs font-bold text-[#a8c7fa] focus:outline-none cursor-pointer"
                  >
                    <option value="GET">GET</option>
                    <option value="POST">POST</option>
                    <option value="PUT">PUT</option>
                    <option value="PATCH">PATCH</option>
                    <option value="DELETE">DELETE</option>
                  </select>

                  <input
                    type="text"
                    value={requestUrl}
                    onChange={(e) => setRequestUrl(e.target.value)}
                    placeholder="https://www.googleapis.com/..."
                    className="flex-1 bg-[#1e2022] border border-[#444746] rounded-xl px-3 py-2 text-xs text-white font-mono placeholder-[#8e918f] focus:outline-none focus:border-[#a8c7fa]"
                  />
                </div>
              </div>

              {/* Token Injector Info */}
              <div className="p-3 rounded-xl bg-[#1e2022] border border-[#444746] flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <KeyRound className="w-4 h-4 text-[#a8c7fa] shrink-0" />
                  <div className="min-w-0">
                    <span className="font-bold text-white text-[11px] block">
                      Authorization: {execServiceId && execOperationId ? 'Backend-injected Bearer token' : 'Bearer [Active Token]'}
                    </span>
                    <span className="text-[10px] text-[#c4c7c5] truncate block">
                      {execServiceId && execOperationId
                        ? 'Token injected server-side by the Slate executor — never exposed to the frontend.'
                        : oauthState.accessToken
                        ? `Token: ${oauthState.accessToken.substring(0, 15)}... (legacy direct mode; prefer backend operations above)`
                        : 'No Bearer token available. Unauthenticated requests will fail if scope is required.'}
                    </span>
                  </div>
                </div>

                {selectedEndpointScope && !oauthState.grantedScopes.includes(selectedEndpointScope) && (
                  <button
                    onClick={() => handleRequestScope(selectedEndpointScope)}
                    disabled={requestingScope}
                    className="px-2.5 py-1 rounded-full bg-[#004a77] hover:bg-[#005b94] text-[#c2e7ff] text-[10px] font-bold transition shrink-0 cursor-pointer"
                  >
                    Authorize Scope
                  </button>
                )}
              </div>

              {/* Custom Headers */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase text-[#8e918f] flex items-center justify-between">
                  <span>Custom Headers (Key: Value per line)</span>
                </label>
                <textarea
                  value={requestHeaders}
                  onChange={(e) => setRequestHeaders(e.target.value)}
                  placeholder="X-Goog-User-Project: your-project-id&#10;Accept: application/json"
                  rows={2}
                  className="w-full bg-[#1e2022] border border-[#444746] rounded-xl p-3 text-xs text-white font-mono placeholder-[#8e918f] focus:outline-none focus:border-[#a8c7fa]"
                />
              </div>

              {/* Request Body (For POST / PUT / PATCH) */}
              {['POST', 'PUT', 'PATCH'].includes(requestMethod) && (
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase text-[#8e918f]">
                    Request Body (JSON)
                  </label>
                  <textarea
                    value={requestBody}
                    onChange={(e) => setRequestBody(e.target.value)}
                    placeholder="{\n  &quot;key&quot;: &quot;value&quot;\n}"
                    rows={6}
                    className="w-full bg-[#1e2022] border border-[#444746] rounded-xl p-3 text-xs text-white font-mono placeholder-[#8e918f] focus:outline-none focus:border-[#a8c7fa]"
                  />
                </div>
              )}

              {/* Send Button */}
              <button
                onClick={handleExecuteRequest}
                disabled={isLoadingResponse || !requestUrl.trim()}
                className="w-full py-3 rounded-xl bg-[#a8c7fa] hover:bg-[#c2d7f7] text-[#041e49] font-bold text-xs shadow-md transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isLoadingResponse ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Sending Request to Google API...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Execute Request
                  </>
                )}
              </button>
            </div>

            {/* Response Inspector (Right) */}
            <div className="flex-1 p-5 bg-[#111214] flex flex-col overflow-hidden">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#333538] shrink-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-white">Live Response</h3>
                  {responseStatus !== null && (
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        responseStatus >= 200 && responseStatus < 300
                          ? 'bg-[#0f2e1b] text-[#81c995] border border-[#1e6138]'
                          : 'bg-[#3f191b] text-[#ffb4ab] border border-[#602528]'
                      }`}
                    >
                      {responseStatus} {responseStatusText}
                    </span>
                  )}
                  {responseLatency !== null && (
                    <span className="text-[11px] text-[#8e918f] font-mono">
                      {responseLatency} ms
                    </span>
                  )}
                </div>

                {responseData && (
                  <button
                    onClick={() => handleCopy(responseData, 'response-json')}
                    className="px-2.5 py-1 rounded-lg bg-[#1e2022] hover:bg-[#282a2d] border border-[#444746] text-xs text-[#c4c7c5] hover:text-white transition flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedText === 'response-json' ? (
                      <>
                        <Check className="w-3 h-3 text-[#81c995]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy Response</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* Response Body Container */}
              <div className="flex-1 mt-3 overflow-y-auto font-mono text-xs p-4 rounded-xl bg-[#16181a] border border-[#333538]">
                {isLoadingResponse ? (
                  <div className="h-full flex flex-col items-center justify-center text-[#8e918f] space-y-3">
                    <RefreshCw className="w-6 h-6 animate-spin text-[#a8c7fa]" />
                    <p className="text-xs">Awaiting Google API server response...</p>
                  </div>
                ) : responseData ? (
                  <pre className="text-[#a8c7fa] whitespace-pre-wrap word-break leading-relaxed">
                    {responseData}
                  </pre>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-[#8e918f] text-center p-6 space-y-2">
                    <Code2 className="w-8 h-8 opacity-40" />
                    <p className="text-xs text-[#c4c7c5] font-sans font-medium">
                      No response yet. Select a preset endpoint or enter a URL on the left and click{' '}
                      <strong>Execute Request</strong>.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ───────── TAB 3: OAUTH SCOPES & PERMISSION TELEMETRY ───────── */}
        {activeTab === 'scopes' && (
          <div className="flex-1 p-5 overflow-y-auto space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#1e2022] border border-[#444746]">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#81c995]" />
                  Active Token Scopes Telemetry
                </h3>
                <p className="text-xs text-[#c4c7c5] mt-1">
                  Google OAuth 2.0 incremental authorization scopes active on the current bearer token.
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={handleRefreshToken}
                  disabled={isRefreshingToken || !oauthState.accessToken}
                  className="px-3.5 py-1.5 rounded-full bg-[#004a77] hover:bg-[#005b94] text-[#c2e7ff] text-xs font-bold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  title="Proactively renew token (+60m)"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingToken ? 'animate-spin' : ''}`} />
                  <span>{isRefreshingToken ? 'Refreshing Token...' : 'Refresh Token'}</span>
                </button>
                <button
                  onClick={() => GoogleAccountManager.connectGoogleAccount()}
                  className="px-3.5 py-1.5 rounded-full bg-[#282a2d] hover:bg-[#333538] border border-[#444746] text-[#e2e2e6] text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5 text-[#a8c7fa]" />
                  <span>Re-Authenticate Full Scopes</span>
                </button>
              </div>
            </div>

            {/* Scope Matrix */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#8e918f]">
                Granted & Available OAuth Scopes
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {GoogleOAuthManagerService.DEFAULT_SCOPES.map((scope) => {
                  const isGranted = oauthState.grantedScopes.includes(scope);
                  return (
                    <div
                      key={scope}
                      className={`p-3.5 rounded-xl border flex items-start justify-between gap-3 ${
                        isGranted
                          ? 'bg-[#0f2e1b]/40 border-[#1e6138]'
                          : 'bg-[#1e2022] border-[#333538]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              isGranted ? 'bg-[#81c995]' : 'bg-[#8e918f]'
                            }`}
                          />
                          <span className="font-mono text-xs font-bold text-white truncate">
                            {scope.replace('https://www.googleapis.com/auth/', '')}
                          </span>
                        </div>
                        <p className="text-[11px] font-mono text-[#8e918f] truncate mt-1">
                          {scope}
                        </p>
                      </div>

                      <div className="shrink-0 flex items-center gap-1">
                        <button
                          onClick={() => handleCopy(scope, `matrix-${scope}`)}
                          className="p-1.5 rounded-lg bg-[#282a2d] hover:bg-[#333538] text-[#c4c7c5] hover:text-white transition cursor-pointer"
                          title="Copy Scope URI"
                        >
                          {copiedText === `matrix-${scope}` ? (
                            <Check className="w-3 h-3 text-[#81c995]" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>
                        {!isGranted && (
                          <button
                            onClick={() => handleRequestScope(scope)}
                            disabled={requestingScope}
                            className="px-2 py-1 rounded-lg bg-[#004a77] hover:bg-[#005b94] text-[#c2e7ff] text-[10px] font-bold transition cursor-pointer"
                          >
                            Grant
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ───────── TAB 4: GOOGLE CLOUD CONSOLE QUICK LAUNCHERS ───────── */}
        {activeTab === 'console_links' && (
          <div className="flex-1 p-5 overflow-y-auto space-y-4 max-w-4xl mx-auto">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Cloud className="w-4 h-4 text-[#a8c7fa]" />
                Google Cloud Console Quick Management Links
              </h2>
              <p className="text-xs text-[#c4c7c5] mt-1">
                Configure credentials, monitor API quotas, add test users, and enable services in Google Cloud Console.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  title: 'OAuth Consent Screen',
                  description: 'Add Test Users (alex.morgan@example.com) and publish app settings.',
                  url: 'https://console.cloud.google.com/apis/credentials/consent',
                  icon: ShieldCheck,
                },
                {
                  title: 'API Credentials & Client IDs',
                  description: 'Manage Authorized JavaScript Origins and Web OAuth 2.0 Client IDs.',
                  url: 'https://console.cloud.google.com/apis/credentials',
                  icon: KeyRound,
                },
                {
                  title: 'API Library',
                  description: 'Enable Google Workspace APIs, Gemini, Vision, Maps, and YouTube.',
                  url: 'https://console.cloud.google.com/apis/library',
                  icon: Layers,
                },
                {
                  title: 'API Quotas & Usage Dashboard',
                  description: 'Inspect rate limits, requests per minute, and quota errors.',
                  url: 'https://console.cloud.google.com/apis/dashboard',
                  icon: BarChart3,
                },
                {
                  title: 'Google AI Studio Keys',
                  description: 'Manage Gemini API keys and generative model access.',
                  url: 'https://aistudio.google.com/app/apikey',
                  icon: Sparkles,
                },
                {
                  title: 'Google Cloud Storage Console',
                  description: 'Inspect buckets, objects, and access permissions.',
                  url: 'https://console.cloud.google.com/storage/browser',
                  icon: Database,
                },
              ].map((link, idx) => {
                const Icon = link.icon;
                return (
                  <a
                    key={idx}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-4 rounded-2xl bg-[#1e2022] border border-[#444746] hover:border-[#a8c7fa] transition flex items-start justify-between gap-3 group cursor-pointer"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4 text-[#a8c7fa]" />
                        <h4 className="text-xs font-bold text-white group-hover:text-[#a8c7fa] transition truncate">
                          {link.title}
                        </h4>
                      </div>
                      <p className="text-[11px] text-[#c4c7c5] leading-relaxed">
                        {link.description}
                      </p>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-[#8e918f] group-hover:text-[#a8c7fa] shrink-0 mt-1" />
                  </a>
                );
              })}
            </div>
          </div>
        )}

        {/* ───────── TAB: FILE REGISTRY & TRANSFERS (Phase 3 §10) ───────── */}
        {activeTab === 'files_registry' && (
          <WorkspaceFileRegistryPanel />
        )}

        {/* ───────── TAB 5: DAILY API CALL THRESHOLDS & QUOTA CONFIGURATION ───────── */}
        {activeTab === 'quotas' && (
          <div className="flex-1 p-5 overflow-y-auto space-y-6 max-w-4xl mx-auto">
            {/* Header */}
            <div>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#004a77]/60 border border-[#005b94] flex items-center justify-center text-[#a8c7fa] shrink-0">
                  <SlidersHorizontal className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-white">
                    Daily API Call Thresholds & Quota Management
                  </h2>
                  <p className="text-xs text-[#c4c7c5]">
                    Set custom 24-hour request ceilings, configure proactive warning banners, and simulate traffic bursts to safeguard Google Cloud quotas.
                  </p>
                </div>
              </div>
            </div>

            {/* Threshold Save / Action Feedback Banner */}
            {thresholdSaveFeedback && (
              <div className="p-3 rounded-2xl bg-[#0f2e1b] border border-[#1e6138] text-[#81c995] text-xs font-semibold flex items-center gap-2 animate-fade-in shadow-xs">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{thresholdSaveFeedback}</span>
              </div>
            )}

            {/* 1. Live Quota Status & Gauge Overview */}
            <div className="p-4 rounded-2xl bg-[#1e2022] border border-[#383b3e] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#282a2d]">
                <div className="flex items-center gap-2">
                  <Gauge className="w-4 h-4 text-[#a8c7fa]" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                    Current 24-Hour Usage vs. Threshold
                  </h3>
                </div>

                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-extrabold flex items-center gap-1.5 self-start sm:self-auto ${
                    thresholdStatus === 'exceeded'
                      ? 'bg-[#3f191b] border border-[#8a2a2f] text-[#ffb4ab] animate-pulse'
                      : thresholdStatus === 'warning'
                      ? 'bg-[#2e260c] border border-[#7d651e] text-[#fdd663]'
                      : 'bg-[#0f2e1b] border border-[#1e6138] text-[#81c995]'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      thresholdStatus === 'exceeded'
                        ? 'bg-[#ffb4ab]'
                        : thresholdStatus === 'warning'
                        ? 'bg-[#fdd663]'
                        : 'bg-[#81c995]'
                    }`}
                  />
                  {thresholdStatus === 'exceeded'
                    ? `Quota Exceeded (+${(total24hCalls - dailyThreshold).toLocaleString()} over)`
                    : thresholdStatus === 'warning'
                    ? `Warning: ${usagePct}% of Daily Limit`
                    : `Optimal (${usagePct}% Consumed)`}
                </span>
              </div>

              {/* 4 Metric Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-[#282a2d] border border-[#444746]">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[#8e918f] block">
                    24h Calls Consumed
                  </span>
                  <span className="font-mono text-xl font-extrabold text-white mt-0.5 block">
                    {total24hCalls.toLocaleString()} <span className="text-xs text-[#8e918f]">reqs</span>
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-[#282a2d] border border-[#444746]">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[#8e918f] block">
                    Daily Limit Target
                  </span>
                  <span className="font-mono text-xl font-extrabold text-[#a8c7fa] mt-0.5 block">
                    {dailyThreshold.toLocaleString()} <span className="text-xs text-[#8e918f]">calls/day</span>
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-[#282a2d] border border-[#444746]">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[#8e918f] block">
                    Remaining Budget
                  </span>
                  <span
                    className={`font-mono text-xl font-extrabold mt-0.5 block ${
                      dailyThreshold - total24hCalls < 0 ? 'text-[#ffb4ab]' : 'text-[#81c995]'
                    }`}
                  >
                    {Math.max(0, dailyThreshold - total24hCalls).toLocaleString()}{' '}
                    <span className="text-xs text-[#8e918f]">reqs left</span>
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-[#282a2d] border border-[#444746] hover:border-[#fdd663]/50 transition">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[#8e918f] block">
                      Quota Window Reset
                    </span>
                    <Clock className="w-3 h-3 text-[#fdd663] animate-pulse" />
                  </div>
                  <span className="font-mono text-lg font-extrabold text-[#fdd663] mt-0.5 block">
                    {formattedResetCountdown}
                  </span>
                  <span className="text-[10px] text-[#8e918f] block mt-0.5">
                    {resetCountdown.formattedResetTarget}
                  </span>
                </div>
              </div>

              {/* Big Capacity Meter */}
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-[#c4c7c5]">Capacity Utilization</span>
                  <span
                    className={`font-mono font-extrabold ${
                      isThresholdExceeded
                        ? 'text-[#ffb4ab]'
                        : isThresholdApproaching
                        ? 'text-[#fdd663]'
                        : 'text-[#81c995]'
                    }`}
                  >
                    {usagePct}%
                  </span>
                </div>
                <div className="h-3 w-full bg-[#282a2d] rounded-full overflow-hidden border border-[#444746] relative">
                  <div
                    className={`h-full transition-all duration-500 rounded-full ${
                      isThresholdExceeded
                        ? 'bg-[#ffb4ab]'
                        : isThresholdApproaching
                        ? 'bg-[#fdd663]'
                        : 'bg-[#81c995]'
                    }`}
                    style={{ width: `${Math.min(100, usagePct)}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-[#8e918f]">
                  <span>0 reqs (0%)</span>
                  <span>Warning Threshold ({warningSensitivity === 'strict' ? '75%' : warningSensitivity === 'proactive' ? '85%' : '95%'})</span>
                  <span>Limit ({dailyThreshold.toLocaleString()} reqs)</span>
                </div>
              </div>
            </div>

            {/* 2. Threshold Setting Form & Quick Presets */}
            <div className="p-4 rounded-2xl bg-[#1e2022] border border-[#383b3e] space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-[#282a2d]">
                <Shield className="w-4 h-4 text-[#a8c7fa]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                  Configure Daily API Threshold
                </h3>
              </div>

              <div className="space-y-4">
                {/* Input with Save Button */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  <div className="relative flex-1 w-full sm:w-auto">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-[#8e918f] block mb-1">
                      Target Request Ceiling (10 to 100,000 / day):
                    </label>
                    <input
                      type="number"
                      min={10}
                      max={100000}
                      step={50}
                      value={thresholdInputVal}
                      onChange={(e) => setThresholdInputVal(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#282a2d] border border-[#444746] focus:border-[#a8c7fa] text-white font-mono text-sm outline-hidden transition"
                      placeholder="e.g. 500"
                    />
                  </div>

                  <button
                    onClick={() => {
                      const num = parseInt(thresholdInputVal, 10);
                      if (!isNaN(num) && num >= 10) {
                        handleSaveThreshold(num);
                      }
                    }}
                    className="w-full sm:w-auto sm:mt-5 px-5 py-2.5 rounded-xl bg-[#a8c7fa] hover:bg-[#c2e7ff] text-[#003355] text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Daily Limit</span>
                  </button>
                </div>

                {/* Quick Presets */}
                <div>
                  <span className="text-[11px] text-[#8e918f] block mb-2 font-medium">
                    Quick Preset Thresholds:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { label: '100 / day (Testing)', value: 100 },
                      { label: '250 / day (Light)', value: 250 },
                      { label: '500 / day (Standard)', value: 500 },
                      { label: '1,000 / day (Recommended)', value: 1000 },
                      { label: '2,500 / day (Active)', value: 2500 },
                      { label: '5,000 / day (High)', value: 5000 },
                      { label: '10,000 / day (Max)', value: 10000 },
                    ].map((preset) => (
                      <button
                        key={preset.value}
                        onClick={() => handleSaveThreshold(preset.value)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer border ${
                          dailyThreshold === preset.value
                            ? 'bg-[#004a77] border-[#005b94] text-[#c2e7ff] font-bold shadow-xs'
                            : 'bg-[#282a2d] border-[#444746] text-[#c4c7c5] hover:border-[#a8c7fa] hover:text-white'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Warning Sensitivity Selection */}
                <div className="pt-2 border-t border-[#282a2d]">
                  <span className="text-[11px] text-[#8e918f] block mb-2 font-medium flex items-center gap-1.5">
                    <Bell className="w-3.5 h-3.5 text-[#fdd663]" />
                    Warning Banner Trigger Sensitivity:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {[
                      {
                        id: 'strict' as const,
                        name: 'Strict (75%)',
                        desc: 'Alerts at 75% usage to provide early headroom for critical workflows.',
                      },
                      {
                        id: 'proactive' as const,
                        name: 'Proactive (85% - Default)',
                        desc: 'Alerts at 85% capacity with ample time to optimize batch calls.',
                      },
                      {
                        id: 'standard' as const,
                        name: 'Standard (95%)',
                        desc: 'Only displays warning when very close to or breaching threshold.',
                      },
                    ].map((option) => (
                      <button
                        key={option.id}
                        onClick={() => {
                          setWarningSensitivity(option.id);
                          setIsBannerDismissed(false);
                        }}
                        className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                          warningSensitivity === option.id
                            ? 'bg-[#004a77]/40 border-[#005b94] text-[#c2e7ff]'
                            : 'bg-[#282a2d] border-[#444746] text-[#c4c7c5] hover:border-[#5e6260]'
                        }`}
                      >
                        <span className="text-xs font-bold block text-white">{option.name}</span>
                        <span className="text-[11px] text-[#8e918f] mt-1 block leading-snug">
                          {option.desc}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Traffic Burst & Alert Simulation Sandbox */}
            <div className="p-4 rounded-2xl bg-[#1e2022] border border-[#383b3e] space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-[#282a2d]">
                <Zap className="w-4 h-4 text-[#fdd663]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                  Telemetry & Alert Sandbox (Simulate Traffic Bursts)
                </h3>
              </div>
              <p className="text-xs text-[#c4c7c5]">
                Inject simulated API requests into the 24-hour telemetry log to verify chart responsiveness, quota calculations, and test warning banner triggering.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
                <button
                  onClick={() => handleSimulateBurst(25)}
                  className="p-3 rounded-xl bg-[#282a2d] hover:bg-[#333538] border border-[#444746] hover:border-[#a8c7fa] text-xs font-bold text-white transition flex flex-col items-center justify-center gap-1 cursor-pointer text-center"
                >
                  <span className="text-[#a8c7fa] font-mono text-sm">+25 Calls</span>
                  <span className="text-[10px] text-[#8e918f] font-normal">Normal Traffic</span>
                </button>

                <button
                  onClick={() => handleSimulateBurst(100)}
                  className="p-3 rounded-xl bg-[#282a2d] hover:bg-[#333538] border border-[#444746] hover:border-[#a8c7fa] text-xs font-bold text-white transition flex flex-col items-center justify-center gap-1 cursor-pointer text-center"
                >
                  <span className="text-[#fdd663] font-mono text-sm">+100 Calls</span>
                  <span className="text-[10px] text-[#8e918f] font-normal">Surge Traffic</span>
                </button>

                <button
                  onClick={() => {
                    const needed = Math.max(50, dailyThreshold - total24hCalls + 15);
                    handleSimulateBurst(needed);
                  }}
                  className="p-3 rounded-xl bg-[#3f191b] hover:bg-[#4f2022] border border-[#8a2a2f] text-xs font-bold text-[#ffb4ab] transition flex flex-col items-center justify-center gap-1 cursor-pointer text-center"
                >
                  <span className="font-mono text-sm text-[#ffb4ab]">Force Quota Breach</span>
                  <span className="text-[10px] text-[#ffb4ab]/80 font-normal">Test Alert Banner</span>
                </button>

                <button
                  onClick={handleResetTelemetry}
                  className="p-3 rounded-xl bg-[#282a2d] hover:bg-[#333538] border border-[#444746] text-xs font-bold text-[#c4c7c5] hover:text-white transition flex flex-col items-center justify-center gap-1 cursor-pointer text-center"
                >
                  <span className="flex items-center gap-1 text-[#c4c7c5]">
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset to 0
                  </span>
                  <span className="text-[10px] text-[#8e918f] font-normal">Clear Telemetry</span>
                </button>
              </div>
            </div>

            {/* 4. Google Cloud & Workspace API Quota Reference */}
            <div className="p-4 rounded-2xl bg-[#1e2022] border border-[#383b3e] space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#282a2d]">
                <div className="flex items-center gap-2">
                  <Cloud className="w-4 h-4 text-[#a8c7fa]" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                    Google Cloud & Workspace Default API Quotas
                  </h3>
                </div>

                <a
                  href="https://console.cloud.google.com/apis/dashboard"
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-[#a8c7fa] hover:text-white font-bold flex items-center gap-1 transition"
                >
                  <span>Open GCP Quotas</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#282a2d] border border-[#444746] space-y-1">
                  <div className="flex justify-between font-bold text-white">
                    <span>Google Drive API v3</span>
                    <span className="font-mono text-[#a8c7fa]">12,000 / min</span>
                  </div>
                  <p className="text-[11px] text-[#8e918f]">
                    Queries per minute per project (20,000 reqs per 100 seconds per user).
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-[#282a2d] border border-[#444746] space-y-1">
                  <div className="flex justify-between font-bold text-white">
                    <span>Gmail API v1</span>
                    <span className="font-mono text-[#a8c7fa]">250 units / sec</span>
                  </div>
                  <p className="text-[11px] text-[#8e918f]">
                    Quota units per user per second (1,000,000,000 quota units per day).
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-[#282a2d] border border-[#444746] space-y-1">
                  <div className="flex justify-between font-bold text-white">
                    <span>Google Calendar API v3</span>
                    <span className="font-mono text-[#a8c7fa]">1,000,000 / day</span>
                  </div>
                  <p className="text-[11px] text-[#8e918f]">
                    Queries per day per project (500 queries per 100 seconds per user).
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-[#282a2d] border border-[#444746] space-y-1">
                  <div className="flex justify-between font-bold text-white">
                    <span>Gemini 2.5 API</span>
                    <span className="font-mono text-[#a8c7fa]">15 RPM / 1,000 RPM</span>
                  </div>
                  <p className="text-[11px] text-[#8e918f]">
                    15 requests/min on Free Tier; up to 1,000 requests/min with Google Cloud Billing.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Explicit Confirmation / Approval Modal for Mutating Writes, Deactivation & Revoke */}
      {confirmModal && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          data-testid="explicit-approval-modal"
        >
          <div className="w-full max-w-md rounded-2xl bg-[#1e2022] border border-[#444746] shadow-2xl p-5 space-y-4">
            <div className="flex items-start gap-3">
              <div
                className={`p-2 rounded-xl shrink-0 ${
                  confirmModal.destructive
                    ? 'bg-[#3f191b] text-[#ffb4ab] border border-[#602528]'
                    : 'bg-[#004a77] text-[#c2e7ff] border border-[#1b6ca8]'
                }`}
              >
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-white">{confirmModal.title}</h3>
                <p className="text-xs text-[#c4c7c5] mt-1 leading-relaxed">{confirmModal.description}</p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#333538]">
              <button
                onClick={() => setConfirmModal(null)}
                disabled={isConfirmBusy}
                className="px-3.5 py-2 rounded-xl bg-[#282a2d] hover:bg-[#333538] text-xs font-semibold text-[#e2e2e6] cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  setIsConfirmBusy(true);
                  try {
                    await confirmModal.onConfirm();
                  } finally {
                    setIsConfirmBusy(false);
                    setConfirmModal(null);
                  }
                }}
                disabled={isConfirmBusy}
                data-testid="confirm-approval-button"
                className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-50 ${
                  confirmModal.destructive
                    ? 'bg-[#93000a] hover:bg-[#b3261e] text-white'
                    : 'bg-[#a8c7fa] hover:bg-[#c2d7f7] text-[#041e49]'
                }`}
              >
                {isConfirmBusy ? 'Processing…' : confirmModal.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Temporary Google Connection Progress Log Window */}
      {connectionProgress.isOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Google Connection Progress Log"
          data-testid="google-connection-progress-window"
        >
          <div className="w-full max-w-lg rounded-2xl bg-[#1e2022] border border-[#444746] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            {/* Window Header */}
            <div className="px-5 py-3.5 border-b border-[#333538] bg-[#16181a] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`p-2 rounded-xl border shrink-0 ${
                    connectionProgress.status === 'in_progress'
                      ? 'bg-[#004a77]/40 border-[#00609b] text-[#a8c7fa]'
                      : connectionProgress.status === 'succeeded'
                      ? 'bg-[#0f2e1b] border-[#1e6138] text-[#81c995]'
                      : connectionProgress.status === 'cancelled'
                      ? 'bg-[#302313] border-[#664400] text-[#ffd27a]'
                      : 'bg-[#3f191b] border-[#602528] text-[#ffb4ab]'
                  }`}
                >
                  {connectionProgress.status === 'in_progress' ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : connectionProgress.status === 'succeeded' ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : connectionProgress.status === 'cancelled' ? (
                    <AlertTriangle className="w-4 h-4" />
                  ) : (
                    <AlertCircle className="w-4 h-4" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-bold text-white truncate">
                      {connectionProgress.mode === 'reconnect'
                        ? 'Google Reconnection Log'
                        : connectionProgress.mode === 'grant_scopes'
                        ? 'Google Scope Authorization Log'
                        : connectionProgress.mode === 'refresh'
                        ? 'Google Session Refresh Log'
                        : 'Google Connection Progress'}
                    </h3>
                    <span
                      data-testid="connection-progress-status-badge"
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        connectionProgress.status === 'in_progress'
                          ? 'bg-[#004a77]/40 border-[#00609b] text-[#c2e7ff]'
                          : connectionProgress.status === 'succeeded'
                          ? 'bg-[#0f2e1b] border-[#1e6138] text-[#81c995]'
                          : connectionProgress.status === 'cancelled'
                          ? 'bg-[#302313] border-[#664400] text-[#ffd27a]'
                          : 'bg-[#3f191b] border-[#602528] text-[#ffb4ab]'
                      }`}
                    >
                      {connectionProgress.status === 'in_progress'
                        ? 'In Progress'
                        : connectionProgress.status === 'succeeded'
                        ? 'Succeeded'
                        : connectionProgress.status === 'cancelled'
                        ? 'Cancelled'
                        : 'Failed'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#8e918f] truncate font-mono mt-0.5">
                    {connectionProgress.accountEmail
                      ? `Account: ${connectionProgress.accountEmail}`
                      : connectionProgress.accountId
                      ? `Account ref: ${connectionProgress.accountId}`
                      : 'Active connection attempt'}
                    {connectionProgress.startedAt ? ` · Started ${connectionProgress.startedAt}` : ''}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => GoogleConnectionProgress.closeWindow()}
                disabled={connectionProgress.status === 'in_progress'}
                aria-label="Close connection progress log"
                title={
                  connectionProgress.status === 'in_progress'
                    ? 'Available once connection completes or cancels'
                    : 'Close connection progress window'
                }
                className="px-2.5 py-1 rounded-lg bg-[#282a2d] hover:bg-[#333538] border border-[#444746] text-xs font-semibold text-[#c4c7c5] hover:text-white transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                ✕
              </button>
            </div>

            {/* Ordered Live Steps */}
            <div className="p-4 overflow-y-auto space-y-2.5 flex-1 bg-[#111214]">
              {connectionProgress.steps.map((step, index) => {
                const isActive = step.status === 'active';
                const isCompleted = step.status === 'completed';
                const isError = step.status === 'error';
                const isCancelled = step.status === 'cancelled';
                const isSkipped = step.status === 'skipped';

                return (
                  <div
                    key={step.id}
                    data-testid={`connection-step-${step.id}`}
                    data-step-status={step.status}
                    className={`p-3 rounded-xl border transition ${
                      isActive
                        ? 'bg-[#004a77]/20 border-[#a8c7fa]/60'
                        : isError
                        ? 'bg-[#3f191b]/50 border-[#8a2a2f]'
                        : isCancelled
                        ? 'bg-[#302313]/50 border-[#664400]'
                        : isCompleted
                        ? 'bg-[#0f2e1b]/30 border-[#1e6138]/70'
                        : 'bg-[#1a1c1e] border-[#333538]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 shrink-0">
                        {isActive ? (
                          <RefreshCw className="w-4 h-4 text-[#a8c7fa] animate-spin" />
                        ) : isCompleted ? (
                          <CheckCircle2 className="w-4 h-4 text-[#81c995]" />
                        ) : isError ? (
                          <AlertCircle className="w-4 h-4 text-[#ffb4ab]" />
                        ) : isCancelled ? (
                          <AlertTriangle className="w-4 h-4 text-[#ffd27a]" />
                        ) : (
                          <span className="w-4 h-4 rounded-full border border-[#444746] text-[10px] font-mono text-[#8e918f] flex items-center justify-center">
                            {index + 1}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-xs font-bold ${
                              isError
                                ? 'text-[#ffb4ab]'
                                : isCancelled
                                ? 'text-[#ffd27a]'
                                : isCompleted
                                ? 'text-[#e2e2e6]'
                                : isActive
                                ? 'text-white'
                                : isSkipped
                                ? 'text-[#8e918f]'
                                : 'text-[#c4c7c5]'
                            }`}
                          >
                            {step.label}
                          </span>
                          <span className="text-[10px] font-mono text-[#8e918f] shrink-0">
                            {step.timestamp || (isSkipped ? 'Skipped' : isActive ? 'Active' : 'Pending')}
                          </span>
                        </div>
                        {step.detail && (
                          <p
                            className={`text-[11px] mt-1 leading-relaxed break-words ${
                              isError
                                ? 'text-[#ffb4ab]'
                                : isCancelled
                                ? 'text-[#ffd27a]'
                                : 'text-[#c4c7c5]'
                            }`}
                          >
                            {step.detail}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Confirmed Backend Services Summary (only populated on confirmed success) */}
              {connectionProgress.status === 'succeeded' && (
                <div
                  className="p-3 rounded-xl bg-[#1a1c1e] border border-[#333538] space-y-2"
                  data-testid="connection-confirmed-services"
                >
                  <div className="flex items-center justify-between text-[11px] font-bold text-[#e2e2e6]">
                    <span>Confirmed Available Services</span>
                    <span className="font-mono text-[#81c995]">
                      {connectionProgress.confirmedServices.length} confirmed
                    </span>
                  </div>
                  {connectionProgress.confirmedServices.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {connectionProgress.confirmedServices.map((svc) => (
                        <span
                          key={svc.serviceId}
                          className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#0f2e1b] border border-[#1e6138] text-[#81c995]"
                        >
                          {svc.serviceName} ({svc.connectionStatus})
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[11px] text-[#8e918f]">
                      No services reported operational by backend authority yet.
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-5 py-3 border-t border-[#333538] bg-[#16181a] flex items-center justify-between gap-3">
              <span className="text-[10px] text-[#8e918f]">
                {connectionProgress.status === 'in_progress'
                  ? 'Connection attempt active — tokens and secrets are never displayed.'
                  : `Attempt finished${connectionProgress.finishedAt ? ` at ${connectionProgress.finishedAt}` : ''}.`}
              </span>
              <button
                type="button"
                data-testid="close-connection-progress-btn"
                onClick={() => GoogleConnectionProgress.closeWindow()}
                disabled={connectionProgress.status === 'in_progress'}
                className="px-4 py-1.5 rounded-xl bg-[#004a77] hover:bg-[#005b94] text-[#c2e7ff] text-xs font-bold transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {connectionProgress.status === 'in_progress' ? 'Waiting…' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
