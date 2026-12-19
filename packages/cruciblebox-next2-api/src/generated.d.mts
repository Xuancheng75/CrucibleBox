// Generated from contracts/next2/contract.json.
export type ContractVersions = {
  readonly manifestVersion: 7
  readonly sdkApiVersion: 7
  readonly sdkPackageVersion: '7.0.0'
  readonly featuresHostVersion: '2.2.0-beta.2'
  readonly minHostVersion: '2.2.0-beta.1'
  readonly wireVersion: 5
  readonly dataSchemaVersion: 1
  readonly resourceManifestVersion: 1
  readonly catalogVersion: 1
  readonly completionHostVersion: '2.2.0-beta.7'
}
export type Json = null | boolean | number | string | Json[] | { [key: string]: Json }
export type Empty = Record<string, never>
export type VersionRange = { min: string; maxExclusive: string }
export type ApiRange = { min: 7; maxExclusive: 8 }
export type Publisher = { id: string; displayName: string }
export type FileEntry = { path: string; bytes: number; sha256: string }
export type JsBackend = { kind: 'js'; entry: string }
export type NativeBackend = {
  kind: 'native'
  entry: string
  os: 'windows'
  arch: 'x86_64'
  trust: 'trusted-local-code'
}
export type Backend = JsBackend | NativeBackend
export type Navigation = { title: string; icon?: string }
export type Command = {
  id: string
  title: string
  method: string
  placements?: CommandPlacement[]
  keywords?: string[]
}
export type Contributions = {
  navigation?: Navigation
  commands: Command[]
  fileHandlers?: FileHandler[]
}
export type LegacyServiceMethod = string
export type CapabilitySchema =
  | { type: 'null' | 'boolean' }
  | { type: 'integer' | 'number'; minimum?: number; maximum?: number }
  | { type: 'string'; minLength?: number; maxLength?: number }
  | { type: 'array'; items: CapabilitySchema; minItems?: number; maxItems?: number }
  | {
      type: 'object'
      properties: { [key: string]: CapabilitySchema }
      required?: string[]
      additionalProperties: false
    }
export type CapabilityMethod = {
  name: LegacyServiceMethod
  params: CapabilitySchema
  result: CapabilitySchema
  aiDescription?: string
  contexts?: ('renderer' | 'backend')[]
}
export type ServiceMethod = LegacyServiceMethod | CapabilityMethod
export type CapabilityEvent = { name: string; payload: CapabilitySchema }
export type EventTopicParams = { capabilityId: string; event: string }
export type EventPublishParams = { capabilityId: string; event: string; payload: Json }
export type EventSubscriptionParams = { subscriptionId: string }
export type EventSubscription = { subscriptionId: string; providerId: string }
export type EventMessage = {
  sequence: number
  publisherId: string
  capabilityId: string
  event: string
  payload: Json
}
export type EventPollResult = { event: EventMessage | null; dropped: number }
export type EventPublishResult = { delivered: number }
export type RequestCancelParams = { requestId: string }
export type FileStream = { streamId: string; bytes: number }
export type FileStreamCloseParams = { streamId: string }
export type FileStreamReadParams = { streamId: string; offset: number; length: number }
export type FileStreamChunk = { data: string; offset: number; nextOffset: number; eof: boolean }
export type ServiceExport = {
  id: string
  version: string
  methods: ServiceMethod[]
  events?: CapabilityEvent[]
  interchangeable?: boolean
}
export type ServiceDependency = {
  id: string
  providerId?: string
  version: VersionRange
  optional?: boolean
}
export type CapabilityResolveParams = { id: string }
export type CapabilityBinding = {
  providerId: string
  providerVersion: string
  lifecycle: 'on-demand' | 'background'
  export: ServiceExport
}
export type LogWriteParams = {
  level: 'debug' | 'info' | 'warn' | 'error'
  message: string
  code?: string
  context?: { stage?: string; detail?: string }
}
export type ResourceDependency = {
  id: string
  version: VersionRange
  catalog?: string
  optional?: boolean
}
export type ResourceDownload = { path: string; url: string }
export type ResourceRelease = {
  id: string
  title: string
  description: string
  manifest: ResourceManifest
  downloads: ResourceDownload[]
}
export type ResourceCatalog = { resourceCatalogVersion: 1; releases: ResourceRelease[] }
export type PlatformTarget = { kind: 'platform' }
export type BackendTarget = { kind: 'backend' }
export type ServiceTarget = { kind: 'service'; id: string }
export type Target = PlatformTarget | BackendTarget | ServiceTarget
export type Request = {
  wireVersion: 5
  requestId: string
  session: string
  target: Target
  method: string
  params: Json
}
export type RpcError = { code: string; message: string }
export type Success = { wireVersion: 5; requestId: string; ok: true; result: Json }
export type Failure = { wireVersion: 5; requestId: string; ok: false; error: RpcError }
export type Response = Success | Failure
export type FileReference = { ref: string; name: string; bytes: number }
export type FileReadParams = { ref: string; offset: number; length: number }
export type FileResolveParams = { ref: string }
export type FilePublishParams = { taskId: string; path: string; name: string }
export type TaskStartParams = {
  target: Target
  method: string
  params: Json
  timeoutMs?: number
  queue?: boolean
  parentTaskId?: string
  projectId?: string
}
export type TaskProgressParams = {
  taskId: string
  sequence: number
  stage: string
  percent: number
  message: string
}
export type BackendHello = { kind: 'hello'; wireVersion: 5; sdkApiVersion: 7 }
export type BackendInit = {
  kind: 'initialize'
  wireVersion: 5
  session: string
  pluginId: string
  dataDirectory: string
  resources: ResourceMount[]
}
export type ResourceMount = { id: string; version: string; directory: string }
export type BackendReady = { kind: 'ready'; wireVersion: 5 }
export type BackendExecute = {
  kind: 'execute'
  request: Request
  taskId?: string
  callerId: string
}
export type BackendReply = { kind: 'reply'; response: Response }
export type BackendCapability = { kind: 'capability'; request: Request }
export type BackendCapabilityReply = { kind: 'capability-result'; response: Response }
export type BackendCancel = { kind: 'cancel'; wireVersion: 5; taskId?: string; requestId?: string }
export type BackendStop = { kind: 'stop'; wireVersion: 5 }
export type BackendFrame =
  | BackendHello
  | BackendInit
  | BackendReady
  | BackendExecute
  | BackendReply
  | BackendCapability
  | BackendCapabilityReply
  | BackendCancel
  | BackendStop
