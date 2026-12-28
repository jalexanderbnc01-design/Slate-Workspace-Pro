/**
 * googleApisData.ts
 * Comprehensive catalog of Google APIs, OAuth Scopes, Endpoints, and Interactive Testing Presets.
 */

export interface GoogleApiEndpoint {
  name: string;
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  url: string;
  description: string;
  scopeNeeded?: string;
  headers?: Record<string, string>;
  sampleBody?: string;
}

export interface GoogleApiItem {
  id: string;
  name: string;
  category: 'workspace' | 'ai' | 'cloud' | 'maps' | 'media' | 'identity' | 'analytics';
  version: string;
  description: string;
  authType: 'oauth' | 'api_key' | 'oauth_or_key' | 'service_account';
  primaryScope?: string;
  scopes: string[];
  docsUrl: string;
  consoleUrl: string;
  isWorkspaceCore?: boolean;
  endpoints: GoogleApiEndpoint[];
}

export const GOOGLE_API_CATEGORIES = [
  { id: 'all', label: 'All Google APIs', icon: 'Layers' },
  { id: 'workspace', label: 'Google Workspace', icon: 'Briefcase' },
  { id: 'ai', label: 'Gemini & AI / ML', icon: 'Sparkles' },
  { id: 'cloud', label: 'Cloud & Databases', icon: 'Cloud' },
  { id: 'maps', label: 'Google Maps Platform', icon: 'MapPin' },
  { id: 'media', label: 'YouTube & Media', icon: 'Video' },
  { id: 'identity', label: 'Identity & Auth', icon: 'ShieldCheck' },
  { id: 'analytics', label: 'Search & Analytics', icon: 'BarChart3' },
] as const;

