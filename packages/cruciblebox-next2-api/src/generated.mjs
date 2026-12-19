// Generated from contracts/next2/contract.json.
export const contract = {
  status: 'candidate',
  versions: {
    manifestVersion: 7,
    sdkApiVersion: 7,
    sdkPackageVersion: '7.0.0',
    featuresHostVersion: '2.2.0-beta.2',
    minHostVersion: '2.2.0-beta.1',
    wireVersion: 5,
    dataSchemaVersion: 1,
    resourceManifestVersion: 1,
    catalogVersion: 1,
    completionHostVersion: '2.2.0-beta.7'
  },
  budget: {
    eventBytes: 8192,
    eventSubscriptions: 128,
    eventSubscriptionsPerSession: 16,
    eventQueue: 32,
    fileStreams: 64,
    fileStreamsPerSession: 8,
    fileStreamChunkBytes: 24576,
    capabilityDescriptorBytes: 32768,
    capabilityDescriptorNodes: 8192,
    bytes: 65536,
    depth: 32,
    nodes: 16384,
    inflight: 32,
    leaseMs: 300000,
    requestTimeoutMs: 30000,
    interactiveTimeoutMs: 300000,
    handshakeTimeoutMs: 10000,
    stopTimeoutMs: 5000,
    packageFiles: 5000,
    packageBytes: 629145600,
    resourceFiles: 20000,
    resourceBytes: 17179869184,
    manifestBytes: 2097152,
    resourceManifestBytes: 8388608,
    manifestNodes: 200000,
    sessionRequests: 4096,
    storageValueBytes: 4194304,
    storageTransactionBytes: 8388608,
    storageChunkBytes: 24576,
    storageTransactionOps: 32,
    storageNamespaceBytes: 33554432
  },
  $defs: {
    Json: {},
    Empty: { type: 'object', additionalProperties: false, required: [], properties: {} },
    VersionRange: {
      type: 'object',
      additionalProperties: false,
      required: ['min', 'maxExclusive'],
      properties: {
        min: { type: 'string', minLength: 1, maxLength: 100, format: 'semver-without-build' },
        maxExclusive: {
          type: 'string',
          minLength: 1,
          maxLength: 100,
          format: 'semver-without-build'
        }
      }
    },
    ApiRange: {
      type: 'object',
      additionalProperties: false,
      required: ['min', 'maxExclusive'],
      properties: {
        min: { type: 'integer', const: 7 },
        maxExclusive: { type: 'integer', const: 8 }
      }
    },
    Publisher: {
      type: 'object',
      additionalProperties: false,
      required: ['id', 'displayName'],
      properties: {
        id: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        displayName: { type: 'string', minLength: 1, maxLength: 200 }
      }
    },
    FileEntry: {
      type: 'object',
      additionalProperties: false,
      required: ['path', 'bytes', 'sha256'],
      properties: {
        path: { type: 'string', minLength: 1, maxLength: 240, format: 'package-path' },
        bytes: { type: 'integer', minimum: 0, maximum: 17179869184 },
        sha256: { type: 'string', minLength: 1, maxLength: 64, pattern: '^[a-f0-9]{64}$' }
      }
    },
    JsBackend: {
      type: 'object',
      additionalProperties: false,
      required: ['kind', 'entry'],
      properties: {
        kind: { const: 'js' },
        entry: { type: 'string', minLength: 1, maxLength: 240, format: 'package-path' }
      }
    },
    NativeBackend: {
      type: 'object',
      additionalProperties: false,
      required: ['kind', 'entry', 'os', 'arch', 'trust'],
      properties: {
        kind: { const: 'native' },
        entry: { type: 'string', minLength: 1, maxLength: 240, format: 'package-path' },
        os: { const: 'windows' },
        arch: { const: 'x86_64' },
        trust: { const: 'trusted-local-code' }
      }
    },
    Backend: { oneOf: [{ $ref: '#/$defs/JsBackend' }, { $ref: '#/$defs/NativeBackend' }] },
    Navigation: {
      type: 'object',
      additionalProperties: false,
      required: ['title'],
      properties: {
        title: { type: 'string', minLength: 1, maxLength: 100 },
        icon: { type: 'string', minLength: 1, maxLength: 240, format: 'package-path' }
      }
    },
    Command: {
      type: 'object',
      additionalProperties: false,
      required: ['id', 'title', 'method'],
      properties: {
        id: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        title: { type: 'string', minLength: 1, maxLength: 100 },
        method: { type: 'string', minLength: 1, maxLength: 128 },
        placements: {
          type: 'array',
          items: { $ref: '#/$defs/CommandPlacement' },
          maxItems: 4,
          uniqueItems: true
        },
        keywords: {
          type: 'array',
          items: { type: 'string', minLength: 1, maxLength: 40 },
          maxItems: 8,
          uniqueItems: true
        }
      }
    },
    Contributions: {
      type: 'object',
      additionalProperties: false,
      required: ['commands'],
      properties: {
        navigation: { $ref: '#/$defs/Navigation' },
        commands: { type: 'array', items: { $ref: '#/$defs/Command' }, maxItems: 64 },
        fileHandlers: { type: 'array', maxItems: 16, items: { $ref: '#/$defs/FileHandler' } }
      }
    },
    LegacyServiceMethod: { type: 'string', minLength: 1, maxLength: 128 },
    CapabilitySchema: {
      oneOf: [
        {
          type: 'object',
          additionalProperties: false,
          required: ['type'],
          properties: { type: { enum: ['null', 'boolean'] } }
        },
        {
          type: 'object',
          additionalProperties: false,
          required: ['type'],
          properties: {
            type: { enum: ['integer', 'number'] },
            minimum: { type: 'number' },
            maximum: { type: 'number' }
          }
        },
        {
          type: 'object',
          additionalProperties: false,
          required: ['type'],
          properties: {
            type: { const: 'string' },
            minLength: { type: 'integer', minimum: 0, maximum: 65536 },
            maxLength: { type: 'integer', minimum: 0, maximum: 65536 }
          }
        },
        {
          type: 'object',
          additionalProperties: false,
          required: ['type', 'items'],
          properties: {
            type: { const: 'array' },
            items: { $ref: '#/$defs/CapabilitySchema' },
            minItems: { type: 'integer', minimum: 0, maximum: 65536 },
            maxItems: { type: 'integer', minimum: 0, maximum: 65536 }
          }
        },
        {
          type: 'object',
          additionalProperties: false,
          required: ['type', 'properties', 'additionalProperties'],
          properties: {
            type: { const: 'object' },
            properties: {
              type: 'object',
              additionalProperties: { $ref: '#/$defs/CapabilitySchema' }
            },
            required: {
              type: 'array',
              items: { type: 'string', minLength: 1, maxLength: 128 },
              uniqueItems: true
            },
            additionalProperties: { const: false }
          }
        }
      ]
    },
    CapabilityMethod: {
      type: 'object',
      additionalProperties: false,
      required: ['name', 'params', 'result'],
      properties: {
        name: { $ref: '#/$defs/LegacyServiceMethod' },
        params: { $ref: '#/$defs/CapabilitySchema' },
        result: { $ref: '#/$defs/CapabilitySchema' },
        aiDescription: { type: 'string', minLength: 1, maxLength: 256 },
        contexts: {
          type: 'array',
          items: { enum: ['renderer', 'backend'] },
          minItems: 1,
          maxItems: 2,
          uniqueItems: true
        }
      }
    },
    ServiceMethod: {
      oneOf: [{ $ref: '#/$defs/LegacyServiceMethod' }, { $ref: '#/$defs/CapabilityMethod' }]
    },
    CapabilityEvent: {
      type: 'object',
      additionalProperties: false,
      required: ['name', 'payload'],
      properties: {
        name: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        payload: { $ref: '#/$defs/CapabilitySchema' }
      }
    },
    EventTopicParams: {
      type: 'object',
      additionalProperties: false,
      required: ['capabilityId', 'event'],
      properties: {
        capabilityId: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        event: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' }
      }
    },
    EventPublishParams: {
      type: 'object',
      additionalProperties: false,
      required: ['capabilityId', 'event', 'payload'],
      properties: {
        capabilityId: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        event: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        payload: {}
      }
    },
    EventSubscriptionParams: {
      type: 'object',
      additionalProperties: false,
      required: ['subscriptionId'],
      properties: {
        subscriptionId: { type: 'string', minLength: 64, maxLength: 64, pattern: '^[a-f0-9]{64}$' }
      }
    },
    EventSubscription: {
      type: 'object',
      additionalProperties: false,
      required: ['subscriptionId', 'providerId'],
      properties: {
        subscriptionId: { type: 'string', minLength: 64, maxLength: 64, pattern: '^[a-f0-9]{64}$' },
        providerId: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' }
      }
    },
    EventMessage: {
      type: 'object',
      additionalProperties: false,
      required: ['sequence', 'publisherId', 'capabilityId', 'event', 'payload'],
      properties: {
        sequence: { type: 'integer', minimum: 1, maximum: 9007199254740991 },
        publisherId: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        capabilityId: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        event: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        payload: {}
      }
    },
    EventPollResult: {
      type: 'object',
      additionalProperties: false,
      required: ['event', 'dropped'],
      properties: {
        event: { oneOf: [{ $ref: '#/$defs/EventMessage' }, { type: 'null' }] },
        dropped: { type: 'integer', minimum: 0, maximum: 9007199254740991 }
      }
    },
    EventPublishResult: {
      type: 'object',
      additionalProperties: false,
      required: ['delivered'],
      properties: { delivered: { type: 'integer', minimum: 0, maximum: 128 } }
    },
    RequestCancelParams: {
      type: 'object',
      additionalProperties: false,
      required: ['requestId'],
      properties: { requestId: { type: 'string', minLength: 1, maxLength: 128 } }
    },
    FileStream: {
      type: 'object',
      additionalProperties: false,
      required: ['streamId', 'bytes'],
      properties: {
        streamId: { type: 'string', minLength: 64, maxLength: 64, pattern: '^[a-f0-9]{64}$' },
        bytes: { type: 'integer', minimum: 0, maximum: 17179869184 }
      }
    },
    FileStreamCloseParams: {
      type: 'object',
      additionalProperties: false,
      required: ['streamId'],
      properties: {
        streamId: { type: 'string', minLength: 64, maxLength: 64, pattern: '^[a-f0-9]{64}$' }
      }
    },
    FileStreamReadParams: {
      type: 'object',
      additionalProperties: false,
      required: ['streamId', 'offset', 'length'],
      properties: {
        streamId: { type: 'string', minLength: 64, maxLength: 64, pattern: '^[a-f0-9]{64}$' },
        offset: { type: 'integer', minimum: 0, maximum: 17179869184 },
        length: { type: 'integer', minimum: 1, maximum: 24576 }
      }
    },
    FileStreamChunk: {
      type: 'object',
      additionalProperties: false,
      required: ['data', 'offset', 'nextOffset', 'eof'],
      properties: {
        data: { type: 'string', maxLength: 32768 },
        offset: { type: 'integer', minimum: 0, maximum: 17179869184 },
        nextOffset: { type: 'integer', minimum: 0, maximum: 17179869184 },
        eof: { type: 'boolean' }
      }
    },
    ServiceExport: {
      type: 'object',
      additionalProperties: false,
      required: ['id', 'version', 'methods'],
      properties: {
        id: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        version: { type: 'string', minLength: 1, maxLength: 100, format: 'semver-without-build' },
        methods: { type: 'array', items: { $ref: '#/$defs/ServiceMethod' }, maxItems: 128 },
        events: { type: 'array', items: { $ref: '#/$defs/CapabilityEvent' }, maxItems: 64 },
        interchangeable: { type: 'boolean' }
      }
    },
    ServiceDependency: {
      type: 'object',
      additionalProperties: false,
      required: ['id', 'version'],
      properties: {
        id: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        providerId: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        version: { $ref: '#/$defs/VersionRange' },
        optional: { type: 'boolean' }
      }
    },
    CapabilityResolveParams: {
      type: 'object',
      additionalProperties: false,
      required: ['id'],
      properties: { id: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' } }
    },
    CapabilityBinding: {
      type: 'object',
      additionalProperties: false,
      required: ['providerId', 'providerVersion', 'lifecycle', 'export'],
      properties: {
        providerId: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        providerVersion: {
          type: 'string',
          minLength: 1,
          maxLength: 100,
          format: 'semver-without-build'
        },
        lifecycle: { enum: ['on-demand', 'background'] },
        export: { $ref: '#/$defs/ServiceExport' }
      }
    },
    LogWriteParams: {
      type: 'object',
      additionalProperties: false,
      required: ['level', 'message'],
      properties: {
        level: { enum: ['debug', 'info', 'warn', 'error'] },
        message: { type: 'string', minLength: 1, maxLength: 2048 },
        code: { type: 'string', minLength: 1, maxLength: 64, pattern: '^[A-Z][A-Z0-9_]*$' },
        context: {
          type: 'object',
          additionalProperties: false,
          required: [],
          properties: {
            stage: { type: 'string', minLength: 1, maxLength: 100 },
            detail: { type: 'string', minLength: 1, maxLength: 500 }
          }
        }
      }
    },
    ResourceDependency: {
      type: 'object',
      additionalProperties: false,
      required: ['id', 'version'],
      properties: {
        id: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        version: { $ref: '#/$defs/VersionRange' },
        catalog: { type: 'string', minLength: 1, maxLength: 240, format: 'package-path' },
        optional: { type: 'boolean' }
      }
    },
    ResourceDownload: {
      type: 'object',
      additionalProperties: false,
      required: ['path', 'url'],
      properties: {
        path: { type: 'string', minLength: 1, maxLength: 240, format: 'package-path' },
        url: { type: 'string', minLength: 9, maxLength: 4096, pattern: '^https://' }
      }
    },
    ResourceRelease: {
      type: 'object',
      additionalProperties: false,
      required: ['id', 'title', 'description', 'manifest', 'downloads'],
      properties: {
        id: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        title: { type: 'string', minLength: 1, maxLength: 200 },
        description: { type: 'string', maxLength: 2000 },
        manifest: { $ref: '#/$defs/ResourceManifest' },
        downloads: {
          type: 'array',
          minItems: 1,
          maxItems: 20000,
          items: { $ref: '#/$defs/ResourceDownload' }
        }
      }
    },
    ResourceCatalog: {
      type: 'object',
      additionalProperties: false,
      required: ['resourceCatalogVersion', 'releases'],
      properties: {
        resourceCatalogVersion: { const: 1 },
        releases: { type: 'array', maxItems: 32, items: { $ref: '#/$defs/ResourceRelease' } }
      }
    },
    PlatformTarget: {
      type: 'object',
      additionalProperties: false,
      required: ['kind'],
      properties: { kind: { const: 'platform' } }
    },
    BackendTarget: {
      type: 'object',
      additionalProperties: false,
      required: ['kind'],
      properties: { kind: { const: 'backend' } }
    },
    ServiceTarget: {
      type: 'object',
      additionalProperties: false,
      required: ['kind', 'id'],
      properties: {
        kind: { const: 'service' },
        id: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' }
      }
    },
    Target: {
      oneOf: [
        { $ref: '#/$defs/PlatformTarget' },
        { $ref: '#/$defs/BackendTarget' },
        { $ref: '#/$defs/ServiceTarget' }
      ]
    },
    Request: {
      type: 'object',
      additionalProperties: false,
      required: ['wireVersion', 'requestId', 'session', 'target', 'method', 'params'],
      properties: {
        wireVersion: { const: 5 },
        requestId: { type: 'string', minLength: 1, maxLength: 128 },
        session: { type: 'string', minLength: 1, maxLength: 64, pattern: '^[a-f0-9]{64}$' },
        target: { $ref: '#/$defs/Target' },
        method: { type: 'string', minLength: 1, maxLength: 128 },
        params: {}
      }
    },
    RpcError: {
      type: 'object',
      additionalProperties: false,
      required: ['code', 'message'],
      properties: {
        code: { type: 'string', minLength: 1, maxLength: 100 },
        message: { type: 'string', minLength: 1, maxLength: 2048 }
      }
    },
    Success: {
      type: 'object',
      additionalProperties: false,
      required: ['wireVersion', 'requestId', 'ok', 'result'],
      properties: {
        wireVersion: { const: 5 },
        requestId: { type: 'string', minLength: 1, maxLength: 128 },
        ok: { const: true },
        result: {}
      }
    },
    Failure: {
      type: 'object',
      additionalProperties: false,
      required: ['wireVersion', 'requestId', 'ok', 'error'],
      properties: {
        wireVersion: { const: 5 },
        requestId: { type: 'string', minLength: 1, maxLength: 128 },
        ok: { const: false },
        error: { $ref: '#/$defs/RpcError' }
      }
    },
    Response: { oneOf: [{ $ref: '#/$defs/Success' }, { $ref: '#/$defs/Failure' }] },
    FileReference: {
      type: 'object',
      additionalProperties: false,
      required: ['ref', 'name', 'bytes'],
      properties: {
        ref: { type: 'string', minLength: 1, maxLength: 128 },
        name: { type: 'string', minLength: 1, maxLength: 240 },
        bytes: { type: 'integer', minimum: 0, maximum: 17179869184 }
      }
    },
    FileReadParams: {
      type: 'object',
      additionalProperties: false,
      required: ['ref', 'offset', 'length'],
      properties: {
        ref: { type: 'string', minLength: 1, maxLength: 128 },
        offset: { type: 'integer', minimum: 0, maximum: 17179869184 },
        length: { type: 'integer', minimum: 1, maximum: 24576 }
      }
    },
    FileResolveParams: {
      type: 'object',
      additionalProperties: false,
      required: ['ref'],
      properties: { ref: { type: 'string', minLength: 1, maxLength: 128 } }
    },
    FilePublishParams: {
      type: 'object',
      additionalProperties: false,
      required: ['taskId', 'path', 'name'],
      properties: {
        taskId: { type: 'string', minLength: 1, maxLength: 128 },
        path: { type: 'string', minLength: 1, maxLength: 32767 },
        name: { type: 'string', minLength: 1, maxLength: 240 }
      }
    },
    TaskStartParams: {
      type: 'object',
      additionalProperties: false,
      required: ['target', 'method', 'params'],
      properties: {
        target: { $ref: '#/$defs/Target' },
        method: { type: 'string', minLength: 1, maxLength: 128 },
        params: {},
        timeoutMs: { type: 'integer', minimum: 100, maximum: 86400000 },
        queue: { type: 'boolean' },
        parentTaskId: { type: 'string', minLength: 1, maxLength: 128 },
        projectId: { type: 'string', minLength: 1, maxLength: 128 }
      }
    },
    TaskProgressParams: {
      type: 'object',
      additionalProperties: false,
      required: ['taskId', 'sequence', 'stage', 'percent', 'message'],
      properties: {
        taskId: { type: 'string', minLength: 1, maxLength: 128 },
        sequence: { type: 'integer', minimum: 1, maximum: 9007199254740991 },
        stage: { type: 'string', minLength: 1, maxLength: 100 },
        percent: { type: 'integer', minimum: 0, maximum: 100 },
        message: { type: 'string', minLength: 1, maxLength: 2048 }
      }
    },
    BackendHello: {
      type: 'object',
      additionalProperties: false,
      required: ['kind', 'wireVersion', 'sdkApiVersion'],
      properties: {
        kind: { const: 'hello' },
        wireVersion: { const: 5 },
        sdkApiVersion: { const: 7 }
      }
    },
    BackendInit: {
      type: 'object',
      additionalProperties: false,
      required: ['kind', 'wireVersion', 'session', 'pluginId', 'dataDirectory', 'resources'],
      properties: {
        kind: { const: 'initialize' },
        wireVersion: { const: 5 },
        session: { type: 'string', minLength: 1, maxLength: 64, pattern: '^[a-f0-9]{64}$' },
        pluginId: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        dataDirectory: { type: 'string', minLength: 1, maxLength: 32767 },
        resources: { type: 'array', items: { $ref: '#/$defs/ResourceMount' }, maxItems: 64 }
      }
    },
    ResourceMount: {
      type: 'object',
      additionalProperties: false,
      required: ['id', 'version', 'directory'],
      properties: {
        id: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        version: { type: 'string', minLength: 1, maxLength: 100, format: 'semver-without-build' },
        directory: { type: 'string', minLength: 1, maxLength: 32767 }
      }
    },
    BackendReady: {
      type: 'object',
      additionalProperties: false,
      required: ['kind', 'wireVersion'],
      properties: { kind: { const: 'ready' }, wireVersion: { const: 5 } }
    },
    BackendExecute: {
      type: 'object',
      additionalProperties: false,
      required: ['kind', 'request', 'callerId'],
      properties: {
        kind: { const: 'execute' },
        request: { $ref: '#/$defs/Request' },
        taskId: { type: 'string', minLength: 1, maxLength: 128 },
        callerId: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' }
      }
    },
    BackendReply: {
      type: 'object',
      additionalProperties: false,
      required: ['kind', 'response'],
      properties: { kind: { const: 'reply' }, response: { $ref: '#/$defs/Response' } }
    },
    BackendCapability: {
      type: 'object',
      additionalProperties: false,
      required: ['kind', 'request'],
      properties: { kind: { const: 'capability' }, request: { $ref: '#/$defs/Request' } }
    },
    BackendCapabilityReply: {
      type: 'object',
      additionalProperties: false,
      required: ['kind', 'response'],
      properties: { kind: { const: 'capability-result' }, response: { $ref: '#/$defs/Response' } }
    },
    BackendCancel: {
      type: 'object',
      additionalProperties: false,
      required: ['kind', 'wireVersion'],
      properties: {
        kind: { const: 'cancel' },
        wireVersion: { const: 5 },
        taskId: { type: 'string', minLength: 1, maxLength: 128 },
        requestId: { type: 'string', minLength: 1, maxLength: 128 }
      }
    },
    BackendStop: {
      type: 'object',
      additionalProperties: false,
      required: ['kind', 'wireVersion'],
      properties: { kind: { const: 'stop' }, wireVersion: { const: 5 } }
    },
    BackendFrame: {
      oneOf: [
        { $ref: '#/$defs/BackendHello' },
        { $ref: '#/$defs/BackendInit' },
        { $ref: '#/$defs/BackendReady' },
        { $ref: '#/$defs/BackendExecute' },
        { $ref: '#/$defs/BackendReply' },
        { $ref: '#/$defs/BackendCapability' },
        { $ref: '#/$defs/BackendCapabilityReply' },
        { $ref: '#/$defs/BackendCancel' },
        { $ref: '#/$defs/BackendStop' }
      ]
    },
    RuntimePingParams: {
      type: 'object',
      properties: {},
      required: [],
      additionalProperties: false
    },
    RuntimePingResult: {},
    StorageGetParams: {
      type: 'object',
      properties: {
        key: { type: 'string', minLength: 1, maxLength: 128, pattern: '^[A-Za-z0-9_.:-]+$' }
      },
      required: ['key'],
      additionalProperties: false
    },
    StorageGetResult: {},
    StorageSetParams: {
      type: 'object',
      properties: {
        key: { type: 'string', minLength: 1, maxLength: 128, pattern: '^[A-Za-z0-9_.:-]+$' },
        value: {}
      },
      required: ['key', 'value'],
      additionalProperties: false
    },
    StorageSetResult: {},
    StorageDeleteParams: {
      type: 'object',
      properties: {
        key: { type: 'string', minLength: 1, maxLength: 128, pattern: '^[A-Za-z0-9_.:-]+$' }
      },
      required: ['key'],
      additionalProperties: false
    },
    StorageDeleteResult: {},
    StorageBatchParams: {
      type: 'object',
      properties: {
        operations: {
          type: 'array',
          minItems: 1,
          maxItems: 64,
          items: {
            oneOf: [
              {
                type: 'object',
                properties: {
                  type: { const: 'set' },
                  key: {
                    type: 'string',
                    minLength: 1,
                    maxLength: 128,
                    pattern: '^[A-Za-z0-9_.:-]+$'
                  },
                  value: {}
                },
                required: ['type', 'key', 'value'],
                additionalProperties: false
              },
              {
                type: 'object',
                properties: {
                  type: { const: 'delete' },
                  key: {
                    type: 'string',
                    minLength: 1,
                    maxLength: 128,
                    pattern: '^[A-Za-z0-9_.:-]+$'
                  }
                },
                required: ['type', 'key'],
                additionalProperties: false
              }
            ]
          }
        }
      },
      required: ['operations'],
      additionalProperties: false
    },
    StorageBatchResult: {},
    StorageListParams: {
      type: 'object',
      properties: {
        prefix: { type: 'string', minLength: 0, maxLength: 128, pattern: '^[A-Za-z0-9_.:-]*$' },
        limit: { type: 'integer', minimum: 1, maximum: 100 },
        after: { type: 'string', minLength: 1, maxLength: 128, pattern: '^[A-Za-z0-9_.:-]+$' }
      },
      required: ['prefix', 'limit'],
      additionalProperties: false
    },
    StorageListResult: {
      type: 'object',
      properties: {
        items: {
          type: 'array',
          maxItems: 100,
          items: {
            type: 'object',
            properties: {
              key: { type: 'string', minLength: 1, maxLength: 128, pattern: '^[A-Za-z0-9_.:-]+$' },
              value: {}
            },
            required: ['key', 'value'],
            additionalProperties: false
          }
        },
        nextCursor: {
          oneOf: [
            { type: 'string', minLength: 1, maxLength: 128, pattern: '^[A-Za-z0-9_.:-]+$' },
            { type: 'null' }
          ]
        }
      },
      required: ['items', 'nextCursor'],
      additionalProperties: false
    },
    StorageKeysParams: {
      type: 'object',
      properties: {
        prefix: { type: 'string', minLength: 0, maxLength: 128, pattern: '^[A-Za-z0-9_.:-]*$' },
        limit: { type: 'integer', minimum: 1, maximum: 100 },
        after: { type: 'string', minLength: 1, maxLength: 128, pattern: '^[A-Za-z0-9_.:-]+$' }
      },
      required: ['prefix', 'limit'],
      additionalProperties: false
    },
    StorageKeysResult: {
      type: 'object',
      properties: {
        items: {
          type: 'array',
          maxItems: 100,
          items: { type: 'string', minLength: 1, maxLength: 128, pattern: '^[A-Za-z0-9_.:-]+$' }
        },
        nextCursor: {
          oneOf: [
            { type: 'string', minLength: 1, maxLength: 128, pattern: '^[A-Za-z0-9_.:-]+$' },
            { type: 'null' }
          ]
        }
      },
      required: ['items', 'nextCursor'],
      additionalProperties: false
    },
    StorageReadBeginParams: {
      type: 'object',
      properties: {
        key: { type: 'string', minLength: 1, maxLength: 128, pattern: '^[A-Za-z0-9_.:-]+$' }
      },
      required: ['key'],
      additionalProperties: false
    },
    StorageReadBeginResult: {
      type: 'object',
      properties: {
        found: { type: 'boolean' },
        readId: {
          oneOf: [
            { type: 'string', minLength: 32, maxLength: 128, pattern: '^[A-Za-z0-9]+$' },
            { type: 'null' }
          ]
        },
        byteLength: { type: 'integer', minimum: 0, maximum: 4194304 }
      },
      required: ['found', 'readId', 'byteLength'],
      additionalProperties: false
    },
    StorageReadChunkParams: {
      type: 'object',
      properties: {
        readId: { type: 'string', minLength: 32, maxLength: 128, pattern: '^[A-Za-z0-9]+$' },
        offset: { type: 'integer', minimum: 0, maximum: 4194304 }
      },
      required: ['readId', 'offset'],
      additionalProperties: false
    },
    StorageReadChunkResult: {
      type: 'object',
      properties: {
        offset: { type: 'integer', minimum: 0, maximum: 4194304 },
        data: {
          type: 'string',
          minLength: 1,
          maxLength: 32768,
          pattern: '^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$'
        }
      },
      required: ['offset', 'data'],
      additionalProperties: false
    },
    StorageReadCloseParams: {
      type: 'object',
      properties: {
        readId: { type: 'string', minLength: 32, maxLength: 128, pattern: '^[A-Za-z0-9]+$' }
      },
      required: ['readId'],
      additionalProperties: false
    },
    StorageReadCloseResult: {},
    StorageWriteBeginParams: {
      type: 'object',
      properties: {
        writes: {
          type: 'array',
          maxItems: 32,
          items: {
            type: 'object',
            properties: {
              key: { type: 'string', minLength: 1, maxLength: 128, pattern: '^[A-Za-z0-9_.:-]+$' },
              byteLength: { type: 'integer', minimum: 1, maximum: 4194304 }
            },
            required: ['key', 'byteLength'],
            additionalProperties: false
          }
        },
        deletes: {
          type: 'array',
          maxItems: 32,
          items: { type: 'string', minLength: 1, maxLength: 128, pattern: '^[A-Za-z0-9_.:-]+$' }
        }
      },
      required: ['writes', 'deletes'],
      additionalProperties: false
    },
    StorageWriteBeginResult: {
      type: 'object',
      properties: {
        transactionId: { type: 'string', minLength: 32, maxLength: 128, pattern: '^[A-Za-z0-9]+$' }
      },
      required: ['transactionId'],
      additionalProperties: false
    },
    StorageWriteChunkParams: {
      type: 'object',
      properties: {
        transactionId: { type: 'string', minLength: 32, maxLength: 128, pattern: '^[A-Za-z0-9]+$' },
        key: { type: 'string', minLength: 1, maxLength: 128, pattern: '^[A-Za-z0-9_.:-]+$' },
        offset: { type: 'integer', minimum: 0, maximum: 4194304 },
        data: {
          type: 'string',
          minLength: 1,
          maxLength: 32768,
          pattern: '^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$'
        }
      },
      required: ['transactionId', 'key', 'offset', 'data'],
      additionalProperties: false
    },
    StorageWriteChunkResult: {
      type: 'object',
      properties: { receivedBytes: { type: 'integer', minimum: 1, maximum: 8388608 } },
      required: ['receivedBytes'],
      additionalProperties: false
    },
    StorageWriteCommitParams: {
      type: 'object',
      properties: {
        transactionId: { type: 'string', minLength: 32, maxLength: 128, pattern: '^[A-Za-z0-9]+$' }
      },
      required: ['transactionId'],
      additionalProperties: false
    },
    StorageWriteCommitResult: {},
    StorageWriteAbortParams: {
      type: 'object',
      properties: {
        transactionId: { type: 'string', minLength: 32, maxLength: 128, pattern: '^[A-Za-z0-9]+$' }
      },
      required: ['transactionId'],
      additionalProperties: false
    },
    StorageWriteAbortResult: {},
    ConfigGetParams: { type: 'object', properties: {}, required: [], additionalProperties: false },
    ConfigGetResult: {},
    ConfigPatchParams: {
      type: 'object',
      properties: { values: { type: 'object', additionalProperties: true } },
      required: ['values'],
      additionalProperties: false
    },
    ConfigPatchResult: {},
    TasksGetParams: {
      type: 'object',
      properties: {
        taskId: { type: 'string', minLength: 1, maxLength: 128, pattern: '^[A-Za-z0-9_.:-]+$' }
      },
      required: ['taskId'],
      additionalProperties: false
    },
    TasksGetResult: {},
    TasksControlStateParams: {
      type: 'object',
      properties: {
        taskId: { type: 'string', minLength: 1, maxLength: 128, pattern: '^[A-Za-z0-9_.:-]+$' },
        executionPaused: { type: 'boolean' }
      },
      required: ['taskId'],
      additionalProperties: false
    },
    TasksCancelParams: {
      type: 'object',
      properties: {
        taskId: { type: 'string', minLength: 1, maxLength: 128, pattern: '^[A-Za-z0-9_.:-]+$' }
      },
      required: ['taskId'],
      additionalProperties: false
    },
    TasksCancelResult: {},
    TasksListParams: {
      type: 'object',
      properties: {
        limit: { type: 'integer', minimum: 1, maximum: 20 },
        after: { type: 'string', minLength: 1, maxLength: 128, pattern: '^[A-Za-z0-9_.:-]+$' }
      },
      required: ['limit'],
      additionalProperties: false
    },
    TasksListResult: {},
    ThemeGetParams: { type: 'object', properties: {}, required: [], additionalProperties: false },
    ThemeGetResult: {},
    ThemeListParams: { type: 'object', properties: {}, required: [], additionalProperties: false },
    ThemeListResult: {},
    ThemePreviewParams: {
      type: 'object',
      properties: { theme: { $ref: '#/$defs/ThemeDefinition' } },
      required: ['theme'],
      additionalProperties: false
    },
    ThemePreviewResult: {},
    ThemeCommitParams: {
      type: 'object',
      properties: {},
      required: [],
      additionalProperties: false
    },
    ThemeCommitResult: {},
    ThemeRollbackParams: {
      type: 'object',
      properties: {},
      required: [],
      additionalProperties: false
    },
    ThemeRollbackResult: {},
    ThemeSetParams: {
      type: 'object',
      properties: { theme: { $ref: '#/$defs/ThemeDefinition' } },
      required: ['theme'],
      additionalProperties: false
    },
    ThemeSetResult: {},
    DialogOpenParams: {
      type: 'object',
      properties: {
        type: { enum: ['file', 'folder'] },
        multiple: { type: 'boolean' },
        extensions: {
          type: 'array',
          maxItems: 32,
          items: { type: 'string', minLength: 1, maxLength: 16, pattern: '^[A-Za-z0-9]+$' }
        }
      },
      required: ['type'],
      additionalProperties: false
    },
    DialogOpenResult: {},
    DialogConfirmParams: {
      type: 'object',
      properties: {
        title: { type: 'string', minLength: 1, maxLength: 200 },
        message: { type: 'string', minLength: 1, maxLength: 4000 },
        confirmLabel: { type: 'string', minLength: 1, maxLength: 80 },
        cancelLabel: { type: 'string', minLength: 1, maxLength: 80 }
      },
      required: ['title', 'message'],
      additionalProperties: false
    },
    DialogConfirmResult: {},
    NotificationShowParams: {
      type: 'object',
      properties: {
        title: { type: 'string', minLength: 1, maxLength: 200 },
        body: { type: 'string', maxLength: 4000 }
      },
      required: ['title', 'body'],
      additionalProperties: false
    },
    NotificationShowResult: {},
    PluginDataMigration: {
      type: 'object',
      additionalProperties: false,
      required: ['fromPluginVersion', 'summary'],
      properties: {
        fromPluginVersion: { $ref: '#/$defs/VersionRange' },
        summary: { type: 'string', minLength: 1, maxLength: 1000 }
      }
    },
    Manifest: {
      type: 'object',
      additionalProperties: false,
      required: [
        'manifestVersion',
        'sdkApiVersion',
        'id',
        'version',
        'displayName',
        'description',
        'publisher',
        'minHostVersion',
        'sdk',
        'permissions',
        'background',
        'contributes',
        'exports',
        'dependencies',
        'resources',
        'files'
      ],
      properties: {
        manifestVersion: { const: 7 },
        sdkApiVersion: { const: 7 },
        id: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        version: { type: 'string', minLength: 1, maxLength: 100, format: 'semver-without-build' },
        displayName: { type: 'string', minLength: 1, maxLength: 100 },
        description: { type: 'string', maxLength: 2000 },
        publisher: { $ref: '#/$defs/Publisher' },
        minHostVersion: {
          type: 'string',
          minLength: 1,
          maxLength: 100,
          format: 'semver-without-build'
        },
        dataMigration: { $ref: '#/$defs/PluginDataMigration' },
        sdk: { $ref: '#/$defs/ApiRange' },
        renderer: { type: 'string', minLength: 1, maxLength: 240, format: 'package-path' },
        backend: { $ref: '#/$defs/Backend' },
        permissions: {
          type: 'array',
          items: {
            enum: [
              'storage:read',
              'logging:write',
              'events:publish',
              'events:subscribe',
              'storage:write',
              'tasks:read',
              'tasks:control',
              'theme:read',
              'theme:write',
              'theme:assets',
              'dialog',
              'notification',
              'clipboard',
              'files:read',
              'files:publish',
              'tasks:execute',
              'browser:downloads',
              'network:fetch',
              'process:run',
              'network:download',
              'runtime:execute',
              'native:publish',
              'files:write'
            ]
          },
          maxItems: 128,
          uniqueItems: true
        },
        background: { type: 'boolean' },
        backgroundIntervalMs: { type: 'integer', minimum: 1000, maximum: 60000 },
        contributes: { $ref: '#/$defs/Contributions' },
        exports: { type: 'array', items: { $ref: '#/$defs/ServiceExport' }, maxItems: 64 },
        dependencies: { type: 'array', items: { $ref: '#/$defs/ServiceDependency' }, maxItems: 64 },
        resources: { type: 'array', items: { $ref: '#/$defs/ResourceDependency' }, maxItems: 64 },
        files: { type: 'array', items: { $ref: '#/$defs/FileEntry' }, maxItems: 5000, minItems: 1 },
        config: { type: 'object', additionalProperties: true },
        tools: { type: 'array', items: { $ref: '#/$defs/ToolDeclaration' }, maxItems: 16 },
        runtimeCapabilities: {
          type: 'array',
          items: { $ref: '#/$defs/RuntimeCapability' },
          maxItems: 16
        },
        runtimeRequirements: {
          type: 'array',
          items: { $ref: '#/$defs/RuntimeRequirement' },
          maxItems: 16
        }
      }
    },
    ResourceManifest: {
      type: 'object',
      additionalProperties: false,
      required: [
        'resourceManifestVersion',
        'id',
        'pluginId',
        'version',
        'kind',
        'containsNativeCode',
        'source',
        'license',
        'pluginVersion',
        'os',
        'arch',
        'files',
        'publisher'
      ],
      properties: {
        resourceManifestVersion: { const: 1 },
        id: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        pluginId: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        version: { type: 'string', minLength: 1, maxLength: 100, format: 'semver-without-build' },
        kind: { enum: ['model', 'runtime', 'data'] },
        containsNativeCode: { type: 'boolean' },
        source: { type: 'string', minLength: 1, maxLength: 2048 },
        license: { type: 'string', minLength: 1, maxLength: 2000 },
        pluginVersion: { $ref: '#/$defs/VersionRange' },
        os: { const: 'windows' },
        arch: { const: 'x86_64' },
        files: {
          type: 'array',
          items: { $ref: '#/$defs/FileEntry' },
          maxItems: 20000,
          minItems: 1
        },
        publisher: { $ref: '#/$defs/Publisher' },
        runtimeIdentity: { $ref: '#/$defs/RuntimeIdentity' }
      }
    },
    RendererAppearance: {
      type: 'object',
      properties: {
        mode: { enum: ['light', 'dark'] },
        cssVars: {
          type: 'object',
          properties: {
            '--ob-mode': { type: 'string', maxLength: 512 },
            '--ob-theme-id': { type: 'string', maxLength: 512 },
            '--ob-color-primary-contrast': { type: 'string', maxLength: 512 },
            '--ob-color-success-border': { type: 'string', maxLength: 512 },
            '--ob-color-warning-border': { type: 'string', maxLength: 512 },
            '--ob-color-error-border': { type: 'string', maxLength: 512 },
            '--ob-color-bg': { type: 'string', maxLength: 512 },
            '--ob-color-bg-layout': { type: 'string', maxLength: 512 },
            '--ob-color-bg-container': { type: 'string', maxLength: 512 },
            '--ob-color-bg-elevated': { type: 'string', maxLength: 512 },
            '--ob-color-primary': { type: 'string', maxLength: 512 },
            '--ob-color-primary-hover': { type: 'string', maxLength: 512 },
            '--ob-color-primary-bg': { type: 'string', maxLength: 512 },
            '--ob-color-text': { type: 'string', maxLength: 512 },
            '--ob-color-text-secondary': { type: 'string', maxLength: 512 },
            '--ob-color-text-tertiary': { type: 'string', maxLength: 512 },
            '--ob-color-border': { type: 'string', maxLength: 512 },
            '--ob-color-border-secondary': { type: 'string', maxLength: 512 },
            '--ob-color-success': { type: 'string', maxLength: 512 },
            '--ob-color-success-bg': { type: 'string', maxLength: 512 },
            '--ob-color-warning': { type: 'string', maxLength: 512 },
            '--ob-color-warning-bg': { type: 'string', maxLength: 512 },
            '--ob-color-error': { type: 'string', maxLength: 512 },
            '--ob-color-error-bg': { type: 'string', maxLength: 512 },
            '--ob-color-link': { type: 'string', maxLength: 512 },
            '--ob-radius': { type: 'string', maxLength: 512 },
            '--ob-font-family': { type: 'string', maxLength: 512 },
            '--ob-colorBg': { type: 'string', maxLength: 512 },
            '--ob-colorBgLayout': { type: 'string', maxLength: 512 },
            '--ob-colorBgContainer': { type: 'string', maxLength: 512 },
            '--ob-colorBgElevated': { type: 'string', maxLength: 512 },
            '--ob-colorPrimary': { type: 'string', maxLength: 512 },
            '--ob-colorPrimaryHover': { type: 'string', maxLength: 512 },
            '--ob-colorPrimaryBg': { type: 'string', maxLength: 512 },
            '--ob-colorText': { type: 'string', maxLength: 512 },
            '--ob-colorTextSecondary': { type: 'string', maxLength: 512 },
            '--ob-colorTextTertiary': { type: 'string', maxLength: 512 },
            '--ob-colorBorder': { type: 'string', maxLength: 512 },
            '--ob-colorBorderSecondary': { type: 'string', maxLength: 512 },
            '--ob-colorSuccess': { type: 'string', maxLength: 512 },
            '--ob-colorSuccessBg': { type: 'string', maxLength: 512 },
            '--ob-colorWarning': { type: 'string', maxLength: 512 },
            '--ob-colorWarningBg': { type: 'string', maxLength: 512 },
            '--ob-colorError': { type: 'string', maxLength: 512 },
            '--ob-colorErrorBg': { type: 'string', maxLength: 512 },
            '--ob-colorLink': { type: 'string', maxLength: 512 },
            '--ob-borderRadius': { type: 'string', maxLength: 512 },
            '--ob-fontFamily': { type: 'string', maxLength: 512 }
          },
          required: [
            '--ob-mode',
            '--ob-theme-id',
            '--ob-color-primary-contrast',
            '--ob-color-success-border',
            '--ob-color-warning-border',
            '--ob-color-error-border',
            '--ob-color-bg',
            '--ob-color-bg-layout',
            '--ob-color-bg-container',
            '--ob-color-bg-elevated',
            '--ob-color-primary',
            '--ob-color-primary-hover',
            '--ob-color-primary-bg',
            '--ob-color-text',
            '--ob-color-text-secondary',
            '--ob-color-text-tertiary',
            '--ob-color-border',
            '--ob-color-border-secondary',
            '--ob-color-success',
            '--ob-color-success-bg',
            '--ob-color-warning',
            '--ob-color-warning-bg',
            '--ob-color-error',
            '--ob-color-error-bg',
            '--ob-color-link',
            '--ob-radius',
            '--ob-font-family',
            '--ob-colorBg',
            '--ob-colorBgLayout',
            '--ob-colorBgContainer',
            '--ob-colorBgElevated',
            '--ob-colorPrimary',
            '--ob-colorPrimaryHover',
            '--ob-colorPrimaryBg',
            '--ob-colorText',
            '--ob-colorTextSecondary',
            '--ob-colorTextTertiary',
            '--ob-colorBorder',
            '--ob-colorBorderSecondary',
            '--ob-colorSuccess',
            '--ob-colorSuccessBg',
            '--ob-colorWarning',
            '--ob-colorWarningBg',
            '--ob-colorError',
            '--ob-colorErrorBg',
            '--ob-colorLink',
            '--ob-borderRadius',
            '--ob-fontFamily'
          ],
          additionalProperties: false
        }
      },
      required: ['mode', 'cssVars'],
      additionalProperties: false
    },
    TaskSnapshot: {
      type: 'object',
      properties: {
        taskId: { type: 'string', minLength: 1, maxLength: 128 },
        status: {
          enum: ['queued', 'running', 'paused', 'succeeded', 'failed', 'cancelled', 'interrupted']
        },
        sequence: { type: 'integer', minimum: 0, maximum: 9007199254740991 },
        cancelRequested: { type: 'boolean' },
        resultRefs: { type: 'array', maxItems: 32, items: { type: 'string', maxLength: 2048 } },
        resourceKey: { type: 'string', maxLength: 256 },
        error: {},
        progress: {},
        publication: {},
        checkpoint: {},
        initiatorId: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        providerId: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' }
      },
      required: [
        'taskId',
        'status',
        'sequence',
        'cancelRequested',
        'resultRefs',
        'resourceKey',
        'initiatorId',
        'providerId'
      ],
      additionalProperties: true
    },
    SignatureRecord: {
      type: 'object',
      additionalProperties: false,
      properties: {
        signatureVersion: { const: 1 },
        publisherId: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        keyId: { type: 'string', minLength: 1, maxLength: 100 },
        signature: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
          pattern: '^[A-Za-z0-9+/]{86}==$'
        }
      },
      required: ['signatureVersion', 'publisherId', 'keyId', 'signature']
    },
    NetworkFetchParams: {
      type: 'object',
      additionalProperties: false,
      properties: {
        url: { type: 'string', minLength: 1, maxLength: 2048 },
        method: { enum: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD'] },
        headers: { type: 'object', additionalProperties: true },
        body: { type: 'string', maxLength: 32768 }
      },
      required: ['url', 'method']
    },
    NetworkFetchResult: {
      type: 'object',
      additionalProperties: false,
      properties: {
        status: { type: 'integer', minimum: 100, maximum: 599 },
        body: { type: 'string', maxLength: 32768 },
        headers: { type: 'object', additionalProperties: true }
      },
      required: ['status', 'body', 'headers']
    },
    FileHandler: {
      type: 'object',
      additionalProperties: false,
      required: ['extensions'],
      properties: {
        extensions: {
          type: 'array',
          minItems: 1,
          maxItems: 64,
          uniqueItems: true,
          items: { type: 'string', minLength: 1, maxLength: 20, pattern: '^[a-z0-9]+$' }
        }
      }
    },
    ThemeLayout: {
      type: 'object',
      properties: {
        navigation: { enum: ['rail', 'top', 'menu'] },
        density: { enum: ['comfortable', 'compact'] },
        sidebarWidth: { type: 'integer', minimum: 144, maximum: 360 },
        contentPadding: { type: 'integer', minimum: 0, maximum: 48 },
        contentMaxWidth: { type: 'integer', minimum: 640, maximum: 2560 },
        cardGap: { type: 'integer', minimum: 4, maximum: 40 }
      },
      required: [],
      additionalProperties: false
    },
    ThemeComponents: {
      type: 'object',
      properties: {
        buttonRadius: { type: 'integer', minimum: 0, maximum: 32 },
        cardRadius: { type: 'integer', minimum: 0, maximum: 40 },
        inputRadius: { type: 'integer', minimum: 0, maximum: 24 },
        borderWidth: { type: 'integer', minimum: 0, maximum: 6 },
        surfaceShadow: { enum: ['none', 'soft', 'hard'] },
        buttonSkew: { type: 'number', minimum: -12, maximum: 12 },
        headingWeight: { type: 'integer', minimum: 400, maximum: 900 }
      },
      required: [],
      additionalProperties: false
    },
    ThemeMotion: {
      type: 'object',
      properties: {
        level: { enum: ['full', 'reduced', 'off'] },
        transition: { enum: ['none', 'fade', 'slide'] },
        durationMs: { type: 'integer', minimum: 0, maximum: 600 }
      },
      required: [],
      additionalProperties: false
    },
    ThemePoint: {
      type: 'object',
      properties: {
        x: { type: 'number', minimum: 0, maximum: 100 },
        y: { type: 'number', minimum: 0, maximum: 100 }
      },
      required: ['x', 'y'],
      additionalProperties: false
    },
    ThemeLayer: {
      type: 'object',
      properties: {
        id: { type: 'string', minLength: 1, maxLength: 64, pattern: '^[a-zA-Z][a-zA-Z0-9_-]*$' },
        type: { enum: ['shape', 'image', 'text'] },
        scope: { enum: ['shell', 'home', 'workspace'] },
        x: { type: 'number', minimum: -100, maximum: 100 },
        y: { type: 'number', minimum: -100, maximum: 100 },
        width: { type: 'number', minimum: 1, maximum: 200 },
        height: { type: 'number', minimum: 1, maximum: 200 },
        rotation: { type: 'number', minimum: -180, maximum: 180 },
        opacity: { type: 'number', minimum: 0, maximum: 1 },
        order: { type: 'integer', minimum: 0, maximum: 31 },
        color: {
          type: 'string',
          minLength: 1,
          maxLength: 128,
          pattern:
            '^(#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})|rgba?\\([0-9.,\\s]+\\))$'
        },
        shape: { enum: ['rectangle', 'ellipse', 'polygon'] },
        points: { type: 'array', items: { $ref: '#/$defs/ThemePoint' }, minItems: 3, maxItems: 12 },
        text: { type: 'string', minLength: 0, maxLength: 160 },
        assetId: { type: 'string', pattern: '^[a-f0-9]{64}$', minLength: 64, maxLength: 64 },
        motion: { enum: ['none', 'float', 'tilt'] },
        durationMs: { type: 'integer', minimum: 200, maximum: 10000 }
      },
      required: [
        'id',
        'type',
        'scope',
        'x',
        'y',
        'width',
        'height',
        'rotation',
        'opacity',
        'order'
      ],
      additionalProperties: false
    },
    ThemeFont: {
      type: 'object',
      properties: {
        assetId: { type: 'string', pattern: '^[a-f0-9]{64}$', minLength: 64, maxLength: 64 },
        family: {
          type: 'string',
          minLength: 1,
          maxLength: 80,
          pattern: '^[A-Za-z][A-Za-z0-9 _-]*$'
        }
      },
      required: ['assetId', 'family'],
      additionalProperties: false
    },
    ThemeDesign: {
      type: 'object',
      properties: {
        version: { const: 2 },
        layout: { $ref: '#/$defs/ThemeLayout' },
        components: { $ref: '#/$defs/ThemeComponents' },
        motion: { $ref: '#/$defs/ThemeMotion' },
        layers: { type: 'array', items: { $ref: '#/$defs/ThemeLayer' }, minItems: 0, maxItems: 32 },
        assets: {
          type: 'array',
          items: { type: 'string', pattern: '^[a-f0-9]{64}$', minLength: 64, maxLength: 64 },
          minItems: 0,
          maxItems: 32,
          uniqueItems: true
        },
        fonts: { type: 'array', items: { $ref: '#/$defs/ThemeFont' }, minItems: 0, maxItems: 8 },
        css: { type: 'string', minLength: 0, maxLength: 8192 }
      },
      required: ['version'],
      additionalProperties: false
    },
    ThemeDefinition: {
      type: 'object',
      properties: {
        id: { type: 'string', minLength: 1, maxLength: 64 },
        name: { type: 'string', minLength: 1, maxLength: 80 },
        mode: { enum: ['light', 'dark'] },
        tokens: {
          type: 'object',
          properties: {
            colorBg: {
              type: 'string',
              minLength: 1,
              maxLength: 128,
              pattern:
                '^(#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})|rgba?\\([0-9.,\\s]+\\))$'
            },
            colorBgLayout: {
              type: 'string',
              minLength: 1,
              maxLength: 128,
              pattern:
                '^(#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})|rgba?\\([0-9.,\\s]+\\))$'
            },
            colorBgContainer: {
              type: 'string',
              minLength: 1,
              maxLength: 128,
              pattern:
                '^(#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})|rgba?\\([0-9.,\\s]+\\))$'
            },
            colorBgElevated: {
              type: 'string',
              minLength: 1,
              maxLength: 128,
              pattern:
                '^(#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})|rgba?\\([0-9.,\\s]+\\))$'
            },
            colorPrimary: {
              type: 'string',
              minLength: 1,
              maxLength: 128,
              pattern:
                '^(#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})|rgba?\\([0-9.,\\s]+\\))$'
            },
            colorPrimaryHover: {
              type: 'string',
              minLength: 1,
              maxLength: 128,
              pattern:
                '^(#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})|rgba?\\([0-9.,\\s]+\\))$'
            },
            colorPrimaryBg: {
              type: 'string',
              minLength: 1,
              maxLength: 128,
              pattern:
                '^(#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})|rgba?\\([0-9.,\\s]+\\))$'
            },
            colorText: {
              type: 'string',
              minLength: 1,
              maxLength: 128,
              pattern:
                '^(#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})|rgba?\\([0-9.,\\s]+\\))$'
            },
            colorTextSecondary: {
              type: 'string',
              minLength: 1,
              maxLength: 128,
              pattern:
                '^(#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})|rgba?\\([0-9.,\\s]+\\))$'
            },
            colorTextTertiary: {
              type: 'string',
              minLength: 1,
              maxLength: 128,
              pattern:
                '^(#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})|rgba?\\([0-9.,\\s]+\\))$'
            },
            colorBorder: {
              type: 'string',
              minLength: 1,
              maxLength: 128,
              pattern:
                '^(#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})|rgba?\\([0-9.,\\s]+\\))$'
            },
            colorBorderSecondary: {
              type: 'string',
              minLength: 1,
              maxLength: 128,
              pattern:
                '^(#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})|rgba?\\([0-9.,\\s]+\\))$'
            },
            colorSuccess: {
              type: 'string',
              minLength: 1,
              maxLength: 128,
              pattern:
                '^(#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})|rgba?\\([0-9.,\\s]+\\))$'
            },
            colorSuccessBg: {
              type: 'string',
              minLength: 1,
              maxLength: 128,
              pattern:
                '^(#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})|rgba?\\([0-9.,\\s]+\\))$'
            },
            colorWarning: {
              type: 'string',
              minLength: 1,
              maxLength: 128,
              pattern:
                '^(#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})|rgba?\\([0-9.,\\s]+\\))$'
            },
            colorWarningBg: {
              type: 'string',
              minLength: 1,
              maxLength: 128,
              pattern:
                '^(#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})|rgba?\\([0-9.,\\s]+\\))$'
            },
            colorError: {
              type: 'string',
              minLength: 1,
              maxLength: 128,
              pattern:
                '^(#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})|rgba?\\([0-9.,\\s]+\\))$'
            },
            colorErrorBg: {
              type: 'string',
              minLength: 1,
              maxLength: 128,
              pattern:
                '^(#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})|rgba?\\([0-9.,\\s]+\\))$'
            },
            colorLink: {
              type: 'string',
              minLength: 1,
              maxLength: 128,
              pattern:
                '^(#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})|rgba?\\([0-9.,\\s]+\\))$'
            },
            borderRadius: { type: 'number', minimum: 0, maximum: 32 },
            fontFamily: { type: 'string', minLength: 1, maxLength: 512, pattern: '^[^;<>\\\\]+$' }
          },
          required: [
            'colorBg',
            'colorBgLayout',
            'colorBgContainer',
            'colorBgElevated',
            'colorPrimary',
            'colorPrimaryHover',
            'colorPrimaryBg',
            'colorText',
            'colorTextSecondary',
            'colorTextTertiary',
            'colorBorder',
            'colorBorderSecondary',
            'colorSuccess',
            'colorSuccessBg',
            'colorWarning',
            'colorWarningBg',
            'colorError',
            'colorErrorBg',
            'colorLink',
            'borderRadius',
            'fontFamily'
          ],
          additionalProperties: false
        },
        design: { $ref: '#/$defs/ThemeDesign' }
      },
      required: ['id', 'name', 'mode', 'tokens'],
      additionalProperties: false
    },
    ThemeAsset: {
      type: 'object',
      properties: {
        id: { type: 'string', pattern: '^[a-f0-9]{64}$', minLength: 64, maxLength: 64 },
        name: { type: 'string', minLength: 1, maxLength: 240 },
        kind: { enum: ['image', 'font'] },
        mime: {
          enum: ['image/png', 'image/jpeg', 'image/webp', 'font/ttf', 'font/otf', 'font/woff2']
        },
        bytes: { type: 'integer', minimum: 1, maximum: 33554432 },
        url: { type: 'string', minLength: 1, maxLength: 2048 },
        license: { type: 'string', minLength: 1, maxLength: 120 },
        source: { type: 'string', minLength: 0, maxLength: 2048 },
        notice: { type: 'string', maxLength: 16384 }
      },
      required: ['id', 'name', 'kind', 'mime', 'bytes', 'url', 'license'],
      additionalProperties: false
    },
    ThemeAssetImportParams: {
      type: 'object',
      properties: {
        fileRef: { type: 'string', minLength: 1, maxLength: 128 },
        license: { type: 'string', minLength: 1, maxLength: 120 },
        notice: { type: 'string', minLength: 0, maxLength: 16384 },
        source: { type: 'string', minLength: 0, maxLength: 2048 }
      },
      required: ['fileRef', 'license'],
      additionalProperties: false
    },
    ThemeBundledAssetImportParams: {
      type: 'object',
      properties: {
        path: { type: 'string', minLength: 1, maxLength: 512 },
        license: { type: 'string', minLength: 1, maxLength: 120 },
        notice: { type: 'string', minLength: 0, maxLength: 16384 },
        source: { type: 'string', minLength: 0, maxLength: 2048 }
      },
      required: ['path', 'license'],
      additionalProperties: false
    },
    ThemeAssetGetParams: {
      type: 'object',
      properties: {
        id: { type: 'string', pattern: '^[a-f0-9]{64}$', minLength: 64, maxLength: 64 }
      },
      required: ['id'],
      additionalProperties: false
    },
    ThemeAssetListParams: {
      type: 'object',
      properties: {
        after: { type: 'string', pattern: '^[a-f0-9]{64}$', minLength: 64, maxLength: 64 },
        limit: { type: 'integer', minimum: 1, maximum: 16 }
      },
      required: [],
      additionalProperties: false
    },
    ThemeAssetListResult: {
      type: 'object',
      properties: {
        assets: { type: 'array', items: { $ref: '#/$defs/ThemeAsset' }, minItems: 0, maxItems: 16 },
        next: {
          oneOf: [
            { type: 'string', pattern: '^[a-f0-9]{64}$', minLength: 64, maxLength: 64 },
            { type: 'null' }
          ]
        }
      },
      required: ['assets', 'next'],
      additionalProperties: false
    },
    RendererThemeStyle: {
      type: 'object',
      properties: {
        version: { const: 2 },
        css: { type: 'string', minLength: 0, maxLength: 49152 },
        motion: { enum: ['full', 'reduced', 'off'] },
        layers: {
          type: 'array',
          maxItems: 32,
          items: {
            type: 'object',
            properties: {
              id: {
                type: 'string',
                pattern: '^[a-zA-Z][a-zA-Z0-9_-]*$',
                minLength: 1,
                maxLength: 64
              },
              scope: { enum: ['shell', 'home', 'workspace'] },
              text: { type: 'string', maxLength: 160 }
            },
            required: ['id', 'scope', 'text'],
            additionalProperties: false
          }
        }
      },
      required: ['version', 'css', 'motion', 'layers'],
      additionalProperties: false
    },
    ToolDeclaration: {
      type: 'object',
      additionalProperties: false,
      required: ['id', 'resourceId', 'entry'],
      properties: {
        id: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        resourceId: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        entry: { type: 'string', minLength: 1, maxLength: 240, format: 'package-path' }
      }
    },
    ProcessRunParams: {
      type: 'object',
      additionalProperties: false,
      required: ['toolId', 'args'],
      properties: {
        toolId: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        args: {
          type: 'array',
          items: { type: 'string', minLength: 0, maxLength: 1024 },
          maxItems: 32
        },
        stdin: { type: 'string', minLength: 0, maxLength: 5464 },
        timeoutMs: { type: 'integer', minimum: 100, maximum: 60000 },
        workingDirectory: { type: 'string', minLength: 1, maxLength: 64, since: '2.2.0-beta.7' },
        environment: {
          type: 'object',
          additionalProperties: { type: 'string', maxLength: 4096 },
          since: '2.2.0-beta.7'
        }
      }
    },
    ProcessResult: {
      type: 'object',
      additionalProperties: false,
      required: ['exitCode', 'stdout', 'stderr'],
      properties: {
        exitCode: { type: 'integer', minimum: 0, maximum: 4294967295 },
        stdout: { type: 'string', minLength: 0, maxLength: 10924 },
        stderr: { type: 'string', minLength: 0, maxLength: 10924 }
      }
    },
    RuntimeStatus: {
      type: 'object',
      additionalProperties: false,
      required: ['id', 'resourceId', 'state'],
      properties: {
        id: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        resourceId: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        state: { enum: ['ready', 'missing'] },
        version: { type: 'string', minLength: 1, maxLength: 100, format: 'semver-without-build' }
      }
    },
    FileInfo: {
      type: 'object',
      additionalProperties: false,
      required: ['name', 'kind', 'bytes'],
      properties: {
        name: { type: 'string', minLength: 1, maxLength: 240 },
        kind: { enum: ['file', 'directory'] },
        bytes: { type: 'integer', minimum: 0, maximum: 17179869184 }
      }
    },
    FileWriteResultParams: {
      type: 'object',
      additionalProperties: false,
      required: ['name', 'data'],
      properties: {
        name: { type: 'string', minLength: 1, maxLength: 240, format: 'package-path' },
        data: { type: 'string', minLength: 0, maxLength: 32768 }
      }
    },
    NetworkDownloadParams: {
      type: 'object',
      additionalProperties: false,
      required: ['url', 'name', 'bytes', 'sha256'],
      properties: {
        url: { type: 'string', minLength: 1, maxLength: 8192 },
        name: { type: 'string', minLength: 1, maxLength: 240, format: 'package-path' },
        bytes: { type: 'integer', minimum: 0, maximum: 1073741824 },
        sha256: { type: 'string', minLength: 64, maxLength: 64, pattern: '^[a-f0-9]{64}$' }
      }
    },
    StorageUsage: {
      type: 'object',
      additionalProperties: false,
      required: ['usedBytes', 'quotaBytes'],
      properties: {
        usedBytes: { type: 'integer', minimum: 0, maximum: 9007199254740991 },
        quotaBytes: { type: 'integer', minimum: 1, maximum: 9007199254740991 }
      }
    },
    CommandPlacement: { enum: ['toolbar', 'sidebar', 'contextMenu', 'status'] },
    CapabilityAvailability: {
      type: 'object',
      additionalProperties: false,
      required: ['id', 'state'],
      properties: {
        id: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        state: {
          enum: ['registered', 'starting', 'ready', 'failed', 'stopping', 'stopped', 'unavailable']
        },
        providerId: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        providerVersion: { type: 'string', maxLength: 100 },
        version: { type: 'string', maxLength: 100 },
        error: { $ref: '#/$defs/RpcError' }
      }
    },
    PlatformMethodContract: {
      type: 'object',
      additionalProperties: false,
      required: ['name', 'permission', 'contexts', 'paramsSchema', 'resultSchema'],
      properties: {
        name: { type: 'string', maxLength: 128 },
        permission: { oneOf: [{ type: 'null' }, { type: 'string', maxLength: 64 }] },
        contexts: { type: 'array', items: { enum: ['renderer', 'backend'] }, maxItems: 2 },
        paramsSchema: { type: 'string', maxLength: 200 },
        resultSchema: { type: 'string', maxLength: 200 }
      }
    },
    CapabilityDescription: {
      type: 'object',
      additionalProperties: false,
      required: ['availability'],
      properties: {
        availability: { $ref: '#/$defs/CapabilityAvailability' },
        binding: { $ref: '#/$defs/CapabilityBinding' },
        kind: { enum: ['host', 'plugin', 'runtime'] },
        methodContracts: {
          type: 'array',
          items: { $ref: '#/$defs/PlatformMethodContract' },
          maxItems: 128
        },
        environment: { $ref: '#/$defs/RuntimeEnvironment' }
      }
    },
    CapabilityListParams: {
      type: 'object',
      additionalProperties: false,
      required: [],
      properties: {
        after: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        limit: { type: 'integer', minimum: 1, maximum: 16, default: 16 }
      }
    },
    CapabilityPage: {
      type: 'object',
      additionalProperties: false,
      required: ['items'],
      properties: {
        items: { type: 'array', items: { $ref: '#/$defs/CapabilityAvailability' }, maxItems: 16 },
        next: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' }
      }
    },
    RuntimeCapability: {
      type: 'object',
      additionalProperties: false,
      required: ['capabilityId', 'toolId', 'engine'],
      properties: {
        capabilityId: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        toolId: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        engine: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' }
      }
    },
    NativePublicationParams: {
      type: 'object',
      additionalProperties: false,
      required: ['taskId', 'stage', 'target', 'replace', 'terminal'],
      properties: {
        taskId: { type: 'string', minLength: 1, maxLength: 128 },
        stage: { type: 'string', minLength: 1, maxLength: 32760 },
        target: { type: 'string', minLength: 1, maxLength: 32760 },
        replace: { type: 'boolean' },
        terminal: { type: 'boolean' },
        reference: { type: 'string', minLength: 1, maxLength: 32760 }
      }
    },
    NativePublicationResult: {
      type: 'object',
      additionalProperties: false,
      required: ['path'],
      properties: { path: { type: 'string', minLength: 1, maxLength: 32760 } }
    },
    FileChildParams: {
      type: 'object',
      additionalProperties: false,
      required: ['ref', 'path'],
      properties: {
        ref: { type: 'string', minLength: 1, maxLength: 64 },
        path: { type: 'string', minLength: 1, maxLength: 1024 }
      }
    },
    FileDirectoryCreateParams: {
      type: 'object',
      additionalProperties: false,
      required: ['ref', 'name'],
      properties: {
        ref: { type: 'string', minLength: 1, maxLength: 64 },
        name: { type: 'string', minLength: 1, maxLength: 240 }
      }
    },
    FileWalkParams: {
      type: 'object',
      additionalProperties: false,
      required: ['ref'],
      properties: {
        ref: { type: 'string', minLength: 1, maxLength: 64 },
        recursive: { type: 'boolean', default: false },
        after: { type: 'string', minLength: 1, maxLength: 1024 },
        limit: { type: 'integer', minimum: 1, maximum: 16, default: 16 }
      }
    },
    FileWalkEntry: {
      type: 'object',
      additionalProperties: false,
      required: ['path', 'info'],
      properties: {
        path: { type: 'string', minLength: 1, maxLength: 1024 },
        info: { $ref: '#/$defs/FileInfo' }
      }
    },
    FileWalkPage: {
      type: 'object',
      additionalProperties: false,
      required: ['items'],
      properties: {
        items: { type: 'array', items: { $ref: '#/$defs/FileWalkEntry' }, maxItems: 16 },
        next: { type: 'string', minLength: 1, maxLength: 1024 }
      }
    },
    FileTransferParams: {
      type: 'object',
      additionalProperties: false,
      required: ['ref', 'directory', 'name'],
      properties: {
        ref: { type: 'string', minLength: 1, maxLength: 64 },
        directory: { type: 'string', minLength: 1, maxLength: 64 },
        name: { type: 'string', minLength: 1, maxLength: 240 },
        replace: { type: 'boolean', default: false },
        recursive: { type: 'boolean', default: false }
      }
    },
    FileRemoveParams: {
      type: 'object',
      additionalProperties: false,
      required: ['ref'],
      properties: {
        ref: { type: 'string', minLength: 1, maxLength: 64 },
        recursive: { type: 'boolean', default: false }
      }
    },
    FileTemporaryParams: {
      type: 'object',
      additionalProperties: false,
      required: ['kind', 'name'],
      properties: {
        kind: { enum: ['file', 'directory'] },
        name: { type: 'string', minLength: 1, maxLength: 240 }
      }
    },
    FileReferenceParams: {
      type: 'object',
      additionalProperties: false,
      required: ['ref'],
      properties: { ref: { type: 'string', minLength: 1, maxLength: 64 } }
    },
    FileWriteManagedParams: {
      type: 'object',
      additionalProperties: false,
      required: ['name'],
      properties: {
        name: { type: 'string', minLength: 1, maxLength: 240 },
        bytes: { type: 'integer', minimum: 0, maximum: 17179869184 }
      }
    },
    FileWriteDirectoryParams: {
      type: 'object',
      additionalProperties: false,
      required: ['directory', 'name'],
      properties: {
        directory: { type: 'string', minLength: 1, maxLength: 64 },
        name: { type: 'string', minLength: 1, maxLength: 240 },
        bytes: { type: 'integer', minimum: 0, maximum: 17179869184 },
        replace: { type: 'boolean', default: false }
      }
    },
    FileWriteTargetParams: {
      type: 'object',
      additionalProperties: false,
      required: ['ref'],
      properties: {
        ref: { type: 'string', minLength: 1, maxLength: 64 },
        bytes: { type: 'integer', minimum: 0, maximum: 17179869184 },
        replace: { type: 'boolean', default: false }
      }
    },
    FileWriteOpenParams: {
      oneOf: [
        { $ref: '#/$defs/FileWriteManagedParams' },
        { $ref: '#/$defs/FileWriteDirectoryParams' },
        { $ref: '#/$defs/FileWriteTargetParams' }
      ]
    },
    FileWriteStream: {
      type: 'object',
      additionalProperties: false,
      required: ['streamId'],
      properties: { streamId: { type: 'string', minLength: 1, maxLength: 64 } }
    },
    FileWriteChunkParams: {
      type: 'object',
      additionalProperties: false,
      required: ['streamId', 'data'],
      properties: {
        streamId: { type: 'string', minLength: 1, maxLength: 64 },
        data: { type: 'string', maxLength: 32768 }
      }
    },
    FileWriteChunkResult: {
      type: 'object',
      additionalProperties: false,
      required: ['bytes'],
      properties: { bytes: { type: 'integer', minimum: 0, maximum: 17179869184 } }
    },
    FileWatchParams: {
      type: 'object',
      additionalProperties: false,
      required: ['ref'],
      properties: {
        ref: { type: 'string', minLength: 1, maxLength: 64 },
        recursive: { type: 'boolean', default: false }
      }
    },
    FileWatch: {
      type: 'object',
      additionalProperties: false,
      required: ['watchId'],
      properties: { watchId: { type: 'string', minLength: 1, maxLength: 64 } }
    },
    FileWatchIdParams: {
      type: 'object',
      additionalProperties: false,
      required: ['watchId'],
      properties: { watchId: { type: 'string', minLength: 1, maxLength: 64 } }
    },
    FileWatchEvent: {
      type: 'object',
      additionalProperties: false,
      required: ['path', 'kind'],
      properties: {
        path: { type: 'string', minLength: 1, maxLength: 1024 },
        kind: { enum: ['created', 'modified', 'removed'] }
      }
    },
    FileWatchPoll: {
      type: 'object',
      additionalProperties: false,
      required: ['events', 'overflow'],
      properties: {
        events: { type: 'array', items: { $ref: '#/$defs/FileWatchEvent' }, maxItems: 16 },
        overflow: { type: 'boolean' }
      }
    },
    RuntimeRequirement: {
      type: 'object',
      additionalProperties: false,
      required: ['capabilityId', 'engine', 'version'],
      properties: {
        capabilityId: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        engine: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        version: { $ref: '#/$defs/VersionRange' }
      }
    },
    RuntimeEnvironment: {
      type: 'object',
      additionalProperties: false,
      required: ['engine', 'version', 'toolId', 'resourceId', 'resourceVersion'],
      properties: {
        engine: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        version: { type: 'string', minLength: 1, maxLength: 100, format: 'semver-without-build' },
        toolId: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        resourceId: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        resourceVersion: {
          type: 'string',
          minLength: 1,
          maxLength: 100,
          format: 'semver-without-build'
        }
      }
    },
    RuntimeRunParams: {
      type: 'object',
      additionalProperties: false,
      required: ['args'],
      properties: {
        args: {
          type: 'array',
          items: { type: 'string', minLength: 0, maxLength: 1024 },
          maxItems: 32
        },
        stdin: { type: 'string', minLength: 0, maxLength: 5464 },
        timeoutMs: { type: 'integer', minimum: 100, maximum: 60000 },
        workingDirectory: { type: 'string', minLength: 1, maxLength: 64, since: '2.2.0-beta.7' },
        environment: {
          type: 'object',
          additionalProperties: { type: 'string', maxLength: 4096 },
          since: '2.2.0-beta.7'
        }
      }
    },
    RuntimeIdentity: {
      type: 'object',
      additionalProperties: false,
      required: ['engine', 'version'],
      properties: {
        engine: { type: 'string', minLength: 1, maxLength: 64, format: 'plugin-id' },
        version: { type: 'string', minLength: 1, maxLength: 100, format: 'semver-without-build' }
      }
    },
    NetworkBinaryParams: {
      type: 'object',
      properties: {
        url: { type: 'string', maxLength: 4096, minLength: 1 },
        method: { enum: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'] },
        headers: { type: 'object', additionalProperties: { type: 'string', maxLength: 4096 } },
        body: { $ref: '#/$defs/Base64' }
      },
      required: ['url', 'method'],
      additionalProperties: false
    },
    NetworkBinaryResponse: {
      type: 'object',
      properties: {
        status: { type: 'integer', minimum: 100, maximum: 599 },
        headers: { type: 'object', additionalProperties: { type: 'string', maxLength: 4096 } },
        body: { $ref: '#/$defs/Base64' }
      },
      required: ['status', 'headers', 'body'],
      additionalProperties: false
    },
    NetworkUploadParams: {
      type: 'object',
      properties: {
        url: { type: 'string', maxLength: 4096, minLength: 1 },
        method: { enum: ['POST', 'PUT', 'PATCH'] },
        headers: { type: 'object', additionalProperties: { type: 'string', maxLength: 4096 } },
        ref: { type: 'string', minLength: 1, maxLength: 64 }
      },
      required: ['url', 'method', 'ref'],
      additionalProperties: false
    },
    DownloadId: {
      type: 'object',
      properties: { downloadId: { type: 'string', pattern: '^[a-f0-9]{64}$' } },
      required: ['downloadId'],
      additionalProperties: false
    },
    DownloadCheckpoint: {
      type: 'object',
      properties: {
        downloadId: { type: 'string', pattern: '^[a-f0-9]{64}$' },
        received: { type: 'integer', minimum: 0, maximum: 1073741824 },
        total: { type: 'integer', minimum: 0, maximum: 1073741824 }
      },
      required: ['downloadId', 'received', 'total'],
      additionalProperties: false
    },
    Base64: {
      type: 'string',
      maxLength: 32768,
      pattern: '^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$'
    },
    WebSocketId: {
      type: 'object',
      properties: { socketId: { type: 'string', pattern: '^[a-f0-9]{64}$' } },
      required: ['socketId'],
      additionalProperties: false
    },
    WebSocketOpenParams: {
      type: 'object',
      properties: {
        url: { type: 'string', maxLength: 4096, minLength: 1 },
        headers: { type: 'object', additionalProperties: { type: 'string', maxLength: 4096 } },
        protocols: {
          type: 'array',
          items: { type: 'string', maxLength: 128, minLength: 1 },
          maxItems: 8
        }
      },
      required: ['url'],
      additionalProperties: false
    },
    WebSocketOpened: {
      type: 'object',
      properties: {
        socketId: { type: 'string', pattern: '^[a-f0-9]{64}$' },
        protocol: { type: 'string', maxLength: 128 }
      },
      required: ['socketId', 'protocol'],
      additionalProperties: false
    },
    WebSocketSendParams: {
      oneOf: [
        {
          type: 'object',
          properties: {
            socketId: { type: 'string', pattern: '^[a-f0-9]{64}$' },
            text: { type: 'string', maxLength: 4096 }
          },
          required: ['socketId', 'text'],
          additionalProperties: false
        },
        {
          type: 'object',
          properties: {
            socketId: { type: 'string', pattern: '^[a-f0-9]{64}$' },
            data: { $ref: '#/$defs/Base64' }
          },
          required: ['socketId', 'data'],
          additionalProperties: false
        }
      ]
    },
    WebSocketPoll: {
      type: 'object',
      properties: {
        state: { enum: ['open', 'closed', 'failed'] },
        messages: {
          type: 'array',
          maxItems: 2,
          items: {
            type: 'object',
            properties: { kind: { enum: ['text', 'binary'] }, data: { $ref: '#/$defs/Base64' } },
            required: ['kind', 'data'],
            additionalProperties: false
          }
        },
        error: { $ref: '#/$defs/RpcError' }
      },
      required: ['state', 'messages'],
      additionalProperties: false
    },
    ProviderListParams: {
      type: 'object',
      additionalProperties: false,
      required: [],
      properties: {
        after: { type: 'string', minLength: 1, maxLength: 256, format: 'plugin-id' },
        limit: { type: 'integer', minimum: 1, maximum: 16, default: 16 },
        id: { type: 'string', minLength: 1, maxLength: 128 }
      }
    },
    ProviderPage: {
      type: 'object',
      additionalProperties: false,
      required: ['items'],
      properties: {
        items: { type: 'array', items: { $ref: '#/$defs/CapabilityAvailability' }, maxItems: 16 },
        next: { type: 'string', minLength: 1, maxLength: 256, format: 'plugin-id' }
      }
    }
  },
  methods: {
    'events.subscribe': {
      permission: 'events:subscribe',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/EventTopicParams' },
      result: { $ref: '#/$defs/EventSubscription' },
      since: '2.2.0-beta.1'
    },
    'events.publish': {
      permission: 'events:publish',
      contexts: ['backend'],
      params: { $ref: '#/$defs/EventPublishParams' },
      result: { $ref: '#/$defs/EventPublishResult' },
      since: '2.2.0-beta.1'
    },
    'events.poll': {
      permission: 'events:subscribe',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/EventSubscriptionParams' },
      result: { $ref: '#/$defs/EventPollResult' },
      since: '2.2.0-beta.1'
    },
    'events.unsubscribe': {
      permission: 'events:subscribe',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/EventSubscriptionParams' },
      result: { type: 'boolean' },
      since: '2.2.0-beta.1'
    },
    'rpc.cancel': {
      permission: null,
      contexts: ['renderer'],
      params: { $ref: '#/$defs/RequestCancelParams' },
      result: { type: 'boolean' },
      since: '2.2.0-beta.1'
    },
    'files.stream.open': {
      permission: 'files:read',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/FileResolveParams' },
      result: { $ref: '#/$defs/FileStream' },
      since: '2.2.0-beta.1'
    },
    'files.stream.read': {
      permission: 'files:read',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/FileStreamReadParams' },
      result: { $ref: '#/$defs/FileStreamChunk' },
      since: '2.2.0-beta.1'
    },
    'files.stream.close': {
      permission: 'files:read',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/FileStreamCloseParams' },
      result: { type: 'boolean' },
      since: '2.2.0-beta.1'
    },
    'logging.write': {
      permission: 'logging:write',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/LogWriteParams' },
      result: { type: 'boolean' },
      since: '2.2.0-beta.1'
    },
    'capabilities.resolve': {
      permission: null,
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/CapabilityResolveParams' },
      result: { $ref: '#/$defs/CapabilityBinding' },
      since: '2.2.0-beta.1'
    },
    'runtime.ping': {
      permission: null,
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/RuntimePingParams' },
      result: { $ref: '#/$defs/RuntimePingResult' },
      since: '2.2.0-beta.1'
    },
    'storage.get': {
      permission: 'storage:read',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/StorageGetParams' },
      result: { $ref: '#/$defs/StorageGetResult' },
      since: '2.2.0-beta.1'
    },
    'storage.set': {
      permission: 'storage:write',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/StorageSetParams' },
      result: { $ref: '#/$defs/StorageSetResult' },
      since: '2.2.0-beta.1'
    },
    'storage.delete': {
      permission: 'storage:write',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/StorageDeleteParams' },
      result: { $ref: '#/$defs/StorageDeleteResult' },
      since: '2.2.0-beta.1'
    },
    'storage.batch': {
      permission: 'storage:write',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/StorageBatchParams' },
      result: { $ref: '#/$defs/StorageBatchResult' },
      since: '2.2.0-beta.1'
    },
    'storage.list': {
      permission: 'storage:read',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/StorageListParams' },
      result: { $ref: '#/$defs/StorageListResult' },
      since: '2.2.0-beta.1'
    },
    'storage.keys': {
      permission: 'storage:read',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/StorageKeysParams' },
      result: { $ref: '#/$defs/StorageKeysResult' },
      since: '2.2.0-beta.1'
    },
    'storage.read.begin': {
      permission: 'storage:read',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/StorageReadBeginParams' },
      result: { $ref: '#/$defs/StorageReadBeginResult' },
      since: '2.2.0-beta.1'
    },
    'storage.read.chunk': {
      permission: 'storage:read',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/StorageReadChunkParams' },
      result: { $ref: '#/$defs/StorageReadChunkResult' },
      since: '2.2.0-beta.1'
    },
    'storage.read.close': {
      permission: 'storage:read',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/StorageReadCloseParams' },
      result: { $ref: '#/$defs/StorageReadCloseResult' },
      since: '2.2.0-beta.1'
    },
    'storage.write.begin': {
      permission: 'storage:write',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/StorageWriteBeginParams' },
      result: { $ref: '#/$defs/StorageWriteBeginResult' },
      since: '2.2.0-beta.1'
    },
    'storage.write.chunk': {
      permission: 'storage:write',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/StorageWriteChunkParams' },
      result: { $ref: '#/$defs/StorageWriteChunkResult' },
      since: '2.2.0-beta.1'
    },
    'storage.write.commit': {
      permission: 'storage:write',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/StorageWriteCommitParams' },
      result: { $ref: '#/$defs/StorageWriteCommitResult' },
      since: '2.2.0-beta.1'
    },
    'storage.write.abort': {
      permission: 'storage:write',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/StorageWriteAbortParams' },
      result: { $ref: '#/$defs/StorageWriteAbortResult' },
      since: '2.2.0-beta.1'
    },
    'config.get': {
      permission: 'storage:read',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/ConfigGetParams' },
      result: { $ref: '#/$defs/ConfigGetResult' },
      since: '2.2.0-beta.1'
    },
    'config.patch': {
      permission: 'storage:write',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/ConfigPatchParams' },
      result: { $ref: '#/$defs/ConfigPatchResult' },
      since: '2.2.0-beta.1'
    },
    'tasks.get': {
      permission: 'tasks:read',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/TasksGetParams' },
      result: { $ref: '#/$defs/TasksGetResult' },
      since: '2.2.0-beta.1'
    },
    'tasks.cancel': {
      permission: 'tasks:control',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/TasksCancelParams' },
      result: { $ref: '#/$defs/TasksCancelResult' },
      since: '2.2.0-beta.1'
    },
    'tasks.list': {
      permission: 'tasks:read',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/TasksListParams' },
      result: { $ref: '#/$defs/TasksListResult' },
      since: '2.2.0-beta.1'
    },
    'theme.get': {
      permission: 'theme:read',
      contexts: ['renderer'],
      params: { $ref: '#/$defs/ThemeGetParams' },
      result: { $ref: '#/$defs/ThemeGetResult' },
      since: '2.2.0-beta.1'
    },
    'theme.list': {
      permission: 'theme:read',
      contexts: ['renderer'],
      params: { $ref: '#/$defs/ThemeListParams' },
      result: { $ref: '#/$defs/ThemeListResult' },
      since: '2.2.0-beta.1'
    },
    'theme.preview': {
      permission: 'theme:write',
      contexts: ['renderer'],
      params: { $ref: '#/$defs/ThemePreviewParams' },
      result: { $ref: '#/$defs/ThemePreviewResult' },
      since: '2.2.0-beta.1'
    },
    'theme.commit': {
      permission: 'theme:write',
      contexts: ['renderer'],
      params: { $ref: '#/$defs/ThemeCommitParams' },
      result: { $ref: '#/$defs/ThemeCommitResult' },
      since: '2.2.0-beta.1'
    },
    'theme.rollback': {
      permission: 'theme:write',
      contexts: ['renderer'],
      params: { $ref: '#/$defs/ThemeRollbackParams' },
      result: { $ref: '#/$defs/ThemeRollbackResult' },
      since: '2.2.0-beta.1'
    },
    'theme.set': {
      permission: 'theme:write',
      contexts: ['renderer'],
      params: { $ref: '#/$defs/ThemeSetParams' },
      result: { $ref: '#/$defs/ThemeSetResult' },
      since: '2.2.0-beta.1'
    },
    'dialog.open': {
      permission: 'dialog',
      contexts: ['renderer'],
      params: { $ref: '#/$defs/DialogOpenParams' },
      result: { $ref: '#/$defs/DialogOpenResult' },
      since: '2.2.0-beta.1'
    },
    'dialog.confirm': {
      permission: 'dialog',
      contexts: ['renderer'],
      params: { $ref: '#/$defs/DialogConfirmParams' },
      result: { $ref: '#/$defs/DialogConfirmResult' },
      since: '2.2.0-beta.1'
    },
    'notification.show': {
      permission: 'notification',
      contexts: ['renderer'],
      params: { $ref: '#/$defs/NotificationShowParams' },
      result: { $ref: '#/$defs/NotificationShowResult' },
      since: '2.2.0-beta.1'
    },
    'clipboard.read': {
      permission: 'clipboard',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/Empty' },
      result: { type: 'string' },
      since: '2.2.0-beta.1'
    },
    'clipboard.write': {
      permission: 'clipboard',
      contexts: ['renderer', 'backend'],
      params: {
        type: 'object',
        additionalProperties: false,
        required: ['text'],
        properties: { text: { type: 'string', maxLength: 32768 } }
      },
      result: { type: 'boolean' },
      since: '2.2.0-beta.1'
    },
    'data.directory': {
      permission: null,
      contexts: ['backend'],
      params: { $ref: '#/$defs/Empty' },
      result: { type: 'string', minLength: 1, maxLength: 32767 },
      since: '2.2.0-beta.1'
    },
    'resources.list': {
      permission: null,
      contexts: ['backend'],
      params: { $ref: '#/$defs/Empty' },
      result: { type: 'array', items: { $ref: '#/$defs/ResourceMount' }, maxItems: 64 },
      since: '2.2.0-beta.1'
    },
    'files.choose': {
      permission: 'dialog',
      contexts: ['renderer', 'backend'],
      params: {
        type: 'object',
        additionalProperties: false,
        required: ['type'],
        properties: {
          type: { enum: ['file', 'folder'] },
          multiple: { type: 'boolean' },
          extensions: {
            type: 'array',
            items: { type: 'string', minLength: 1, maxLength: 20 },
            maxItems: 64
          }
        }
      },
      result: {
        oneOf: [
          { type: 'null' },
          { type: 'array', items: { $ref: '#/$defs/FileReference' }, maxItems: 128 }
        ]
      },
      since: '2.2.0-beta.1'
    },
    'files.read': {
      permission: 'files:read',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/FileReadParams' },
      result: {
        type: 'object',
        additionalProperties: false,
        required: ['data', 'eof'],
        properties: { data: { type: 'string', maxLength: 32768 }, eof: { type: 'boolean' } }
      },
      since: '2.2.0-beta.1'
    },
    'files.resolve': {
      permission: 'files:read',
      contexts: ['backend'],
      params: { $ref: '#/$defs/FileResolveParams' },
      result: { type: 'string', minLength: 1, maxLength: 32767 },
      since: '2.2.0-beta.1'
    },
    'files.publish': {
      permission: 'files:publish',
      contexts: ['backend'],
      params: { $ref: '#/$defs/FilePublishParams' },
      result: { $ref: '#/$defs/FileReference' },
      since: '2.2.0-beta.1'
    },
    'tasks.start': {
      permission: 'tasks:control',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/TaskStartParams' },
      result: {
        type: 'object',
        additionalProperties: false,
        required: ['taskId'],
        properties: { taskId: { type: 'string', minLength: 1, maxLength: 128 } }
      },
      since: '2.2.0-beta.1'
    },
    'tasks.beginCommit': {
      permission: 'tasks:execute',
      contexts: ['backend'],
      params: {
        type: 'object',
        properties: { taskId: { type: 'string', minLength: 1, maxLength: 128 } },
        required: ['taskId'],
        additionalProperties: false
      },
      result: { type: 'boolean' },
      since: '2.2.0-beta.1'
    },
    'tasks.progress': {
      permission: 'tasks:execute',
      contexts: ['backend'],
      params: { $ref: '#/$defs/TaskProgressParams' },
      result: { type: 'boolean' },
      since: '2.2.0-beta.1'
    },
    'network.route': {
      permission: 'network:fetch',
      contexts: ['backend'],
      params: {
        type: 'object',
        properties: { url: { type: 'string', minLength: 1, maxLength: 8192 } },
        required: ['url'],
        additionalProperties: false
      },
      result: {
        type: 'object',
        properties: {
          kind: { enum: ['direct', 'proxy'] },
          url: { type: 'string', maxLength: 8192 }
        },
        required: ['kind'],
        additionalProperties: false
      },
      since: '2.2.0-beta.1'
    },
    'network.fetch': {
      permission: 'network:fetch',
      contexts: ['backend'],
      params: { $ref: '#/$defs/NetworkFetchParams' },
      result: { $ref: '#/$defs/NetworkFetchResult' },
      since: '2.2.0-beta.1'
    },
    'tasks.pause': {
      permission: 'tasks:control',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/TasksGetParams' },
      result: { type: 'boolean' },
      since: '2.2.0-beta.1'
    },
    'tasks.resume': {
      permission: 'tasks:control',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/TasksGetParams' },
      result: { type: 'boolean' },
      since: '2.2.0-beta.1'
    },
    'tasks.controlState': {
      permission: 'tasks:execute',
      contexts: ['backend'],
      params: { $ref: '#/$defs/TasksControlStateParams' },
      result: {
        type: 'object',
        properties: { paused: { type: 'boolean' }, cancelRequested: { type: 'boolean' } },
        required: ['paused', 'cancelRequested'],
        additionalProperties: false
      },
      since: '2.2.0-beta.1'
    },
    'theme.assets.import': {
      permission: 'theme:assets',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/ThemeAssetImportParams' },
      result: { $ref: '#/$defs/ThemeAsset' },
      since: '2.2.0-beta.1'
    },
    'theme.assets.importBundled': {
      permission: 'theme:assets',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/ThemeBundledAssetImportParams' },
      result: { $ref: '#/$defs/ThemeAsset' },
      since: '2.2.0-beta.1'
    },
    'theme.assets.get': {
      permission: 'theme:assets',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/ThemeAssetGetParams' },
      result: { $ref: '#/$defs/ThemeAsset' },
      since: '2.2.0-beta.1'
    },
    'theme.assets.list': {
      permission: 'theme:assets',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/ThemeAssetListParams' },
      result: { $ref: '#/$defs/ThemeAssetListResult' },
      since: '2.2.0-beta.1'
    },
    'process.run': {
      permission: 'process:run',
      contexts: ['backend'],
      params: { $ref: '#/$defs/ProcessRunParams' },
      result: { $ref: '#/$defs/ProcessResult' },
      since: '2.2.0-beta.2',
      task: true,
      taskContexts: ['renderer', 'backend']
    },
    'runtime.list': {
      permission: null,
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/Empty' },
      result: { type: 'array', items: { $ref: '#/$defs/RuntimeStatus' }, maxItems: 16 },
      since: '2.2.0-beta.2'
    },
    'network.download': {
      permission: 'network:download',
      contexts: ['backend'],
      params: { $ref: '#/$defs/NetworkDownloadParams' },
      result: { $ref: '#/$defs/FileReference' },
      since: '2.2.0-beta.2',
      task: true,
      taskContexts: ['renderer', 'backend']
    },
    'files.info': {
      permission: 'files:read',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/FileResolveParams' },
      result: { $ref: '#/$defs/FileInfo' },
      since: '2.2.0-beta.2'
    },
    'files.list': {
      permission: 'files:read',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/FileResolveParams' },
      result: { type: 'array', items: { $ref: '#/$defs/FileInfo' }, maxItems: 128 },
      since: '2.2.0-beta.2'
    },
    'files.writeResult': {
      permission: 'files:publish',
      contexts: ['backend'],
      params: { $ref: '#/$defs/FileWriteResultParams' },
      result: { $ref: '#/$defs/FileReference' },
      since: '2.2.0-beta.2',
      task: true,
      taskContexts: ['renderer', 'backend']
    },
    'storage.usage': {
      permission: 'storage:read',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/Empty' },
      result: { $ref: '#/$defs/StorageUsage' },
      since: '2.2.0-beta.2'
    },
    'capabilities.list': {
      permission: null,
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/CapabilityListParams' },
      result: { $ref: '#/$defs/CapabilityPage' },
      since: '2.2.0-beta.7'
    },
    'capabilities.describe': {
      permission: null,
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/CapabilityResolveParams' },
      result: { $ref: '#/$defs/CapabilityDescription' },
      since: '2.2.0-beta.7'
    },
    'runtime.resolve': {
      permission: null,
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/CapabilityResolveParams' },
      result: { $ref: '#/$defs/CapabilityDescription' },
      since: '2.2.0-beta.7'
    },
    'tasks.publishNative': {
      permission: 'native:publish',
      contexts: ['backend'],
      params: { $ref: '#/$defs/NativePublicationParams' },
      result: { $ref: '#/$defs/NativePublicationResult' },
      since: '2.2.0-beta.7'
    },
    'files.child': {
      permission: 'files:read',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/FileChildParams' },
      result: { $ref: '#/$defs/FileReference' },
      since: '2.2.0-beta.7'
    },
    'files.directory.create': {
      permission: 'files:write',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/FileDirectoryCreateParams' },
      result: { $ref: '#/$defs/FileReference' },
      since: '2.2.0-beta.7'
    },
    'files.directory.walk': {
      permission: 'files:read',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/FileWalkParams' },
      result: { $ref: '#/$defs/FileWalkPage' },
      since: '2.2.0-beta.7'
    },
    'files.copy': {
      permission: 'files:write',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/FileTransferParams' },
      result: { $ref: '#/$defs/FileReference' },
      since: '2.2.0-beta.7',
      task: true
    },
    'files.move': {
      permission: 'files:write',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/FileTransferParams' },
      result: { $ref: '#/$defs/FileReference' },
      since: '2.2.0-beta.7',
      task: true
    },
    'files.remove': {
      permission: 'files:write',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/FileRemoveParams' },
      result: { type: 'boolean' },
      since: '2.2.0-beta.7',
      task: true
    },
    'files.temporary': {
      permission: 'files:write',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/FileTemporaryParams' },
      result: { $ref: '#/$defs/FileReference' },
      since: '2.2.0-beta.7'
    },
    'files.temporary.release': {
      permission: 'files:write',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/FileReferenceParams' },
      result: { type: 'boolean' },
      since: '2.2.0-beta.7'
    },
    'files.write.open': {
      permission: 'files:write',
      contexts: ['backend'],
      params: { $ref: '#/$defs/FileWriteOpenParams' },
      result: { $ref: '#/$defs/FileWriteStream' },
      since: '2.2.0-beta.7'
    },
    'files.write.append': {
      permission: 'files:write',
      contexts: ['backend'],
      params: { $ref: '#/$defs/FileWriteChunkParams' },
      result: { $ref: '#/$defs/FileWriteChunkResult' },
      since: '2.2.0-beta.7'
    },
    'files.write.commit': {
      permission: 'files:write',
      contexts: ['backend'],
      params: { $ref: '#/$defs/FileWriteStream' },
      result: { $ref: '#/$defs/FileReference' },
      since: '2.2.0-beta.7'
    },
    'files.write.abort': {
      permission: 'files:write',
      contexts: ['backend'],
      params: { $ref: '#/$defs/FileWriteStream' },
      result: { type: 'boolean' },
      since: '2.2.0-beta.7'
    },
    'files.watch': {
      permission: 'files:read',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/FileWatchParams' },
      result: { $ref: '#/$defs/FileWatch' },
      since: '2.2.0-beta.7'
    },
    'files.watch.poll': {
      permission: 'files:read',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/FileWatchIdParams' },
      result: { $ref: '#/$defs/FileWatchPoll' },
      since: '2.2.0-beta.7'
    },
    'files.watch.close': {
      permission: 'files:read',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/FileWatchIdParams' },
      result: { type: 'boolean' },
      since: '2.2.0-beta.7'
    },
    'network.request': {
      permission: 'network:fetch',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/NetworkBinaryParams' },
      result: { $ref: '#/$defs/NetworkBinaryResponse' },
      since: '2.2.0-beta.7'
    },
    'network.upload': {
      permission: 'network:fetch',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/NetworkUploadParams' },
      result: { $ref: '#/$defs/NetworkBinaryResponse' },
      since: '2.2.0-beta.7',
      task: true
    },
    'network.download.prepare': {
      permission: 'network:download',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/NetworkDownloadParams' },
      result: { $ref: '#/$defs/DownloadCheckpoint' },
      since: '2.2.0-beta.7'
    },
    'network.download.state': {
      permission: 'network:download',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/DownloadId' },
      result: { $ref: '#/$defs/DownloadCheckpoint' },
      since: '2.2.0-beta.7'
    },
    'network.download.resume': {
      permission: 'network:download',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/DownloadId' },
      result: { $ref: '#/$defs/FileReference' },
      since: '2.2.0-beta.7',
      task: true
    },
    'network.download.discard': {
      permission: 'network:download',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/DownloadId' },
      result: { type: 'boolean' },
      since: '2.2.0-beta.7'
    },
    'network.websocket.open': {
      permission: 'network:fetch',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/WebSocketOpenParams' },
      result: { $ref: '#/$defs/WebSocketOpened' },
      since: '2.2.0-beta.7'
    },
    'network.websocket.send': {
      permission: 'network:fetch',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/WebSocketSendParams' },
      result: { type: 'boolean' },
      since: '2.2.0-beta.7'
    },
    'network.websocket.poll': {
      permission: 'network:fetch',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/WebSocketId' },
      result: { $ref: '#/$defs/WebSocketPoll' },
      since: '2.2.0-beta.7'
    },
    'network.websocket.close': {
      permission: 'network:fetch',
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/WebSocketId' },
      result: { type: 'boolean' },
      since: '2.2.0-beta.7'
    },
    'capabilities.providers': {
      permission: null,
      contexts: ['renderer', 'backend'],
      params: { $ref: '#/$defs/ProviderListParams' },
      result: { $ref: '#/$defs/ProviderPage' },
      since: '2.2.0-beta.7'
    }
  },
  lifecycle: {
    backend: 'on-demand',
    background: 'only-when-declared',
    pageClose: 'detach',
    disable: 'stop-tasks-and-process-tree-before-commit',
    upgrade: 'stop-old-before-swap',
    uninstall: 'retain-data-and-stop-before-removal',
    shutdown: 'stop-process-trees',
    restart: 'interrupt-without-replay',
    cancel: 'request-intent-then-confirm-executor-stopped'
  },
  trust: {
    native: 'trusted-local-code',
    sandbox: false,
    signature: 'ed25519-detached-raw-manifest',
    unsigned: 'explicit-local-install-decision',
    publisher: 'verified-key-policy-not-display-name'
  },
  methodsPolicy:
    'The gateway enforces built-in method contracts and typed service methods. Self-backend and legacy string service methods have opaque payloads.',
  transport: {
    backgroundMethod: 'cruciblebox.lifecycle.background',
    framing: 'uint32-big-endian-length-prefixed-utf8-json',
    stdout: 'protocol-only',
    stderr: 'diagnostics',
    handshake: ['hello', 'initialize', 'ready'],
    session: 'host-generated-256-bit-token',
    rendererLease: 'bounded-renewal-by-trusted-mounted-owner;dispose-revokes',
    rendererReplay:
      'host-frame-sequence;64-id-replay-window;bounded-delivery-reordering;client-correlation-preserved',
    sessionRequestsBudget: 'opaque-request-id-sessions;renderer-sequence-does-not-retain-history',
    backendInvocation: 'host-replaces-session-and-derives-callerId',
    taskCompletion: 'correlated-reply-after-executor-stops',
    cancellation: 'cancel-frame-then-stop-process-tree-at-deadline',
    resourceMounts: 'validated-installed-versions-only'
  },
  install: {
    layout: 'versioned-code-and-resources-stable-data',
    codeDirectory: '.cruciblebox-code',
    reservedPaths: [
      'plugin.json',
      'resource.json',
      'signature.json',
      '.openbox-host-transaction.json',
      '.openbox-host-transaction.json.pending',
      '.cruciblebox-code'
    ],
    approval: 'immutable-prepared-package-token',
    publisherChange: 'explicit-approval',
    nativeCode: 'explicit-approval',
    permissionExpansion: 'explicit-approval',
    failure: 'preserve-old-install-and-user-data',
    resourceImport: 'user-initiated-local-offline-package'
  },
  capabilities: {
    builtins: {
      providerId: 'cruciblebox-host',
      providerVersion: '2.2.0-beta.7',
      interfaceVersion: '1.0.0'
    }
  }
}