export type RuntimePingParams = Record<string, never>
export type RuntimePingResult = Json
export type StorageGetParams = { key: string }
export type StorageGetResult = Json
export type StorageSetParams = { key: string; value: Json }
export type StorageSetResult = Json
export type StorageDeleteParams = { key: string }
export type StorageDeleteResult = Json
export type StorageBatchParams = {
  operations: ({ type: 'set'; key: string; value: Json } | { type: 'delete'; key: string })[]
}
export type StorageBatchResult = Json
export type StorageListParams = { prefix: string; limit: number; after?: string }
export type StorageListResult = { items: { key: string; value: Json }[]; nextCursor: string | null }
export type StorageKeysParams = { prefix: string; limit: number; after?: string }
export type StorageKeysResult = { items: string[]; nextCursor: string | null }
export type StorageReadBeginParams = { key: string }
export type StorageReadBeginResult = { found: boolean; readId: string | null; byteLength: number }
export type StorageReadChunkParams = { readId: string; offset: number }
export type StorageReadChunkResult = { offset: number; data: string }
export type StorageReadCloseParams = { readId: string }
export type StorageReadCloseResult = Json
export type StorageWriteBeginParams = {
  writes: { key: string; byteLength: number }[]
  deletes: string[]
}
export type StorageWriteBeginResult = { transactionId: string }
export type StorageWriteChunkParams = {
  transactionId: string
  key: string
  offset: number
  data: string
}
export type StorageWriteChunkResult = { receivedBytes: number }
export type StorageWriteCommitParams = { transactionId: string }
export type StorageWriteCommitResult = Json
export type StorageWriteAbortParams = { transactionId: string }
export type StorageWriteAbortResult = Json
export type ConfigGetParams = Record<string, never>
export type ConfigGetResult = Json
export type ConfigPatchParams = { values: Record<string, Json> }
export type ConfigPatchResult = Json
export type TasksGetParams = { taskId: string }
export type TasksGetResult = Json
export type TasksControlStateParams = { taskId: string; executionPaused?: boolean }
export type TasksCancelParams = { taskId: string }
export type TasksCancelResult = Json
export type TasksListParams = { limit: number; after?: string }
export type TasksListResult = Json
export type ThemeGetParams = Record<string, never>
export type ThemeGetResult = Json
export type ThemeListParams = Record<string, never>
export type ThemeListResult = Json
export type ThemePreviewParams = { theme: ThemeDefinition }
export type ThemePreviewResult = Json
export type ThemeCommitParams = Record<string, never>
export type ThemeCommitResult = Json
export type ThemeRollbackParams = Record<string, never>
export type ThemeRollbackResult = Json
export type ThemeSetParams = { theme: ThemeDefinition }
export type ThemeSetResult = Json
export type DialogOpenParams = {
  type: 'file' | 'folder'
  multiple?: boolean
  extensions?: string[]
}
export type DialogOpenResult = Json
export type DialogConfirmParams = {
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
}
export type DialogConfirmResult = Json
export type NotificationShowParams = { title: string; body: string }
export type NotificationShowResult = Json
export type PluginDataMigration = { fromPluginVersion: VersionRange; summary: string }
export type Manifest = {
  manifestVersion: 7
  sdkApiVersion: 7
  id: string
  version: string
  displayName: string
  description: string
  publisher: Publisher
  minHostVersion: string
  dataMigration?: PluginDataMigration
  sdk: ApiRange
  renderer?: string
  backend?: Backend
  permissions: (
    | 'storage:read'
    | 'logging:write'
    | 'events:publish'
    | 'events:subscribe'
    | 'storage:write'
    | 'tasks:read'
    | 'tasks:control'
    | 'theme:read'
    | 'theme:write'
    | 'theme:assets'
    | 'dialog'
    | 'notification'
    | 'clipboard'
    | 'files:read'
    | 'files:publish'
    | 'tasks:execute'
    | 'browser:downloads'
    | 'network:fetch'
    | 'process:run'
    | 'network:download'
    | 'runtime:execute'
    | 'native:publish'
    | 'files:write'
  )[]
  background: boolean
  backgroundIntervalMs?: number
  contributes: Contributions
  exports: ServiceExport[]
  dependencies: ServiceDependency[]
  resources: ResourceDependency[]
  files: FileEntry[]
  config?: Record<string, Json>
  tools?: ToolDeclaration[]
  runtimeCapabilities?: RuntimeCapability[]
  runtimeRequirements?: RuntimeRequirement[]
}
export type ResourceManifest = {
  resourceManifestVersion: 1
  id: string
  pluginId: string
  version: string
  kind: 'model' | 'runtime' | 'data'
  containsNativeCode: boolean
  source: string
  license: string
  pluginVersion: VersionRange
  os: 'windows'
  arch: 'x86_64'
  files: FileEntry[]
  publisher: Publisher
  runtimeIdentity?: RuntimeIdentity
}
export type RendererAppearance = {
  mode: 'light' | 'dark'
  cssVars: {
    '--ob-mode': string
    '--ob-theme-id': string
    '--ob-color-primary-contrast': string
    '--ob-color-success-border': string
    '--ob-color-warning-border': string
    '--ob-color-error-border': string
    '--ob-color-bg': string
    '--ob-color-bg-layout': string
    '--ob-color-bg-container': string
    '--ob-color-bg-elevated': string
    '--ob-color-primary': string
    '--ob-color-primary-hover': string
    '--ob-color-primary-bg': string
    '--ob-color-text': string
    '--ob-color-text-secondary': string
    '--ob-color-text-tertiary': string
    '--ob-color-border': string
    '--ob-color-border-secondary': string
    '--ob-color-success': string
    '--ob-color-success-bg': string
    '--ob-color-warning': string
    '--ob-color-warning-bg': string
    '--ob-color-error': string
    '--ob-color-error-bg': string
    '--ob-color-link': string
    '--ob-radius': string
    '--ob-font-family': string
    '--ob-colorBg': string
    '--ob-colorBgLayout': string
    '--ob-colorBgContainer': string
    '--ob-colorBgElevated': string
    '--ob-colorPrimary': string
    '--ob-colorPrimaryHover': string
    '--ob-colorPrimaryBg': string
    '--ob-colorText': string
    '--ob-colorTextSecondary': string
    '--ob-colorTextTertiary': string
    '--ob-colorBorder': string
    '--ob-colorBorderSecondary': string
    '--ob-colorSuccess': string
    '--ob-colorSuccessBg': string
    '--ob-colorWarning': string
    '--ob-colorWarningBg': string
    '--ob-colorError': string
    '--ob-colorErrorBg': string
    '--ob-colorLink': string
    '--ob-borderRadius': string
    '--ob-fontFamily': string
  }
}
export type TaskSnapshot = {
  taskId: string
  status: 'queued' | 'running' | 'paused' | 'succeeded' | 'failed' | 'cancelled' | 'interrupted'
  sequence: number
  cancelRequested: boolean
  resultRefs: string[]
  resourceKey: string
  error?: Json
  progress?: Json
  publication?: Json
  checkpoint?: Json
  initiatorId: string
  providerId: string
} & Record<string, Json>
export type SignatureRecord = {
  signatureVersion: 1
  publisherId: string
  keyId: string
  signature: string
}
export type NetworkFetchParams = {
  url: string
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD'
  headers?: Record<string, Json>
  body?: string
}
export type NetworkFetchResult = { status: number; body: string; headers: Record<string, Json> }
export type FileHandler = { extensions: string[] }
export type ThemeLayout = {
  navigation?: 'rail' | 'top' | 'menu'
  density?: 'comfortable' | 'compact'
  sidebarWidth?: number
  contentPadding?: number
  contentMaxWidth?: number
  cardGap?: number
}
export type ThemeComponents = {
  buttonRadius?: number
  cardRadius?: number
  inputRadius?: number
  borderWidth?: number
  surfaceShadow?: 'none' | 'soft' | 'hard'
  buttonSkew?: number
  headingWeight?: number
}
export type ThemeMotion = {
  level?: 'full' | 'reduced' | 'off'
  transition?: 'none' | 'fade' | 'slide'
  durationMs?: number
}
export type ThemePoint = { x: number; y: number }
export type ThemeLayer = {
  id: string
  type: 'shape' | 'image' | 'text'
  scope: 'shell' | 'home' | 'workspace'
  x: number
  y: number
  width: number
  height: number
  rotation: number
  opacity: number
  order: number
  color?: string
  shape?: 'rectangle' | 'ellipse' | 'polygon'
  points?: ThemePoint[]
  text?: string
  assetId?: string
  motion?: 'none' | 'float' | 'tilt'
  durationMs?: number
}
export type ThemeFont = { assetId: string; family: string }
export type ThemeDesign = {
  version: 2
  layout?: ThemeLayout
  components?: ThemeComponents
  motion?: ThemeMotion
  layers?: ThemeLayer[]
  assets?: string[]
  fonts?: ThemeFont[]
  css?: string
}
export type ThemeDefinition = {
  id: string
  name: string
  mode: 'light' | 'dark'
  tokens: {
    colorBg: string
    colorBgLayout: string
    colorBgContainer: string
    colorBgElevated: string
    colorPrimary: string
    colorPrimaryHover: string
    colorPrimaryBg: string
    colorText: string
    colorTextSecondary: string
    colorTextTertiary: string
    colorBorder: string
    colorBorderSecondary: string
    colorSuccess: string
    colorSuccessBg: string
    colorWarning: string
    colorWarningBg: string
    colorError: string
    colorErrorBg: string
    colorLink: string
    borderRadius: number
    fontFamily: string
  }
  design?: ThemeDesign
}
export type ThemeAsset = {
  id: string
  name: string
  kind: 'image' | 'font'
  mime: 'image/png' | 'image/jpeg' | 'image/webp' | 'font/ttf' | 'font/otf' | 'font/woff2'
  bytes: number
  url: string
  license: string
  source?: string
  notice?: string
}
export type ThemeAssetImportParams = {
  fileRef: string
  license: string
  notice?: string
  source?: string
}
export type ThemeBundledAssetImportParams = {
  path: string
  license: string
  notice?: string
  source?: string
}
export type ThemeAssetGetParams = { id: string }
export type ThemeAssetListParams = { after?: string; limit?: number }
export type ThemeAssetListResult = { assets: ThemeAsset[]; next: string | null }
export type RendererThemeStyle = {
  version: 2
  css: string
  motion: 'full' | 'reduced' | 'off'
  layers: { id: string; scope: 'shell' | 'home' | 'workspace'; text: string }[]
}
export type ToolDeclaration = { id: string; resourceId: string; entry: string }
export type ProcessRunParams = {
  toolId: string
  args: string[]
  stdin?: string
  timeoutMs?: number
  workingDirectory?: string
  environment?: { [key: string]: string }
}
export type ProcessResult = { exitCode: number; stdout: string; stderr: string }
export type RuntimeStatus = {
  id: string
  resourceId: string
  state: 'ready' | 'missing'
  version?: string
}
export type FileInfo = { name: string; kind: 'file' | 'directory'; bytes: number }
export type FileWriteResultParams = { name: string; data: string }
export type NetworkDownloadParams = { url: string; name: string; bytes: number; sha256: string }
export type StorageUsage = { usedBytes: number; quotaBytes: number }
export type CommandPlacement = 'toolbar' | 'sidebar' | 'contextMenu' | 'status'
export type CapabilityAvailability = {
  id: string
  state: 'registered' | 'starting' | 'ready' | 'failed' | 'stopping' | 'stopped' | 'unavailable'
  providerId?: string
  providerVersion?: string
  version?: string
  error?: RpcError
}
export type PlatformMethodContract = {
  name: string
  permission: null | string
  contexts: ('renderer' | 'backend')[]
  paramsSchema: string
  resultSchema: string
}
export type CapabilityDescription = {
  availability: CapabilityAvailability
  binding?: CapabilityBinding
  kind?: 'host' | 'plugin' | 'runtime'
  methodContracts?: PlatformMethodContract[]
  environment?: RuntimeEnvironment
}
export type CapabilityListParams = { after?: string; limit?: number }
export type CapabilityPage = { items: CapabilityAvailability[]; next?: string }
export type RuntimeCapability = { capabilityId: string; toolId: string; engine: string }
export type NativePublicationParams = {
  taskId: string
  stage: string
  target: string
  replace: boolean
  terminal: boolean
  reference?: string
}
export type NativePublicationResult = { path: string }
export type FileChildParams = { ref: string; path: string }
export type FileDirectoryCreateParams = { ref: string; name: string }
export type FileWalkParams = { ref: string; recursive?: boolean; after?: string; limit?: number }
export type FileWalkEntry = { path: string; info: FileInfo }
export type FileWalkPage = { items: FileWalkEntry[]; next?: string }
export type FileTransferParams = {
  ref: string
  directory: string
  name: string
  replace?: boolean
  recursive?: boolean
}
export type FileRemoveParams = { ref: string; recursive?: boolean }
export type FileTemporaryParams = { kind: 'file' | 'directory'; name: string }
export type FileReferenceParams = { ref: string }
export type FileWriteManagedParams = { name: string; bytes?: number }
export type FileWriteDirectoryParams = {
  directory: string
  name: string
  bytes?: number
  replace?: boolean
}
export type FileWriteTargetParams = { ref: string; bytes?: number; replace?: boolean }
export type FileWriteOpenParams =
  FileWriteManagedParams | FileWriteDirectoryParams | FileWriteTargetParams
