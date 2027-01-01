use cruciblebox_next2_protocol::{gateway::*, *};
use serde_json::{json, Value};

fn fixtures() -> Value {
    serde_json::from_str(include_str!("../../../../contracts/next2/fixtures.json")).unwrap()
}
fn native(id: &str) -> Manifest {
    let mut manifest = fixtures()["native"].clone();
    manifest["id"] = json!(id);
    validate_manifest(&manifest.to_string()).unwrap()
}
#[test]
fn shared_contract_fixtures() {
    for fixture in fixtures()["cases"].as_array().unwrap() {
        let raw = fixture["raw"].as_str().unwrap();
        let result = match fixture["schema"].as_str().unwrap() {
            "manifest" => validate_manifest(raw).map(|_| ()),
            "resource" => validate_resource_manifest(raw).map(|_| ()),
            "catalog" => validate_resource_catalog(raw).map(|_| ()),
            "request" => validate_request(raw).map(|_| ()),
            "response" => validate_response(raw, "r-1").map(|_| ()),
            "frame" => validate_backend_frame(raw).map(|_| ()),
            _ => panic!("unknown fixture"),
        };
        assert_eq!(
            result.is_ok(),
            fixture["valid"].as_bool().unwrap(),
            "{}: {result:?}",
            fixture["name"]
        );
    }
}
#[test]
fn legacy_manifest_keeps_normal_services_and_cannot_call_retired_methods() {
    let mut raw = fixtures()["native"].clone();
    raw["contributes"]["fileHandlers"] = json!([{"extensions":["csv"]}]);
    raw["exports"] = json!([
        {
            "id":"assistant-legacy","version":"1.0.0","interchangeable":false,
            "methods":[{
                "name":"assistant.csv.md","aiDescription":"Legacy CSV conversion",
                "params":{"type":"string"},"result":{"type":"string"}
            }]
        },
        {
            "id":"normal-service","version":"1.0.0","interchangeable":false,
            "methods":["probe"]
        }
    ]);
    let manifest = validate_manifest(&raw.to_string()).unwrap();
    assert_eq!(manifest.exports.len(), 1);
    assert_eq!(manifest.exports[0].id, "normal-service");
    let registry = Registry::new([installed(manifest.clone())]).unwrap();
    let call = validate_request(&request(
        1,
        json!({"kind":"backend"}),
        "assistant.csv.md",
        json!({}),
    ))
    .unwrap();
    assert_eq!(
        registry
            .resolve(&manifest.id, &call, "renderer")
            .unwrap_err(),
        "METHOD_UNAVAILABLE"
    );
    assert!(registry
        .capability(&manifest.id, "assistant-legacy")
        .is_err());
}

