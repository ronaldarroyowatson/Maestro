#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use serde::Serialize;
use std::collections::BTreeMap;
use std::fs;
use std::path::{Path, PathBuf};
use std::process::Command;
use std::time::Duration;
use tauri::{Manager, Runtime};

#[derive(Serialize)]
struct RuntimePlatformInfo {
    ok: bool,
    runtime_id: String,
    target: String,
    platform: String,
    architecture: String,
    runtime_version: String,
}

#[derive(Serialize)]
struct DistributionGateResult {
    ok: bool,
    channel: String,
    allowed: bool,
    checks: Vec<String>,
    errors: Vec<String>,
}

fn allowed_channels() -> [&'static str; 3] {
    ["stable", "preview", "dev"]
}

fn is_allowed_channel(channel: &str) -> bool {
    allowed_channels().contains(&channel)
}

fn allowed_shell_commands() -> Vec<String> {
    if let Ok(value) = std::env::var("MAESTRO_ALLOWED_SHELL_COMMANDS") {
        let parsed = value
            .split(',')
            .map(|entry| entry.trim().to_ascii_lowercase())
            .filter(|entry| !entry.is_empty())
            .collect::<Vec<_>>();
        if !parsed.is_empty() {
            return parsed;
        }
    }
    vec!["echo".to_string(), "whoami".to_string()]
}

fn runtime_root<R: Runtime>(app: &tauri::AppHandle<R>) -> Result<PathBuf, String> {
    app.path()
        .app_data_dir()
        .map_err(|error| error.to_string())
        .map(|dir| dir.join("runtime"))
}

fn normalize_runtime_path(base: &Path, relative_path: &str) -> Result<PathBuf, String> {
    let normalized = relative_path.replace('\\', "/").trim_start_matches('/').to_string();
    let candidate = base.join(normalized);
    if !candidate.starts_with(base) {
        return Err("runtime file path is outside the runtime directory".to_string());
    }
    Ok(candidate)
}

fn otto_command_base_from_registration() -> String {
    let registration = PathBuf::from("runtime").join("otto-server-port.json");
    if let Ok(content) = fs::read_to_string(registration) {
        if let Ok(parsed) = serde_json::from_str::<serde_json::Value>(&content) {
            if let Some(port) = parsed.get("port").and_then(|value| value.as_u64()) {
                return format!("http://127.0.0.1:{port}/v1/commands");
            }
        }
    }
    "http://127.0.0.1:7430/v1/commands".to_string()
}

fn call_otto_command(path: &str, payload: serde_json::Value) -> Result<serde_json::Value, String> {
    let base = otto_command_base_from_registration();
    let url = format!("{}/{}", base.trim_end_matches('/'), path.trim_start_matches('/'));
    let client = reqwest::blocking::Client::builder()
        .timeout(Duration::from_secs(8))
        .build()
        .map_err(|error| error.to_string())?;
    let response = client
        .post(url)
        .json(&payload)
        .send()
        .map_err(|error| error.to_string())?;
    let status = response.status();
    let body = response
        .json::<serde_json::Value>()
        .map_err(|error| error.to_string())?;
    if !status.is_success() {
        return Err(
            body.get("error")
                .and_then(|value| value.as_str())
                .unwrap_or("Otto command request failed")
                .to_string(),
        );
    }
    Ok(body)
}

fn body_allows_release(body: &serde_json::Value) -> bool {
    if let Some(allowed) = body.get("allowed").and_then(|value| value.as_bool()) {
        return allowed;
    }
    if let Some(decision) = body.get("decision").and_then(|value| value.as_str()) {
        return decision.eq_ignore_ascii_case("allow");
    }
    body.get("ok").and_then(|value| value.as_bool()).unwrap_or(false)
}

#[tauri::command]
fn runtime_platform_info() -> RuntimePlatformInfo {
    RuntimePlatformInfo {
        ok: true,
        runtime_id: "tauri".to_string(),
        target: "tauri".to_string(),
        platform: std::env::consts::OS.to_string(),
        architecture: std::env::consts::ARCH.to_string(),
        runtime_version: env!("CARGO_PKG_VERSION").to_string(),
    }
}