export type FileWriteStream = { streamId: string }
export type FileWriteChunkParams = { streamId: string; data: string }
export type FileWriteChunkResult = { bytes: number }
export type FileWatchParams = { ref: string; recursive?: boolean }
export type FileWatch = { watchId: string }
export type FileWatchIdParams = { watchId: string }
export type FileWatchEvent = { path: string; kind: 'created' | 'modified' | 'removed' }
export type FileWatchPoll = { events: FileWatchEvent[]; overflow: boolean }
export type RuntimeRequirement = { capabilityId: string; engine: string; version: VersionRange }
export type RuntimeEnvironment = {
  engine: string
  version: string
  toolId: string
  resourceId: string
  resourceVersion: string
}
export type RuntimeRunParams = {
  args: string[]
  stdin?: string
  timeoutMs?: number
  workingDirectory?: string
  environment?: { [key: string]: string }
}
export type RuntimeIdentity = { engine: string; version: string }
export type NetworkBinaryParams = {
  url: string
  method: 'GET' | 'HEAD' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'OPTIONS'
  headers?: { [key: string]: string }
  body?: Base64
}
export type NetworkBinaryResponse = {
  status: number
  headers: { [key: string]: string }
  body: Base64
}
export type NetworkUploadParams = {
  url: string
  method: 'POST' | 'PUT' | 'PATCH'
  headers?: { [key: string]: string }
  ref: string
}
export type DownloadId = { downloadId: string }
export type DownloadCheckpoint = { downloadId: string; received: number; total: number }
export type Base64 = string
export type WebSocketId = { socketId: string }
export type WebSocketOpenParams = {
  url: string
  headers?: { [key: string]: string }
  protocols?: string[]
}
export type WebSocketOpened = { socketId: string; protocol: string }
export type WebSocketSendParams =
  { socketId: string; text: string } | { socketId: string; data: Base64 }
export type WebSocketPoll = {
  state: 'open' | 'closed' | 'failed'
  messages: { kind: 'text' | 'binary'; data: Base64 }[]
  error?: RpcError
}
export type ProviderListParams = { after?: string; limit?: number; id?: string }
export type ProviderPage = { items: CapabilityAvailability[]; next?: string }