fn request(id: usize, target: Value, method: &str, params: Value) -> String {
    json!({"wireVersion":cruciblebox_next2_protocol::WIRE_VERSION,"requestId":format!("r-{id}"),"session":"a".repeat(64),"target":target,"method":method,"params":params}).to_string()
}
fn installed(manifest: Manifest) -> Installed {
    Installed {
        manifest,
        enabled: true,
    }
}
fn session(manifest: Manifest) -> Session {
    Session::new(
        manifest,
        "a".repeat(64),
        "main:frame-1".into(),
        "renderer".into(),
        1000,
    )
}
#[test]
fn builtins_share_capability_resolution_versions_and_permission_admission() {
    let mut manifest = native("unified-consumer");
    manifest.permissions.clear();
    let registry = Registry::new([installed(manifest.clone())]).unwrap();
    let binding = registry.capability(&manifest.id, "host-files").unwrap();
    assert_eq!(binding.provider_id, "cruciblebox-host");
    assert_eq!(binding.export.version, "1.0.0");
    assert!(registry
        .capability_ids(&manifest.id)
        .unwrap()
        .contains(&"host-files".into()));
    let mut gateway = session(manifest.clone());
    let raw = request(
        1,
        json!({"kind":"service","id":"host-files"}),
        "files.info",
        json!({"ref":"a".repeat(64)}),
    );
    assert_eq!(
        gateway
            .admit(&registry, &raw, "main:frame-1", 1)
            .err()
            .unwrap(),
        "PERMISSION_DENIED"
    );
    manifest.dependencies.push(serde_json::from_value(json!({"id":"host-files","providerId":"cruciblebox-host","version":{"min":"2.0.0","maxExclusive":"3.0.0"}})).unwrap());
    let registry = Registry::new([installed(manifest.clone())]).unwrap();
    assert_eq!(
        registry.validate_plugin(&manifest.id).unwrap_err(),
        "DEPENDENCY_INCOMPATIBLE"
    );
    let raw = request(
        2,
        json!({"kind":"platform"}),
        "files.info",
        json!({"ref":"a".repeat(64)}),
    );
    assert_eq!(
        session(manifest)
            .admit(&registry, &raw, "main:frame-1", 1)
            .err()
            .unwrap(),
        "DEPENDENCY_INCOMPATIBLE"
    );
}
#[test]
fn ordered_renderer_requests_exceed_opaque_budget_without_forgetting_replay_or_expiry() {
    let manifest = native("acme-independent");
    let registry = Registry::new([installed(manifest.clone())]).unwrap();
    let mut session = Session::renderer(manifest, "a".repeat(64), "main:frame-1".into(), 1000);
    let call = |index| {
        json!({"wireVersion":cruciblebox_next2_protocol::WIRE_VERSION,"requestId":format!("renderer-{index}"),"session":"a".repeat(64),"target":{"kind":"backend"},"method":"call","params":{}}).to_string()
    };
    for index in 1..=BUDGET_SESSION_REQUESTS + 4 {
        let admitted = session
            .admit(&registry, &call(index), "main:frame-1", 1)
            .unwrap();
        session.finish(&admitted.request.request_id);
    }
    session.renew(2000);
    assert_eq!(
        session
            .admit(&registry, &call(1), "main:frame-1", 1500)
            .err()
            .unwrap(),
        "REPLAY_DENIED"
    );
    assert_eq!(
        session
            .admit(&registry, &call(BUDGET_SESSION_REQUESTS + 5), "other", 1500)
            .err()
            .unwrap(),
        "SESSION_DENIED"
    );
    assert_eq!(
        session
            .admit(
                &registry,
                &call(BUDGET_SESSION_REQUESTS + 5),
                "main:frame-1",
                2000
            )
            .err()
            .unwrap(),
        "SESSION_EXPIRED"
    );
    session.renew(4000);
    assert!(session
        .admit(
            &registry,
            &call(BUDGET_SESSION_REQUESTS + 5),
            "main:frame-1",
            3000
        )
        .is_ok());
}