#[tauri::command]
fn runtime_notify<R: Runtime>(app: tauri::AppHandle<R>, level: String, title: String, message: String) -> Result<bool, String> {
    let root = runtime_root(&app)?;
    fs::create_dir_all(&root).map_err(|error| error.to_string())?;
    let log_file = root.join("notifications.log");
    let entry = format!(
        "{} [{}] {} {}\n",
        chrono::Utc::now().to_rfc3339(),
        level.to_uppercase(),
        title,
        message
    );
    fs::OpenOptions::new()
        .create(true)
        .append(true)
        .open(log_file)
        .and_then(|mut file| std::io::Write::write_all(&mut file, entry.as_bytes()))
        .map_err(|error| error.to_string())?;
    Ok(true)
}

#[tauri::command]
fn runtime_file_write<R: Runtime>(app: tauri::AppHandle<R>, path: String, content: String) -> Result<String, String> {
    if content.len() > 2_000_000 {
        return Err("runtime file write rejected: payload exceeds 2MB limit".to_string());
    }
    let root = runtime_root(&app)?;
    fs::create_dir_all(&root).map_err(|error| error.to_string())?;
    let candidate = normalize_runtime_path(&root, &path)?;
    if let Some(parent) = candidate.parent() {
        fs::create_dir_all(parent).map_err(|error| error.to_string())?;
    }
    fs::write(&candidate, content).map_err(|error| error.to_string())?;
    Ok(candidate.display().to_string())
}

#[tauri::command]
fn runtime_file_read<R: Runtime>(app: tauri::AppHandle<R>, path: String) -> Result<String, String> {
    let root = runtime_root(&app)?;
    let candidate = normalize_runtime_path(&root, &path)?;
    fs::read_to_string(candidate).map_err(|error| error.to_string())
}

#[tauri::command]
fn runtime_file_exists<R: Runtime>(app: tauri::AppHandle<R>, path: String) -> Result<bool, String> {
    let root = runtime_root(&app)?;
    let candidate = normalize_runtime_path(&root, &path)?;
    Ok(candidate.exists())
}

#[tauri::command]
fn runtime_diagnostics_snapshot<R: Runtime>(app: tauri::AppHandle<R>) -> Result<serde_json::Value, String> {
    let root = runtime_root(&app)?;
    let mut payload = BTreeMap::<String, serde_json::Value>::new();
    payload.insert("runtime".to_string(), serde_json::Value::String("tauri".to_string()));
    payload.insert("target".to_string(), serde_json::Value::String("desktop".to_string()));
    payload.insert("platform".to_string(), serde_json::Value::String(std::env::consts::OS.to_string()));
    payload.insert("architecture".to_string(), serde_json::Value::String(std::env::consts::ARCH.to_string()));
    payload.insert("runtimeRoot".to_string(), serde_json::Value::String(root.display().to_string()));
    payload.insert(
        "capturedAt".to_string(),
        serde_json::Value::String(chrono::Utc::now().to_rfc3339()),
    );
    Ok(serde_json::to_value(payload).map_err(|error| error.to_string())?)
}

#[tauri::command]
fn runtime_diagnostics_export<R: Runtime>(app: tauri::AppHandle<R>, format: String) -> Result<String, String> {
    let root = runtime_root(&app)?;
    let log_file = root.join("notifications.log");
    let content = fs::read_to_string(log_file).unwrap_or_default();
    if format == "csv" {
      let mut rows = vec!["entry".to_string()];
      for line in content.lines() {
        rows.push(format!("\"{}\"", line.replace('"', "\"\"")));
      }
      return Ok(rows.join("\n"));
    }
    Ok(serde_json::to_string_pretty(&content.lines().collect::<Vec<_>>()).map_err(|error| error.to_string())?)
}

