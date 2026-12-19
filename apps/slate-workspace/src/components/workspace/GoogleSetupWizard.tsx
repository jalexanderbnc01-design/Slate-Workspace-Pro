/**
 * GoogleSetupWizard.tsx
 * Comprehensive in-app connection assistant and Google Cloud setup guide.
 * Breaks down what Slate automates vs what requires one-time Google Cloud Console configuration.
 */

import React, { useState } from 'react';
import {
  ShieldCheck,
  Key,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Copy,
  Check,
  HelpCircle,
  Sparkles,
  ArrowRight,
  Info,
  Server,
  Lock,
  Layers,
  RefreshCw,
} from 'lucide-react';
import { GoogleOAuthManager, GoogleOAuthManagerService } from '../../services/GoogleOAuthManager';
import { PermissionManager, SERVICE_METADATA } from '../../services/PermissionManager';
import { GoogleAccountManager } from '../../services/GoogleAccountManager';
import { GoogleConnectionState, GoogleServiceId } from '../../types/slate';

interface GoogleSetupWizardProps {
  onClose: () => void;
}

export const GoogleSetupWizard: React.FC<GoogleSetupWizardProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<'status' | 'cloud-guide' | 'client-id' | 'scopes'>('status');
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [inputClientId, setInputClientId] = useState(GoogleOAuthManager.getClientId());
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [connState, setConnState] = useState<GoogleConnectionState>(PermissionManager.getConnectionState());
  const [isConnectingAll, setIsConnectingAll] = useState(false);

  React.useEffect(() => {
    return PermissionManager.subscribeConnection((state) => {
      setConnState(state);
    });
  }, []);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2500);
  };

  const handleSaveClientId = (e: React.FormEvent) => {
    e.preventDefault();
    GoogleOAuthManager.setClientId(inputClientId);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleConnectFullAccount = async () => {
    setIsConnectingAll(true);
    try {
      await GoogleAccountManager.connectGoogleAccount(GoogleOAuthManagerService.DEFAULT_SCOPES);
    } finally {
      setIsConnectingAll(false);
    }
  };

  const originUrl = typeof window !== 'undefined' ? window.location.origin : 'https://slate.local';

  return (
    <div id="google-setup-wizard-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-3xl bg-[#1a1c1e] border border-[#444746] rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#444746] flex items-center justify-between bg-[#1e2022]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-2xl bg-[#a8c7fa]/10 text-[#a8c7fa]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Google Integration & Account Hub</h2>
              <p className="text-[11px] text-[#c4c7c5]">Self-contained OAuth flow, service permissions & setup verification</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-full bg-[#282a2d] hover:bg-[#444746] text-[#e2e2e6] text-xs font-semibold transition cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center px-6 border-b border-[#444746] bg-[#141517] overflow-x-auto gap-2 py-2">
          <button
            onClick={() => setActiveTab('status')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer shrink-0 ${
              activeTab === 'status'
                ? 'bg-[#004a77] text-[#c2e7ff] font-semibold'
                : 'text-[#c4c7c5] hover:bg-[#282a2d] hover:text-white'
            }`}
          >
            Connection Status
          </button>
          <button
            onClick={() => setActiveTab('cloud-guide')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer shrink-0 ${
              activeTab === 'cloud-guide'
                ? 'bg-[#004a77] text-[#c2e7ff] font-semibold'
                : 'text-[#c4c7c5] hover:bg-[#282a2d] hover:text-white'
            }`}
          >
            Google Cloud Setup (What's Automated)
          </button>
          <button
            onClick={() => setActiveTab('client-id')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer shrink-0 ${
              activeTab === 'client-id'
                ? 'bg-[#004a77] text-[#c2e7ff] font-semibold'
                : 'text-[#c4c7c5] hover:bg-[#282a2d] hover:text-white'
            }`}
          >
            OAuth Client Credentials
          </button>
          <button
            onClick={() => setActiveTab('scopes')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer shrink-0 ${
              activeTab === 'scopes'
                ? 'bg-[#004a77] text-[#c2e7ff] font-semibold'
                : 'text-[#c4c7c5] hover:bg-[#282a2d] hover:text-white'
            }`}
          >
            Service Permissions Matrix
          </button>
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* TAB 1: STATUS */}
          {activeTab === 'status' && (
            <div className="space-y-6">
              {/* Main Account Banner */}
              <div className="p-5 rounded-2xl bg-[#282a2d] border border-[#444746] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  {connState.account.picture ? (
                    <img
                      src={connState.account.picture}
                      alt="Account Avatar"
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-full border border-[#444746]"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-[#1a1c1e] border border-[#444746] flex items-center justify-center text-[#a8c7fa] font-bold text-sm">
                      {connState.account.name ? connState.account.name[0] : 'G'}
                    </div>
                  )}
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      {connState.account.name || 'Google Account'}
                    </h3>
                    <p className="text-xs text-[#c4c7c5]">
                      {connState.account.email || 'No personal account connected'}
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          connState.account.authenticated
                            ? 'bg-[#1e2a1d] text-[#b4ff98] border border-[#2d4d2b]'
                            : connState.isDemoMode
                            ? 'bg-[#332a18] text-[#ffd27a] border border-[#52431f]'
                            : 'bg-[#2d2f31] text-[#c4c7c5]'
                        }`}
                      >
                        {connState.account.authenticated
                          ? 'OAuth Active'
                          : connState.isDemoMode
                          ? 'Demo Mode'
                          : 'Local Sandbox'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {!connState.account.authenticated ? (
                    <button
                      onClick={handleConnectFullAccount}
                      disabled={isConnectingAll}
                      className="px-4 py-2.5 rounded-full bg-[#a8c7fa] hover:bg-[#c2e7ff] text-[#041e49] text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow disabled:opacity-50"
                    >
                      {isConnectingAll ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Connecting...</span>
                        </>
                      ) : (
                        <>
                          <span>Connect Google Account</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  ) : (
                    <button
                      onClick={() => GoogleAccountManager.disconnect()}
                      className="px-4 py-2 rounded-full bg-[#370b0b] hover:bg-[#601410] text-[#f2b8b5] text-xs font-semibold transition cursor-pointer"
                    >
                      Disconnect Account
                    </button>
                  )}
                </div>
              </div>

              {/* Service Grid Status */}
              <div>
                <h4 className="text-xs font-bold text-[#c4c7c5] uppercase tracking-wider mb-3">
                  Google Services Status
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(Object.keys(connState.services) as GoogleServiceId[]).map((key) => {
                    const svc = connState.services[key];
                    return (
                      <div
                        key={key}
                        className="p-4 rounded-2xl bg-[#141517] border border-[#444746] flex items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white">{svc.name}</span>
                            <span
                              className={`w-2 h-2 rounded-full ${
                                svc.authorized ? 'bg-[#b4ff98]' : 'bg-[#8e918f]'
                              }`}
                            />
                          </div>
                          <p className="text-[11px] text-[#c4c7c5] mt-0.5 line-clamp-1">
                            {svc.description}
                          </p>
                        </div>

                        <div>
                          {svc.authorized ? (
                            <span className="text-[11px] font-bold text-[#b4ff98] flex items-center gap-1 bg-[#1e2a1d] px-2.5 py-1 rounded-full border border-[#2d4d2b]">
                              <CheckCircle2 className="w-3 h-3" /> Ready
                            </span>
                          ) : (
                            <button
                              onClick={() => PermissionManager.requestServicePermission(key)}
                              className="text-[11px] font-bold text-[#a8c7fa] hover:text-white bg-[#004a77] hover:bg-[#005a92] px-3 py-1 rounded-full transition cursor-pointer"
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

          {/* TAB 2: GOOGLE CLOUD GUIDE */}
          {activeTab === 'cloud-guide' && (
            <div className="space-y-6">
              <div className="p-4 rounded-2xl bg-[#003355]/40 border border-[#004a77] text-xs text-[#c2e7ff] leading-relaxed">
                <strong className="font-semibold block mb-1">Architecture & Automation Breakdown:</strong>
                Google's OAuth 2.0 security policies strictly require a registered <strong>OAuth 2.0 Web Client</strong> in Google Cloud Console. Here is what Slate handles for you inside the app versus what happens in the console:
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* What Slate Automates */}
                <div className="p-5 rounded-2xl bg-[#141517] border border-[#2d4d2b] space-y-3">
                  <div className="flex items-center gap-2 text-[#b4ff98] font-bold text-xs">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Automated Inside Slate Workspace</span>
                  </div>
                  <ul className="space-y-2 text-xs text-[#c4c7c5]">
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#b4ff98] mt-1.5 shrink-0" />
                      <span><strong>Google Identity Services Client</strong> initialized dynamically with PKCE tokens</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#b4ff98] mt-1.5 shrink-0" />
                      <span><strong>Incremental Scope Requests:</strong> Granting Drive only prompts for Drive scopes</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#b4ff98] mt-1.5 shrink-0" />
                      <span><strong>Client-Side Token Lifecycle:</strong> Automatic expiration monitoring and silent refresh</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#b4ff98] mt-1.5 shrink-0" />
                      <span><strong>Unified API Dispatcher:</strong> Direct authenticated REST requests to Gmail, Calendar, Drive & People APIs</span>
                    </li>
                  </ul>
                </div>

                {/* What Google Cloud Console Owns */}
                <div className="p-5 rounded-2xl bg-[#141517] border border-[#52431f] space-y-3">
                  <div className="flex items-center gap-2 text-[#ffd27a] font-bold text-xs">
                    <ShieldCheck className="w-4 h-4" />
                    <span>One-Time Google Cloud Configuration</span>
                  </div>
                  <ul className="space-y-2 text-xs text-[#c4c7c5]">
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#ffd27a] mt-1.5 shrink-0" />
                      <span><strong>Create OAuth Client ID</strong> (Web Application type)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#ffd27a] mt-1.5 shrink-0" />
                      <span><strong>Add Authorized JavaScript Origin:</strong> Must match this app domain</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#ffd27a] mt-1.5 shrink-0" />
                      <span><strong>Enable Google APIs</strong> (Gmail API, Calendar API, Drive API, People API)</span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Step by step guide */}
              <div className="p-5 rounded-2xl bg-[#282a2d] border border-[#444746] space-y-4">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                  Quick 3-Step Setup in Google Cloud Console
                </h4>

                <div className="space-y-3 text-xs text-[#c4c7c5]">
                  <div className="p-3 rounded-xl bg-[#1a1c1e] border border-[#444746]">
                    <div className="font-semibold text-white mb-1">1. Authorized JavaScript Origin to copy:</div>
                    <div className="flex items-center justify-between gap-2 bg-[#111214] p-2 rounded-lg font-mono text-[11px] text-[#a8c7fa]">
                      <span className="truncate">{originUrl}</span>
                      <button
                        onClick={() => copyToClipboard(originUrl, 'origin')}
                        className="p-1 rounded hover:bg-[#282a2d] text-[#c4c7c5] hover:text-white transition cursor-pointer shrink-0"
                      >
                        {copiedText === 'origin' ? <Check className="w-3.5 h-3.5 text-[#b4ff98]" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-[#1a1c1e] border border-[#444746]">
                    <div className="font-semibold text-white mb-1">2. Enable Google APIs in Library:</div>
                    <div className="text-[11px] text-[#c4c7c5]">
                      Enable: <code>Gmail API</code>, <code>Google Calendar API</code>, <code>Google Drive API</code>, <code>People API</code>, <code>Tasks API</code>.
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-[#1a1c1e] border border-[#444746]">
                    <div className="font-semibold text-white mb-1">3. Paste your OAuth Client ID into Slate:</div>
                    <div className="text-[11px] text-[#c4c7c5]">
                      Switch to the <strong>OAuth Client Credentials</strong> tab above and paste your <code>*.apps.googleusercontent.com</code> Client ID.
                    </div>
                  </div>
                </div>

                {/* Google Unverified App screen explanation */}
                <div className="p-4 rounded-2xl bg-[#332211] border border-[#664400] text-xs space-y-2">
                  <div className="flex items-center gap-2 text-[#ffd27a] font-bold">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Handling the "Google hasn't verified this app" prompt</span>
                  </div>
                  <p className="text-[11px] text-[#ffdcb2] leading-relaxed">
                    When testing in development, Google shows an unverified app screen because the project is in testing mode. You can proceed safely in 2 clicks:
                  </p>
                  <ol className="list-decimal list-inside space-y-1 text-[11px] text-[#ffdcb2]/90 font-medium pl-1">
                    <li>Click <strong>Advanced</strong> in the bottom-left corner of the Google sign-in window.</li>
                    <li>Click <strong>Go to {originUrl.replace('https://', '')} (unsafe)</strong>.</li>
                    <li>Review requested permissions and click <strong>Continue / Allow</strong>.</li>
                  </ol>
                  <p className="text-[10px] text-[#c4c7c5] pt-1 border-t border-[#664400]">
                    To skip this warning permanently, add your email address to <strong>Test Users</strong> under Google Cloud Console → APIs & Services → OAuth Consent Screen.
                  </p>
                </div>

                <a
                  href="https://console.cloud.google.com/apis/credentials"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs font-bold text-[#a8c7fa] hover:underline pt-2 cursor-pointer"
                >
                  <span>Open Google Cloud Credentials Console</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}

          {/* TAB 3: CLIENT ID */}
          {activeTab === 'client-id' && (
            <div className="space-y-6">
              <form onSubmit={handleSaveClientId} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-white mb-1.5">
                    Google OAuth 2.0 Web Client ID
                  </label>
                  <p className="text-xs text-[#c4c7c5] mb-3">
                    Configured Client ID used by Google Identity Services to open the account authorization popup.
                  </p>
                  <input
                    type="text"
                    value={inputClientId}
                    onChange={(e) => setInputClientId(e.target.value)}
                    placeholder="1234567890-abcdefg.apps.googleusercontent.com"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#141517] border border-[#444746] focus:border-[#a8c7fa] text-xs font-mono text-white placeholder-[#8e918f] focus:outline-none"
                  />
                </div>

                {saveSuccess && (
                  <div className="p-3 rounded-xl bg-[#1e2a1d] text-[#b4ff98] border border-[#2d4d2b] text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Client ID updated successfully and saved in local app settings.</span>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-full bg-[#a8c7fa] hover:bg-[#c2e7ff] text-[#041e49] text-xs font-bold transition cursor-pointer shadow"
                  >
                    Save Client ID
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setInputClientId('1087377485225-ri4da2ud8d7s695garc7ihoc9147a2c0.apps.googleusercontent.com');
                    }}
                    className="text-xs text-[#8e918f] hover:text-[#c4c7c5] hover:underline cursor-pointer"
                  >
                    Reset to Default Provisioned Client
                  </button>
                </div>
              </form>

              <div className="p-4 rounded-2xl bg-[#282a2d] border border-[#444746] text-xs text-[#c4c7c5] space-y-2">
                <div className="font-bold text-white flex items-center gap-2">
                  <Lock className="w-3.5 h-3.5 text-[#a8c7fa]" />
                  <span>Security & Storage Policy</span>
                </div>
                <p>
                  Slate Workspace operates as a pure client-side application. No client secrets are required for OAuth Implicit/PKCE Token Clients. Tokens are kept in session memory and cleared on logout.
                </p>
              </div>
            </div>
          )}

          {/* TAB 4: SCOPES MATRIX */}
          {activeTab === 'scopes' && (
            <div className="space-y-4">
              <div className="text-xs text-[#c4c7c5]">
                Slate requests only the minimum read and write permissions needed for each individual Google Workspace feature:
              </div>

              <div className="divide-y divide-[#444746] rounded-2xl border border-[#444746] bg-[#141517] overflow-hidden">
                {(Object.keys(connState.services) as GoogleServiceId[]).map((key) => {
                  const svc = connState.services[key];
                  return (
                    <div key={key} className="p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white">{svc.name}</span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            svc.authorized
                              ? 'bg-[#1e2a1d] text-[#b4ff98] border border-[#2d4d2b]'
                              : 'bg-[#2d2f31] text-[#c4c7c5]'
                          }`}
                        >
                          {svc.authorized ? 'Authorized' : 'Permission Required'}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#c4c7c5]">{svc.description}</p>
                      <div className="flex flex-wrap gap-1 pt-1">
                        {svc.scopes.map((s) => (
                          <span
                            key={s}
                            className="px-2 py-0.5 rounded bg-[#282a2d] text-[10px] font-mono text-[#a8c7fa] border border-[#444746]"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