#[test]
fn renderer_window_accepts_reordering_and_prevents_a_cancelled_late_call() {
    let manifest = native("acme-independent");
    let registry = Registry::new([installed(manifest.clone())]).unwrap();
    let mut session = Session::renderer(manifest, "a".repeat(64), "main".into(), 1000);
    let frame = |index, target, method, params| {
        json!({"wireVersion":cruciblebox_next2_protocol::WIRE_VERSION,"requestId":format!("renderer-{index}"),"session":"a".repeat(64),"target":{"kind":target},"method":method,"params":params}).to_string()
    };
    let cancel = frame(
        4,
        "platform",
        "rpc.cancel",
        json!({"requestId":"renderer-3"}),
    );
    session.admit(&registry, &cancel, "main", 1).unwrap();
    assert!(session.cancel("renderer-3"));
    let backend = |id| frame(id, "backend", "work", json!({}));
    assert_eq!(
        session
            .admit(&registry, &backend(3), "main", 1)
            .err()
            .unwrap(),
        "REPLAY_DENIED"
    );
    let admitted = session.admit(&registry, &backend(2), "main", 1).unwrap();
    assert!(session.cancel("renderer-2"));
    assert!(admitted
        .cancel
        .unwrap()
        .load(std::sync::atomic::Ordering::SeqCst));
    session.finish("renderer-2");
    assert!(!session.cancel("renderer-2"));
    assert_eq!(
        session
            .admit(&registry, &backend(2), "main", 1)
            .err()
            .unwrap(),
        "REPLAY_DENIED"
    );
}
#[test]
fn ordered_backend_capabilities_outlive_the_opaque_budget_and_keep_replay_protection() {
    let manifest = native("acme-independent");
    let registry = Registry::new([installed(manifest.clone())]).unwrap();
    let mut session = Session::new(
        manifest,
        "a".repeat(64),
        "native".into(),
        "backend".into(),
        1000,
    );
    let call = |index| {
        json!({"wireVersion":cruciblebox_next2_protocol::WIRE_VERSION,"requestId":format!("backend-seq-{index}"),"session":"a".repeat(64),"target":{"kind":"platform"},"method":"storage.get","params":{"key":"identity"}}).to_string()
    };
    let completed = BUDGET_SESSION_REQUESTS + 8;
    for index in 1..=completed {
        let admitted = session.admit(&registry, &call(index), "native", 1).unwrap();
        session.finish(&admitted.request.request_id);
    }
    session.renew(2000);
    assert_eq!(
        session
            .admit(&registry, &call(1), "native", 1500)
            .err()
            .unwrap(),
        "REPLAY_DENIED"
    );
    assert_eq!(
        session
            .admit(&registry, &call(completed + 1), "other", 1500)
            .err()
            .unwrap(),
        "SESSION_DENIED"
    );
    assert_eq!(
        session
            .admit(&registry, &call(completed + 1), "native", 2000)
            .err()
            .unwrap(),
        "SESSION_EXPIRED"
    );
    for index in completed + 1..=completed + BUDGET_INFLIGHT {
        session
            .admit(&registry, &call(index), "native", 1500)
            .unwrap();
    }
    let next = completed + BUDGET_INFLIGHT + 1;
    assert_eq!(
        session
            .admit(&registry, &call(next), "native", 1500)
            .err()
            .unwrap(),
        "BUSY"
    );
    session.finish(&format!("backend-seq-{}", completed + 1));
    // A rejected request must not consume the sequence high-water mark.
    session
        .admit(&registry, &call(next), "native", 1500)
        .unwrap();
    assert_eq!(
        session
            .admit(&registry, &call(next), "native", 1500)
            .err()
            .unwrap(),
        "REPLAY_DENIED"
    );
}

#[test]
fn opaque_backend_cannot_reset_its_ledger_by_switching_to_ordered_ids() {
    let manifest = native("acme-independent");
    let registry = Registry::new([installed(manifest.clone())]).unwrap();
    let mut session = Session::new(
        manifest,
        "a".repeat(64),
        "native".into(),
        "backend".into(),
        1000,
    );
    for index in 0..BUDGET_SESSION_REQUESTS {
        let mut raw: Value = serde_json::from_str(&request(
            index,
            json!({"kind":"platform"}),
            "storage.get",
            json!({"key":"identity"}),
        ))
        .unwrap();
        if index == 1 {
            raw["requestId"] = json!("backend-seq-1");
        }
        let admitted = session
            .admit(&registry, &raw.to_string(), "native", 1)
            .unwrap();
        session.finish(&admitted.request.request_id);
    }
    session.renew(2000);
    let mut raw: Value = serde_json::from_str(&request(
        0,
        json!({"kind":"platform"}),
        "storage.get",
        json!({"key":"identity"}),
    ))
    .unwrap();
    assert_eq!(
        session
            .admit(&registry, &raw.to_string(), "native", 1500)
            .err()
            .unwrap(),
        "REPLAY_DENIED"
    );
    raw["requestId"] = json!("backend-seq-9000");
    assert_eq!(
        session
            .admit(&registry, &raw.to_string(), "native", 1500)
            .err()
            .unwrap(),
        "SESSION_EXHAUSTED"
    );
}