#[tauri::command]
fn runtime_distribution_gate_decide(channel: Option<String>) -> DistributionGateResult {
    let selected_channel = channel.unwrap_or_else(|| "stable".to_string()).to_ascii_lowercase();
    if !is_allowed_channel(&selected_channel) {
        return DistributionGateResult {
            ok: false,
            channel: selected_channel,
            allowed: false,
            checks: vec!["release-channel-policy".to_string()],
            errors: vec!["channel is not allowed by release policy".to_string()],
        };
    }

    let mut checks = vec!["release-channel-policy".to_string()];
    let mut errors = Vec::<String>::new();
    let mut allowed = true;

    match call_otto_command(
        "otto/distribution/trust/decide",
        serde_json::json!({
            "channel": selected_channel,
            "platform": std::env::consts::OS
        }),
    ) {
        Ok(body) => {
            checks.push("distribution-trust-decision".to_string());
            if !body_allows_release(&body) {
                allowed = false;
                errors.push("distribution trust decision denied artifact promotion".to_string());
            }
        }
        Err(error) => {
            allowed = false;
            errors.push(format!("distribution trust decision unavailable: {error}"));
        }
    }

    match call_otto_command(
        "otto/release/trust/decide",
        serde_json::json!({
            "channel": selected_channel,
            "platform": std::env::consts::OS
        }),
    ) {
        Ok(body) => {
            checks.push("release-trust-decision".to_string());
            if !body_allows_release(&body) {
                allowed = false;
                errors.push("release trust decision denied promotion".to_string());
            }
        }
        Err(error) => {
            allowed = false;
            errors.push(format!("release trust decision unavailable: {error}"));
        }
    }

    DistributionGateResult {
        ok: allowed,
        channel: selected_channel,
        allowed,
        checks,
        errors,
    }
}

#[tauri::command]
fn runtime_updater_check(channel: Option<String>) -> serde_json::Value {
    let gate = runtime_distribution_gate_decide(channel.clone());
    if !gate.allowed {
        return serde_json::json!({
          "available": false,
          "channel": gate.channel,
          "notes": format!("Update blocked by distribution trust gate: {}", gate.errors.join("; ")),
          "gate": gate
        });
    }
    serde_json::json!({
      "available": false,
      "channel": gate.channel,
      "notes": "Updater trust gate passed; no update payload declared in prototype channel.",
      "gate": gate
    })
}

#[tauri::command]
fn runtime_updater_apply(version: Option<String>, channel: Option<String>) -> serde_json::Value {
    let gate = runtime_distribution_gate_decide(channel.clone());
    if !gate.allowed {
        return serde_json::json!({
          "ok": false,
          "appliedVersion": version,
          "restartRequired": false,
          "message": format!("Update blocked by trust gate: {}", gate.errors.join("; ")),
          "gate": gate
        });
    }

    let selected_channel = channel.unwrap_or_else(|| "stable".to_string());
    let begin = call_otto_command(
        "otto/install/transaction/begin",
        serde_json::json!({
            "operation": "desktop-update",
            "channel": selected_channel,
            "requestedVersion": version
        }),
    );
    let begin_body = match begin {
        Ok(value) => value,
        Err(error) => {
            return serde_json::json!({
              "ok": false,
              "appliedVersion": version,
              "restartRequired": false,
              "message": format!("Failed to begin update transaction: {error}")
            });
        }
    };

    let transaction_id = begin_body
        .get("transactionId")
        .or_else(|| begin_body.get("transaction_id"))
        .and_then(|value| value.as_str())
        .unwrap_or("unknown")
        .to_string();

    let apply = call_otto_command(
        "otto/update/transaction/apply",
        serde_json::json!({
            "transactionId": transaction_id,
            "version": version,
            "channel": selected_channel
        }),
    );

    match apply {
        Ok(body) if body_allows_release(&body) => {
            let _ = call_otto_command(
                "otto/install/transaction/commit",
                serde_json::json!({ "transactionId": transaction_id }),
            );
            serde_json::json!({
              "ok": true,
              "appliedVersion": version,
              "restartRequired": true,
              "message": "Transactional update apply succeeded.",
              "transactionId": transaction_id
            })
        }
        Ok(body) => {
            let _ = call_otto_command(
                "otto/install/transaction/abort",
                serde_json::json!({
                    "transactionId": transaction_id,
                    "reason": "update-apply-denied"
                }),
            );
            let _ = call_otto_command(
                "otto/rollback/execute/state",
                serde_json::json!({
                    "transactionId": transaction_id,
                    "reason": "update-apply-denied"
                }),
            );
            serde_json::json!({
              "ok": false,
              "appliedVersion": version,
              "restartRequired": false,
              "message": "Transactional update apply denied by policy/trust checks.",
              "transactionId": transaction_id,
              "details": body
            })
        }
        Err(error) => {
            let _ = call_otto_command(
                "otto/install/transaction/abort",
                serde_json::json!({
                    "transactionId": transaction_id,
                    "reason": "update-apply-error",
                    "error": error
                }),
            );
            let _ = call_otto_command(
                "otto/rollback/execute/state",
                serde_json::json!({
                    "transactionId": transaction_id,
                    "reason": "update-apply-error"
                }),
            );
            serde_json::json!({
              "ok": false,
              "appliedVersion": version,
              "restartRequired": false,
              "message": "Transactional update failed and rollback was requested.",
              "transactionId": transaction_id,
              "error": error
            })
        }
    }
}