export const GOOGLE_APIS_CATALOG: GoogleApiItem[] = [
  // ─── 1. GOOGLE WORKSPACE ──────────────────────────────────────────
  {
    id: 'drive',
    name: 'Google Drive API',
    category: 'workspace',
    version: 'v3',
    description: 'Access files, folders, permissions, revisions, and storage quotas in Google Drive.',
    authType: 'oauth',
    primaryScope: 'https://www.googleapis.com/auth/drive.readonly',
    scopes: [
      'https://www.googleapis.com/auth/drive.readonly',
      'https://www.googleapis.com/auth/drive.file',
      'https://www.googleapis.com/auth/drive',
    ],
    docsUrl: 'https://developers.google.com/drive/api/reference/rest/v3',
    consoleUrl: 'https://console.cloud.google.com/apis/library/drive.googleapis.com',
    isWorkspaceCore: true,
    endpoints: [
      {
        name: 'List Files & Folders',
        method: 'GET',
        url: 'https://www.googleapis.com/drive/v3/files?pageSize=10&fields=nextPageToken,files(id,name,mimeType,modifiedTime,size,webViewLink,iconLink)',
        description: 'Retrieves up to 10 files from the authenticated user Drive.',
        scopeNeeded: 'https://www.googleapis.com/auth/drive.readonly',
      },
      {
        name: 'Get Storage Quota (About)',
        method: 'GET',
        url: 'https://www.googleapis.com/drive/v3/about?fields=user,storageQuota',
        description: 'Get user details and storage quota usage (bytes used / limit).',
        scopeNeeded: 'https://www.googleapis.com/auth/drive.readonly',
      },
    ],
  },
  {
    id: 'gmail',
    name: 'Gmail API',
    category: 'workspace',
    version: 'v1',
    description: 'Read, send, draft, label, search messages, and manage mail settings.',
    authType: 'oauth',
    primaryScope: 'https://www.googleapis.com/auth/gmail.readonly',
    scopes: [
      'https://www.googleapis.com/auth/gmail.readonly',
      'https://www.googleapis.com/auth/gmail.send',
      'https://www.googleapis.com/auth/gmail.modify',
    ],
    docsUrl: 'https://developers.google.com/gmail/api/reference/rest',
    consoleUrl: 'https://console.cloud.google.com/apis/library/gmail.googleapis.com',
    isWorkspaceCore: true,
    endpoints: [
      {
        name: 'Get Mail Profile & Messages Count',
        method: 'GET',
        url: 'https://gmail.googleapis.com/gmail/v1/users/me/profile',
        description: 'Gets current email address, total messages, and historyId.',
        scopeNeeded: 'https://www.googleapis.com/auth/gmail.readonly',
      },
      {
        name: 'List Recent Messages',
        method: 'GET',
        url: 'https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=10',
        description: 'Lists IDs and thread IDs of the latest 10 emails in user mailbox.',
        scopeNeeded: 'https://www.googleapis.com/auth/gmail.readonly',
      },
      {
        name: 'List Mail Labels',
        method: 'GET',
        url: 'https://gmail.googleapis.com/gmail/v1/users/me/labels',
        description: 'Lists all system and user created Gmail labels and badges.',
        scopeNeeded: 'https://www.googleapis.com/auth/gmail.readonly',
      },
    ],
  },
  {
    id: 'calendar',
    name: 'Google Calendar API',
    category: 'workspace',
    version: 'v3',
    description: 'Find, create, update, and delete calendar events, reminders, and schedules.',
    authType: 'oauth',
    primaryScope: 'https://www.googleapis.com/auth/calendar.readonly',
    scopes: [
      'https://www.googleapis.com/auth/calendar.readonly',
      'https://www.googleapis.com/auth/calendar.events',
      'https://www.googleapis.com/auth/calendar',
    ],
    docsUrl: 'https://developers.google.com/calendar/api/v3/reference',
    consoleUrl: 'https://console.cloud.google.com/apis/library/calendar-json.googleapis.com',
    isWorkspaceCore: true,
    endpoints: [
      {
        name: 'List Primary Calendar Events',
        method: 'GET',
        url: 'https://www.googleapis.com/calendar/v3/calendars/primary/events?maxResults=10&singleEvents=true&orderBy=startTime',
        description: 'Fetches upcoming events scheduled on the primary calendar.',
        scopeNeeded: 'https://www.googleapis.com/auth/calendar.readonly',
      },
      {
        name: 'List All User Calendars',
        method: 'GET',
        url: 'https://www.googleapis.com/calendar/v3/users/me/calendarList',
        description: 'Lists all calendars accessible by the user with colors and permissions.',
        scopeNeeded: 'https://www.googleapis.com/auth/calendar.readonly',
      },
    ],
  },
  {
    id: 'tasks',
    name: 'Google Tasks API',
    category: 'workspace',
    version: 'v1',
    description: 'Manage personal and team task lists, due dates, and completion status.',
    authType: 'oauth',
    primaryScope: 'https://www.googleapis.com/auth/tasks.readonly',
    scopes: [
      'https://www.googleapis.com/auth/tasks.readonly',
      'https://www.googleapis.com/auth/tasks',
    ],
    docsUrl: 'https://developers.google.com/tasks/reference/rest',
    consoleUrl: 'https://console.cloud.google.com/apis/library/tasks.googleapis.com',
    isWorkspaceCore: true,
    endpoints: [
      {
        name: 'List Task Lists',
        method: 'GET',
        url: 'https://tasks.googleapis.com/tasks/v1/users/@me/lists',
        description: 'Retrieves all task lists created in Google Tasks.',
        scopeNeeded: 'https://www.googleapis.com/auth/tasks.readonly',
      },
      {
        name: 'List Tasks in Default List',
        method: 'GET',
        url: 'https://tasks.googleapis.com/tasks/v1/lists/@default/tasks?maxResults=15',
        description: 'Retrieves active and completed items from the primary task list.',
        scopeNeeded: 'https://www.googleapis.com/auth/tasks.readonly',
      },
    ],
  },
  {
    id: 'people',
    name: 'Google People / Contacts API',
    category: 'workspace',
    version: 'v1',
    description: 'Read and update contacts, contact groups, phone numbers, and profile data.',
    authType: 'oauth',
    primaryScope: 'https://www.googleapis.com/auth/contacts.readonly',
    scopes: [
      'https://www.googleapis.com/auth/contacts.readonly',
      'https://www.googleapis.com/auth/contacts',
    ],
    docsUrl: 'https://developers.google.com/people/api/rest/v1/people',
    consoleUrl: 'https://console.cloud.google.com/apis/library/people.googleapis.com',
    isWorkspaceCore: true,
    endpoints: [
      {
        name: 'Get Current User Profile Fields',
        method: 'GET',
        url: 'https://people.googleapis.com/v1/people/me?personFields=names,emailAddresses,photos,metadata',
        description: 'Retrieves verified profile details and avatar for current user.',
        scopeNeeded: 'https://www.googleapis.com/auth/userinfo.profile',
      },
      {
        name: 'List User Contacts',
        method: 'GET',
        url: 'https://people.googleapis.com/v1/people/me/connections?pageSize=10&personFields=names,emailAddresses,phoneNumbers,photos',
        description: 'Retrieves list of address book contacts.',
        scopeNeeded: 'https://www.googleapis.com/auth/contacts.readonly',
      },
    ],
  },
  {
    id: 'docs',
    name: 'Google Docs API',
    category: 'workspace',
    version: 'v1',
    description: 'Read document content, parse paragraphs, and apply batch updates programmatically.',
    authType: 'oauth',
    primaryScope: 'https://www.googleapis.com/auth/documents.readonly',
    scopes: [
      'https://www.googleapis.com/auth/documents.readonly',
      'https://www.googleapis.com/auth/documents',
    ],
    docsUrl: 'https://developers.google.com/docs/api/reference/rest/v1/documents',
    consoleUrl: 'https://console.cloud.google.com/apis/library/docs.googleapis.com',
    isWorkspaceCore: true,
    endpoints: [
      {
        name: 'Search Google Docs in Drive',
        method: 'GET',
        url: 'https://www.googleapis.com/drive/v3/files?q=mimeType%3D%27application%2Fvnd.google-apps.document%27&pageSize=10&fields=files(id,name,modifiedTime,webViewLink)',
        description: 'Queries Drive for all Google Docs documents.',
        scopeNeeded: 'https://www.googleapis.com/auth/drive.readonly',
      },
    ],
  },
  {
    id: 'sheets',
    name: 'Google Sheets API',
    category: 'workspace',
    version: 'v4',
    description: 'Read and write cell data, formulas, compute ranges, and modify spreadsheet metadata.',
    authType: 'oauth',
    primaryScope: 'https://www.googleapis.com/auth/spreadsheets.readonly',
    scopes: [
      'https://www.googleapis.com/auth/spreadsheets.readonly',
      'https://www.googleapis.com/auth/spreadsheets',
    ],
    docsUrl: 'https://developers.google.com/sheets/api/reference/rest',
    consoleUrl: 'https://console.cloud.google.com/apis/library/sheets.googleapis.com',
    isWorkspaceCore: true,
    endpoints: [
      {
        name: 'Search Google Sheets in Drive',
        method: 'GET',
        url: 'https://www.googleapis.com/drive/v3/files?q=mimeType%3D%27application%2Fvnd.google-apps.spreadsheet%27&pageSize=10&fields=files(id,name,modifiedTime,webViewLink)',
        description: 'Queries Drive for all Google Spreadsheets files.',
        scopeNeeded: 'https://www.googleapis.com/auth/drive.readonly',
      },
    ],
  },
  {
    id: 'slides',
    name: 'Google Slides API',
    category: 'workspace',
    version: 'v1',
    description: 'Create and edit presentations, slides, shapes, animations, and speaker notes.',
    authType: 'oauth',
    primaryScope: 'https://www.googleapis.com/auth/presentations.readonly',
    scopes: [
      'https://www.googleapis.com/auth/presentations.readonly',
      'https://www.googleapis.com/auth/presentations',
    ],
    docsUrl: 'https://developers.google.com/slides/api/reference/rest',
    consoleUrl: 'https://console.cloud.google.com/apis/library/slides.googleapis.com',
    endpoints: [
      {
        name: 'Search Google Slides in Drive',
        method: 'GET',
        url: 'https://www.googleapis.com/drive/v3/files?q=mimeType%3D%27application%2Fvnd.google-apps.presentation%27&pageSize=10&fields=files(id,name,modifiedTime,webViewLink)',
        description: 'Queries Drive for all Google Presentation decks.',
        scopeNeeded: 'https://www.googleapis.com/auth/drive.readonly',
      },
    ],
  },
  {
    id: 'meet',
    name: 'Google Meet API',
    category: 'workspace',
    version: 'v2',
    description: 'Read meeting spaces and conference records or create new Meet spaces. Interview links and notes stay inside Interview Workspace only.',
    authType: 'oauth',
    primaryScope: 'https://www.googleapis.com/auth/meetings.space.readonly',
    scopes: [
      'https://www.googleapis.com/auth/meetings.space.readonly',
      'https://www.googleapis.com/auth/meetings.space.created',
    ],
    docsUrl: 'https://developers.google.com/meet/api/reference/rest',
    consoleUrl: 'https://console.cloud.google.com/apis/library/meet.googleapis.com',
    isWorkspaceCore: true,
    endpoints: [
      {
        name: 'Create Meeting Space',
        method: 'POST',
        url: 'https://meet.googleapis.com/v2/spaces',
        description: 'Creates a new Google Meet space (requires explicit approval).',
        scopeNeeded: 'https://www.googleapis.com/auth/meetings.space.created',
        sampleBody: '{}',
      },
      {
        name: 'Get Meeting Space',
        method: 'GET',
        url: 'https://meet.googleapis.com/v2/spaces/{spaceId}',
        description: 'Reads metadata and join URI for an existing Meet space.',
        scopeNeeded: 'https://www.googleapis.com/auth/meetings.space.readonly',
      },
      {
        name: 'List Conference Records',
        method: 'GET',
        url: 'https://meet.googleapis.com/v2/conferenceRecords?pageSize=10',
        description: 'Lists recent conference records accessible to the signed-in account.',
        scopeNeeded: 'https://www.googleapis.com/auth/meetings.space.readonly',
      },
    ],
  },
  {
    id: 'forms',
    name: 'Google Forms API',
    category: 'workspace',
    version: 'v1',
    description: 'Read form schemas, questions, quizzes, and retrieve submitted user responses.',
    authType: 'oauth',
    primaryScope: 'https://www.googleapis.com/auth/forms.responses.readonly',
    scopes: [
      'https://www.googleapis.com/auth/forms.body.readonly',
      'https://www.googleapis.com/auth/forms.responses.readonly',
    ],
    docsUrl: 'https://developers.google.com/forms/api/reference/rest',
    consoleUrl: 'https://console.cloud.google.com/apis/library/forms.googleapis.com',
    endpoints: [
      {
        name: 'Search Google Forms in Drive',
        method: 'GET',
        url: 'https://www.googleapis.com/drive/v3/files?q=mimeType%3D%27application%2Fvnd.google-apps.form%27&pageSize=10&fields=files(id,name,modifiedTime,webViewLink)',
        description: 'Queries Drive for all Google Forms.',
        scopeNeeded: 'https://www.googleapis.com/auth/drive.readonly',
      },
    ],
  },

  // ─── 2. AI & MACHINE LEARNING ──────────────────────────────────────
  {
    id: 'gemini',
    name: 'Google Gemini API',
    category: 'ai',
    version: 'v1beta',
    description: 'Multimodal generative AI SDK for text, vision, code generation, reasoning, and streaming.',
    authType: 'oauth_or_key',
    scopes: ['https://www.googleapis.com/auth/cloud-platform'],
    docsUrl: 'https://ai.google.dev/gemini-api/docs',
    consoleUrl: 'https://console.cloud.google.com/apis/library/generativelanguage.googleapis.com',
    endpoints: [
      {
        name: 'List Available Gemini Models',
        method: 'GET',
        url: 'https://generativelanguage.googleapis.com/v1beta/models',
        description: 'Lists all available Google Gemini base models and supported methods.',
      },
    ],
  },
  {
    id: 'vertexai',
    name: 'Vertex AI API',
    category: 'ai',
    version: 'v1',
    description: 'Enterprise AI platform for training, tuning, serving custom models and vector search.',
    authType: 'oauth',
    scopes: ['https://www.googleapis.com/auth/cloud-platform'],
    docsUrl: 'https://cloud.google.com/vertex-ai/docs/reference/rest',
    consoleUrl: 'https://console.cloud.google.com/apis/library/aiplatform.googleapis.com',
    endpoints: [
      {
        name: 'Vertex AI Status Ping',
        method: 'GET',
        url: 'https://aiplatform.googleapis.com/v1/projects',
        description: 'Inspect Vertex AI project configurations.',
        scopeNeeded: 'https://www.googleapis.com/auth/cloud-platform',
      },
    ],
  },
  {
    id: 'vision',
    name: 'Cloud Vision API',
    category: 'ai',
    version: 'v1',
    description: 'Extract text via OCR, detect faces, labels, landmarks, objects, and explicit content in images.',
    authType: 'oauth_or_key',
    scopes: ['https://www.googleapis.com/auth/cloud-platform'],
    docsUrl: 'https://cloud.google.com/vision/docs/reference/rest',
    consoleUrl: 'https://console.cloud.google.com/apis/library/vision.googleapis.com',
    endpoints: [
      {
        name: 'Vision API Annotate Reference',
        method: 'POST',
        url: 'https://vision.googleapis.com/v1/images:annotate',
        description: 'Runs image detection features on encoded image data.',
        sampleBody: JSON.stringify({ requests: [{ image: { source: { imageUri: 'https://picsum.photos/200' } }, features: [{ type: 'LABEL_DETECTION', maxResults: 5 }] }] }, null, 2),
      },
    ],
  },
  {
    id: 'translate',
    name: 'Cloud Translation API',
    category: 'ai',
    version: 'v3',
    description: 'Translate text between 100+ languages dynamically with neural machine translation.',
    authType: 'oauth_or_key',
    scopes: ['https://www.googleapis.com/auth/cloud-platform'],
    docsUrl: 'https://cloud.google.com/translate/docs/reference/rest',
    consoleUrl: 'https://console.cloud.google.com/apis/library/translate.googleapis.com',
    endpoints: [
      {
        name: 'List Supported Languages',
        method: 'GET',
        url: 'https://translation.googleapis.com/language/translate/v2/languages?target=en',
        description: 'Lists all languages supported by Google Neural Translation.',
      },
    ],
  },

  // ─── 3. CLOUD INFRASTRUCTURE & STORAGE ────────────────────────────
  {
    id: 'storage',
    name: 'Cloud Storage API (GCS)',
    category: 'cloud',
    version: 'v1',
    description: 'Object storage for unstructured data, file archives, assets, and backups.',
    authType: 'oauth',
    scopes: ['https://www.googleapis.com/auth/devstorage.read_only', 'https://www.googleapis.com/auth/cloud-platform'],
    docsUrl: 'https://cloud.google.com/storage/docs/json_api',
    consoleUrl: 'https://console.cloud.google.com/apis/library/storage.googleapis.com',
    endpoints: [
      {
        name: 'List Cloud Storage Buckets (Current Project)',
        method: 'GET',
        url: 'https://storage.googleapis.com/storage/v1/b?project=',
        description: 'Lists all GCS buckets in the specified Google Cloud Project.',
        scopeNeeded: 'https://www.googleapis.com/auth/devstorage.read_only',
      },
    ],
  },
  {
    id: 'firestore',
    name: 'Cloud Firestore API',
    category: 'cloud',
    version: 'v1',
    description: 'NoSQL document database built for automatic scaling, high performance, and real-time listeners.',
    authType: 'oauth',
    scopes: ['https://www.googleapis.com/auth/datastore', 'https://www.googleapis.com/auth/cloud-platform'],
    docsUrl: 'https://firebase.google.com/docs/firestore/reference/rest',
    consoleUrl: 'https://console.cloud.google.com/apis/library/firestore.googleapis.com',
    endpoints: [
      {
        name: 'Firestore Database Root',
        method: 'GET',
        url: 'https://firestore.googleapis.com/v1/projects/(default)/databases',
        description: 'Inspects Firestore databases.',
        scopeNeeded: 'https://www.googleapis.com/auth/datastore',
      },
    ],
  },
  {
    id: 'bigquery',
    name: 'BigQuery API',
    category: 'cloud',
    version: 'v2',
    description: 'Fully managed, serverless enterprise data warehouse for SQL analytics on petabytes of data.',
    authType: 'oauth',
    scopes: ['https://www.googleapis.com/auth/bigquery.readonly', 'https://www.googleapis.com/auth/cloud-platform'],
    docsUrl: 'https://cloud.google.com/bigquery/docs/reference/rest',
    consoleUrl: 'https://console.cloud.google.com/apis/library/bigquery.googleapis.com',
    endpoints: [
      {
        name: 'List BigQuery Projects',
        method: 'GET',
        url: 'https://bigquery.googleapis.com/bigquery/v2/projects',
        description: 'Lists projects you have access to in BigQuery.',
        scopeNeeded: 'https://www.googleapis.com/auth/bigquery.readonly',
      },
    ],
  },

  // ─── 4. GOOGLE MAPS PLATFORM ──────────────────────────────────────
  {
    id: 'maps_places',
    name: 'Google Places API',
    category: 'maps',
    version: 'v1',
    description: 'Search for businesses, restaurants, landmarks, address autocomplete, and opening hours.',
    authType: 'api_key',
    scopes: [],
    docsUrl: 'https://developers.google.com/maps/documentation/places/web-service',
    consoleUrl: 'https://console.cloud.google.com/apis/library/places-backend.googleapis.com',
    endpoints: [
      {
        name: 'Places Text Search (New)',
        method: 'POST',
        url: 'https://places.googleapis.com/v1/places:searchText',
        description: 'Search for places by textual query.',
        sampleBody: JSON.stringify({ textQuery: 'Coffee in San Francisco' }, null, 2),
      },
    ],
  },
  {
    id: 'maps_geocode',
    name: 'Google Geocoding API',
    category: 'maps',
    version: 'v1',
    description: 'Convert street addresses into geographic coordinates (latitude/longitude) and reverse geocode.',
    authType: 'api_key',
    scopes: [],
    docsUrl: 'https://developers.google.com/maps/documentation/geocoding',
    consoleUrl: 'https://console.cloud.google.com/apis/library/geocoding-backend.googleapis.com',
    endpoints: [
      {
        name: 'Geocode Address Lookup',
        method: 'GET',
        url: 'https://maps.googleapis.com/maps/api/geocode/json?address=1600+Amphitheatre+Parkway,+Mountain+View,+CA',
        description: 'Retrieves coordinate data for 1600 Amphitheatre Pkwy.',
      },
    ],
  },

  // ─── 5. YOUTUBE & MEDIA ───────────────────────────────────────────
  {
    id: 'youtube',
    name: 'YouTube Data API',
    category: 'media',
    version: 'v3',
    description: 'Search videos, manage playlists, upload videos, and retrieve channel metadata.',
    authType: 'oauth_or_key',
    primaryScope: 'https://www.googleapis.com/auth/youtube.readonly',
    scopes: [
      'https://www.googleapis.com/auth/youtube.readonly',
      'https://www.googleapis.com/auth/youtube',
    ],
    docsUrl: 'https://developers.google.com/youtube/v3/docs',
    consoleUrl: 'https://console.cloud.google.com/apis/library/youtube.googleapis.com',
    endpoints: [
      {
        name: 'Get My YouTube Channel',
        method: 'GET',
        url: 'https://www.googleapis.com/youtube/v3/channels?part=snippet,contentDetails,statistics&mine=true',
        description: 'Retrieves subscriber count, channel title, and uploads playlist ID.',
        scopeNeeded: 'https://www.googleapis.com/auth/youtube.readonly',
      },
      {
        name: 'Search Popular Tech Videos',
        method: 'GET',
        url: 'https://www.googleapis.com/youtube/v3/search?part=snippet&q=Google+Cloud+Next&maxResults=5&type=video',
        description: 'Searches public YouTube videos matching a query.',
      },
    ],
  },
  {
    id: 'photos',
    name: 'Google Photos Library API',
    category: 'media',
    version: 'v1',
    description: 'Access and search user photos, videos, media items, and albums in Google Photos.',
    authType: 'oauth',
    primaryScope: 'https://www.googleapis.com/auth/photoslibrary.readonly',
    scopes: ['https://www.googleapis.com/auth/photoslibrary.readonly'],
    docsUrl: 'https://developers.google.com/photos/library/reference/rest',
    consoleUrl: 'https://console.cloud.google.com/apis/library/photoslibrary.googleapis.com',
    endpoints: [
      {
        name: 'List Photo Albums',
        method: 'GET',
        url: 'https://photoslibrary.googleapis.com/v1/albums?pageSize=10',
        description: 'Lists albums in the user Google Photos account.',
        scopeNeeded: 'https://www.googleapis.com/auth/photoslibrary.readonly',
      },
    ],
  },

  // ─── 6. IDENTITY & AUTHENTICATION ─────────────────────────────────
  {
    id: 'userinfo',
    name: 'Google OAuth2 UserInfo API',
    category: 'identity',
    version: 'v2',
    description: 'Retrieve verified user identity, full name, email address, locale, and profile picture.',
    authType: 'oauth',
    primaryScope: 'https://www.googleapis.com/auth/userinfo.profile',
    scopes: [
      'openid',
      'https://www.googleapis.com/auth/userinfo.profile',
      'https://www.googleapis.com/auth/userinfo.email',
    ],
    docsUrl: 'https://developers.google.com/identity/protocols/oauth2/openid-connect',
    consoleUrl: 'https://console.cloud.google.com/apis/credentials/consent',
    isWorkspaceCore: true,
    endpoints: [
      {
        name: 'Get Current Authenticated User Info',
        method: 'GET',
        url: 'https://www.googleapis.com/oauth2/v3/userinfo',
        description: 'Returns sub (id), name, given_name, family_name, picture, and email.',
        scopeNeeded: 'https://www.googleapis.com/auth/userinfo.profile',
      },
      {
        name: 'Inspect Token Information',
        method: 'GET',
        url: 'https://oauth2.googleapis.com/tokeninfo?access_token=',
        description: 'Validates token signature, remaining expiration seconds, and granted scopes list.',
      },
    ],
  },

  // ─── 7. SEARCH & ANALYTICS ────────────────────────────────────────
  {
    id: 'searchconsole',
    name: 'Google Search Console API',
    category: 'analytics',
    version: 'v1',
    description: 'Inspect verified domains, submit sitemaps, and retrieve search performance query analytics.',
    authType: 'oauth',
    primaryScope: 'https://www.googleapis.com/auth/webmasters.readonly',
    scopes: ['https://www.googleapis.com/auth/webmasters.readonly'],
    docsUrl: 'https://developers.google.com/webmaster-tools/v1/api_reference_index',
    consoleUrl: 'https://console.cloud.google.com/apis/library/searchconsole.googleapis.com',
    endpoints: [
      {
        name: 'List Verified Sites',
        method: 'GET',
        url: 'https://www.googleapis.com/webmasters/v3/sites',
        description: 'Lists all domains and web properties verified in Search Console.',
        scopeNeeded: 'https://www.googleapis.com/auth/webmasters.readonly',
      },
    ],
  },
  {
    id: 'pagespeed',
    name: 'PageSpeed Insights API',
    category: 'analytics',
    version: 'v5',
    description: 'Run automated Lighthouse performance audits, Core Web Vitals diagnostics, and metrics.',
    authType: 'oauth_or_key',
    scopes: [],
    docsUrl: 'https://developers.google.com/speed/docs/insights/v5/reference',
    consoleUrl: 'https://console.cloud.google.com/apis/library/pagespeedonline.googleapis.com',
    endpoints: [
      {
        name: 'Analyze Website Performance (Lighthouse)',
        method: 'GET',
        url: 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=https://web.dev&strategy=mobile',
        description: 'Computes Performance, Accessibility, Best Practices, and SEO scores.',
      },
    ],
  },
];