#[test]
fn opaque_sessions_keep_their_existing_request_budget_after_renewal() {
    let manifest = native("acme-independent");
    let registry = Registry::new([installed(manifest.clone())]).unwrap();
    let mut session = session(manifest);
    for index in 0..BUDGET_SESSION_REQUESTS {
        let admitted = session
            .admit(
                &registry,
                &request(index, json!({"kind":"backend"}), "call", json!({})),
                "main:frame-1",
                1,
            )
            .unwrap();
        session.finish(&admitted.request.request_id);
    }
    session.renew(4000);
    assert_eq!(
        session
            .admit(
                &registry,
                &request(
                    BUDGET_SESSION_REQUESTS,
                    json!({"kind":"backend"}),
                    "call",
                    json!({})
                ),
                "main:frame-1",
                2000
            )
            .err()
            .unwrap(),
        "SESSION_EXHAUSTED"
    );
    assert_eq!(
        session
            .admit(
                &registry,
                &request(0, json!({"kind":"backend"}), "call", json!({})),
                "main:frame-1",
                2000
            )
            .err()
            .unwrap(),
        "REPLAY_DENIED"
    );
}
#[test]
fn owner_is_derived_from_host_and_business_methods_are_opaque() {
    let manifest = native("acme-independent");
    let registry = Registry::new([installed(manifest.clone())]).unwrap();
    let provider_version = manifest.version.clone();
    let mut session = session(manifest);
    let raw = request(
        1,
        json!({"kind":"backend"}),
        "never-in-host-enum",
        json!({"owner":"sample-alpha"}),
    );
    assert!(session.admit(&registry, &raw, "other-frame", 1).is_err());
    let admitted = session.admit(&registry, &raw, "main:frame-1", 1).unwrap();
    assert_eq!(admitted.owner, "acme-independent");
    assert_eq!(
        admitted.route,
        Route::Backend {
            initiator: "acme-independent".into(),
            provider: "acme-independent".into(),
            provider_version,
            service: None
        }
    );
    session.finish("r-1");
    assert!(session.admit(&registry, &raw, "main:frame-1", 1).is_err());
    assert!(session
        .admit(
            &registry,
            &request(2, json!({"kind":"platform"}), "clipboard.read", json!({})),
            "main:frame-1",
            1
        )
        .is_err());
    assert!(session
        .admit(
            &registry,
            &request(3, json!({"kind":"platform"}), "data.directory", json!({})),
            "main:frame-1",
            1
        )
        .is_err());
    assert!(session
        .admit(
            &registry,
            &request(4, json!({"kind":"backend"}), "call", json!({})),
            "main:frame-1",
            1000
        )
        .is_err());
}
#[test]
fn declared_service_version_identity_and_dependency_failures() {
    let mut provider = native("sample-provider");
    provider.exports = vec![ServiceExport {
        id: "transform".into(),
        version: "1.2.0".into(),
        methods: vec![ServiceMethod::LegacyServiceMethod("recognize".into())],
        events: None,
        interchangeable: None,
    }];
    let mut caller = native("translate-client");
    caller.dependencies = vec![ServiceDependency {
        id: "transform".into(),
        provider_id: Some("sample-provider".into()),
        optional: None,
        version: VersionRange {
            min: "1.0.0".into(),
            max_exclusive: "2.0.0".into(),
        },
    }];
    let registry = Registry::new([installed(caller.clone()), installed(provider.clone())]).unwrap();
    let call = validate_request(&request(
        1,
        json!({"kind":"service","id":"transform"}),
        "recognize",
        json!({}),
    ))
    .unwrap();
    let route = registry
        .resolve("translate-client", &call, "renderer")
        .unwrap();
    let Route::Backend {
        initiator,
        provider: resolved,
        provider_version,
        service: Some(service),
    } = route
    else {
        panic!("service route required");
    };
    assert_eq!(initiator, "translate-client");
    assert_eq!(resolved, "sample-provider");
    assert_eq!(provider_version, provider.version);
    assert_eq!(service.id, "transform");
    assert_eq!(
        registry.dependents("sample-provider"),
        vec!["translate-client"]
    );
    assert!(Registry::new([installed(caller.clone())])
        .unwrap()
        .validate_plugin(&caller.id)
        .is_err());
    assert!(Registry::new([
        installed(caller.clone()),
        Installed {
            manifest: provider.clone(),
            enabled: false
        }
    ])
    .unwrap()
    .validate_plugin(&caller.id)
    .is_err());
    provider.exports[0].version = "2.0.0".into();
    assert!(
        Registry::new([installed(caller.clone()), installed(provider.clone())])
            .unwrap()
            .validate_plugin(&caller.id)
            .is_err()
    );
    provider.exports[0].version = "1.2.0".into();
    provider.dependencies = vec![ServiceDependency {
        id: "translation".into(),
        provider_id: Some(caller.id.clone()),
        optional: None,
        version: VersionRange {
            min: "1.0.0".into(),
            max_exclusive: "2.0.0".into(),
        },
    }];
    caller.exports = vec![ServiceExport {
        id: "translation".into(),
        version: "1.0.0".into(),
        methods: vec![ServiceMethod::LegacyServiceMethod("translate".into())],
        events: None,
        interchangeable: None,
    }];
    assert_eq!(
        Registry::new([installed(caller), installed(provider)])
            .unwrap()
            .validate_plugin("translate-client")
            .unwrap_err(),
        "DEPENDENCY_CYCLE"
    );
}