#[tauri::command]
fn runtime_shell_open(url: String) -> Result<bool, String> {
    if !(url.starts_with("https://") || url.starts_with("http://") || url.starts_with("mailto:")) {
        return Err("shell open denied by policy: only https/http/mailto URLs are permitted".to_string());
    }
    let result = if cfg!(target_os = "windows") {
        Command::new("cmd").args(["/C", "start", "", &url]).status()
    } else if cfg!(target_os = "macos") {
        Command::new("open").arg(&url).status()
    } else {
        Command::new("xdg-open").arg(&url).status()
    };
    result.map(|_| true).map_err(|error| error.to_string())
}

#[tauri::command]
fn runtime_shell_command(command: String, args: Vec<String>) -> serde_json::Value {
    let normalized = command.trim().to_ascii_lowercase();
    let policy = allowed_shell_commands();
    if !policy.iter().any(|allowed| allowed == &normalized) {
        return serde_json::json!({
          "ok": false,
          "error": format!("shell command denied by least-privilege policy: {command}"),
          "allowedCommands": policy
        });
    }
    match Command::new(command).args(args).output() {
        Ok(output) => serde_json::json!({
          "ok": output.status.success(),
          "output": String::from_utf8_lossy(&output.stdout).to_string(),
          "error": if output.status.success() { serde_json::Value::Null } else { serde_json::Value::String(String::from_utf8_lossy(&output.stderr).to_string()) }
        }),
        Err(error) => serde_json::json!({
          "ok": false,
          "error": error.to_string()
        }),
    }
}

#[tauri::command]
fn runtime_otto_command_base() -> String {
    otto_command_base_from_registration()
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            runtime_platform_info,
            runtime_notify,
            runtime_file_write,
            runtime_file_read,
            runtime_file_exists,
            runtime_diagnostics_snapshot,
            runtime_diagnostics_export,
            runtime_updater_check,
            runtime_updater_apply,
            runtime_distribution_gate_decide,
            runtime_shell_open,
            runtime_shell_command,
            runtime_otto_command_base
        ])
        .setup(|app| {
            let root = runtime_root(&app.handle())?;
            fs::create_dir_all(root)?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running Maestro Tauri prototype");
}

#[cfg(test)]
mod tests {
    use super::{allowed_shell_commands, is_allowed_channel};

    #[test]
    fn allows_expected_release_channels() {
        assert!(is_allowed_channel("stable"));
        assert!(is_allowed_channel("preview"));
        assert!(is_allowed_channel("dev"));
        assert!(!is_allowed_channel("nightly"));
    }

    #[test]
    fn shell_policy_default_is_least_privilege() {
        let commands = allowed_shell_commands();
        assert!(commands.contains(&"echo".to_string()));
        assert!(commands.contains(&"whoami".to_string()));
        assert!(!commands.contains(&"powershell".to_string()));
    }
}