#[test]
fn interchangeable_capabilities_select_by_interface_version_then_identity() {
    let mut client = native("client");
    client.dependencies.push(ServiceDependency {
        id: "transform".into(),
        provider_id: None,
        optional: Some(true),
        version: VersionRange {
            min: "1.0.0".into(),
            max_exclusive: "2.0.0".into(),
        },
    });
    let provider = |id: &str, version: &str, interchangeable| {
        let mut manifest = native(id);
        manifest.exports.push(ServiceExport {
            id: "transform".into(),
            version: version.into(),
            methods: vec![ServiceMethod::LegacyServiceMethod("recognize".into())],
            events: None,
            interchangeable,
        });
        installed(manifest)
    };
    let missing = Registry::new([
        installed(client.clone()),
        provider("stateful", "1.9.0", None),
    ])
    .unwrap();
    missing.validate_plugin("client").unwrap();
    assert_eq!(
        missing.capability("client", "transform").unwrap_err(),
        "SERVICE_UNAVAILABLE"
    );
    let mut plugins = vec![
        installed(client),
        provider("incompatible", "2.0.0", Some(true)),
        provider("stateful", "1.9.0", None),
        provider("low", "1.0.0", Some(true)),
        provider("winner-b", "1.8.0", Some(true)),
        provider("winner-a", "1.8.0", Some(true)),
    ];
    for _ in 0..2 {
        let registry = Registry::new(plugins.clone()).unwrap();
        assert_eq!(
            registry
                .capability("client", "transform")
                .unwrap()
                .provider_id,
            "winner-a"
        );
        assert_eq!(
            registry.capability("client", "private").unwrap_err(),
            "DEPENDENCY_UNDECLARED"
        );
        assert_eq!(registry.dependents("winner-a"), vec!["client"]);
        plugins.reverse();
    }
}

#[test]
fn typed_service_admission_checks_context_params_and_result() {
    let mut manifest = fixtures()["native"].clone();
    manifest["id"] = json!("calculator");
    manifest["exports"] = json!([{"id":"arithmetic","version":"1.0.0","interchangeable":true,"methods":[{
        "name":"sum", "contexts":["renderer"],
        "params":{"type":"array","items":{"type":"integer","minimum":-20},"minItems":1},
        "result":{"type":"integer"}
    }]}]);
    let provider = validate_manifest(&manifest.to_string()).unwrap();
    let mut client = native("client");
    client.dependencies.push(ServiceDependency {
        id: "arithmetic".into(),
        provider_id: None,
        optional: None,
        version: VersionRange {
            min: "1.0.0".into(),
            max_exclusive: "2.0.0".into(),
        },
    });
    let registry = Registry::new([installed(client.clone()), installed(provider)]).unwrap();
    let target = json!({"kind":"service","id":"arithmetic"});
    let mut call = validate_request(&request(1, target, "sum", json!([4, -9]))).unwrap();
    assert_eq!(
        registry.resolve("client", &call, "backend").unwrap_err(),
        "CONTEXT_DENIED"
    );
    let mut active = session(client);
    let admitted = active
        .admit(
            &registry,
            &serde_json::to_string(&call).unwrap(),
            "main:frame-1",
            1,
        )
        .unwrap();
    let Route::Backend {
        service: Some(service),
        ..
    } = admitted.route
    else {
        panic!("service route required");
    };
    service.validate_result(&json!(-5)).unwrap();
    assert_eq!(
        service.validate_result(&json!("-5")).unwrap_err(),
        "INVALID_CAPABILITY_RESULT"
    );
    call.params = json!([4, -21]);
    assert_eq!(
        registry.resolve("client", &call, "renderer").unwrap_err(),
        "INVALID_CAPABILITY_PARAMS"
    );
}
#[test]
fn updates_revoke_old_sessions_and_task_providers_cannot_impersonate_initiators() {
    let manifest = native("client");
    let mut active = session(manifest.clone());
    let mut updated = manifest;
    updated.version = "1.0.1".into();
    let registry = Registry::new([installed(updated)]).unwrap();
    assert!(active
        .admit(
            &registry,
            &request(1, json!({"kind":"backend"}), "hello", json!({})),
            "main:frame-1",
            1
        )
        .is_err());
    let task = TaskAuthority::new(
        "client".into(),
        "sample-provider".into(),
        "execution-1".into(),
    );
    assert!(task.may_read_or_cancel("client"));
    assert!(!task.may_read_or_cancel("sample-provider"));
    assert!(!task.may_report("client", "execution-1"));
    assert!(!task.may_report("sample-provider", "old-execution"));
    assert!(task.may_report("sample-provider", "execution-1"));
}

#[test]
fn runtime_selection_separates_interface_resource_and_engine_versions() {
    let provider = |id: &str| {
        let mut value = serde_json::to_value(native(id)).unwrap();
        value["minHostVersion"] = json!("2.2.0-beta.7");
        value["permissions"]
            .as_array_mut()
            .unwrap()
            .push(json!("process:run"));
        value["tools"] = json!([{"id":"python","resourceId":"runtime-data","entry":"python.exe"}]);
        value["resources"] = json!([{"id":"runtime-data","version":{"min":"1.0.0","maxExclusive":"2.0.0"},"optional":true}]);
        value["exports"] = json!([{"id":"python-runtime","version":"1.0.0","methods":["run"],"interchangeable":true}]);
        value["runtimeCapabilities"] =
            json!([{"capabilityId":"python-runtime","toolId":"python","engine":"python"}]);
        validate_manifest(&value.to_string()).unwrap()
    };
    let (first, second) = (provider("runtime-alpha"), provider("runtime-beta"));
    let mut consumer = serde_json::to_value(native("runtime-consumer")).unwrap();
    consumer["minHostVersion"] = json!("2.2.0-beta.7");
    consumer["permissions"]
        .as_array_mut()
        .unwrap()
        .push(json!("runtime:execute"));
    consumer["dependencies"] = json!([{"id":"python-runtime","version":{"min":"1.0.0","maxExclusive":"2.0.0"},"optional":true}]);
    consumer["runtimeRequirements"] = json!([{"capabilityId":"python-runtime","engine":"python","version":{"min":"3.14.0","maxExclusive":"3.15.0"}}]);
    let consumer = validate_manifest(&consumer.to_string()).unwrap();
    let make_registry = || {
        Registry::new([
            installed(first.clone()),
            installed(second.clone()),
            installed(consumer.clone()),
        ])
        .unwrap()
    };
    let unavailable = make_registry();
    unavailable.validate_plugin(&consumer.id).unwrap();
    assert_eq!(
        unavailable
            .capability(&consumer.id, "python-runtime")
            .unwrap_err(),
        "RUNTIME_UNAVAILABLE"
    );
    let metadata = |version: &str| {
        serde_json::from_value(json!({"engine":"python","version":version,"resourceVersion":"1.4.0","toolId":"python","resourceId":"runtime-data"})).unwrap()
    };
    let registry = make_registry().with_runtimes(std::collections::HashMap::from([
        (
            (first.id.clone(), "python-runtime".into()),
            Ok(metadata("3.13.9")),
        ),
        (
            (second.id.clone(), "python-runtime".into()),
            Ok(metadata("3.14.7")),
        ),
    ]));
    let binding = registry.capability(&consumer.id, "python-runtime").unwrap();
    assert_eq!(binding.provider_id, second.id);
    assert_eq!(binding.export.version, "1.0.0");
    assert_eq!(
        registry
            .runtime_environment(&second.id, "python-runtime")
            .unwrap()
            .unwrap()
            .resource_version,
        "1.4.0"
    );
    let admitted = session(consumer)
        .admit(
            &registry,
            &request(
                1,
                json!({"kind":"service","id":"python-runtime"}),
                "run",
                json!({"args":[]}),
            ),
            "main:frame-1",
            1,
        )
        .unwrap();
    let Route::Backend {
        service: Some(service),
        ..
    } = admitted.route
    else {
        panic!("Expected runtime provider route")
    };
    assert!(service
        .validate_result(&json!({"exitCode":0,"stdout":"","stderr":""}))
        .is_ok());
    assert!(service.validate_result(&json!({"fake":true})).is_err());
}
