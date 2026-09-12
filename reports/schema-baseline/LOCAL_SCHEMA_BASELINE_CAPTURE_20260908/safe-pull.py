"""One scoped initial db pull; never print raw CLI output or supply a secret.

Requires the already linked project and the already downloaded, exact image.
Stops at credential prompts so the user can authenticate locally. Only the
explicit remote migration-history question receives an answer: n, never Enter.
Do not rerun after a migration file has been created.
"""
import datetime
import hashlib
import json
import os
from pathlib import Path
import pty
import re
import select
import signal
import subprocess
import time

ROOT = Path("/Users/M2proMini/Documents/khanyong_projects")
CLI = "/usr/local/bin/supabase"
PROJECT = "iklsghevdtqqkjuaympc"
IMAGE = "public.ecr.aws/supabase/postgres:15.8.1.073"
EXPECTED_CONFIG = "036acf9475213ca71f725ab15fc2605cd17277ced6ba8d19a0aa2a9c748c7a19"
EXPECTED_DIGEST = "public.ecr.aws/supabase/postgres@sha256:110e26cd699b88885de75950866ba04d03ee33b6b4275b6b79f7527abc86b637"


def stop(message):
    raise SystemExit("STOP: " + message)


def utc_now():
    return datetime.datetime.now(datetime.timezone.utc).isoformat()


def local_capture(args):
    result = subprocess.run(args, cwd=ROOT, capture_output=True)
    if result.returncode:
        stop("read-only prerequisite failed; raw output suppressed")
    return result.stdout


if Path.cwd().resolve() != ROOT:
    stop("working directory differs")
if (ROOT / "supabase/.temp/project-ref").read_text().strip() != PROJECT:
    stop("linked project differs")
if (ROOT / "supabase/.temp/postgres-version").read_text().strip() != "15.8.1.073":
    stop("linked PostgreSQL image tag differs")
if hashlib.sha256((ROOT / "supabase/config.toml").read_bytes()).hexdigest() != EXPECTED_CONFIG:
    stop("existing config changed")
if list((ROOT / "supabase/migrations").iterdir()):
    stop("migrations is not empty; do not replay or overwrite files")
if local_capture([CLI, "--version"]).strip() != b"2.22.6":
    stop("CLI version differs from reviewed 2.22.6")
if local_capture(["git", "branch", "--show-current"]).strip() != b"chore/supabase-migration-baseline":
    stop("branch differs")
if any(os.environ.get(k) for k in ("SUPABASE_DB_PASSWORD", "DB_PASSWORD", "SUPABASE_INTERNAL_IMAGE_REGISTRY")):
    stop("password or registry environment is present; values suppressed")
task_env = os.environ.get("SUPABASE_ENV", "development")
if task_env != "development":
    stop("dotenv environment differs from reviewed development")
for folder in (ROOT / "supabase", ROOT):
    for name in (".env.development.local", ".env.local", ".env.development", ".env"):
        candidate = folder / name
        if candidate.exists() and re.search(
            r"^\s*(?:export\s+)?(?:SUPABASE_DB_PASSWORD|DB_PASSWORD|SUPABASE_INTERNAL_IMAGE_REGISTRY)\s*=",
            candidate.read_text(), re.M,
        ):
            stop("guarded dotenv assignment present; values suppressed")
image_info = json.loads(local_capture(["docker", "image", "inspect", IMAGE]))[0]
if EXPECTED_DIGEST not in image_info.get("RepoDigests", []):
    stop("image digest differs from user download")
if (image_info.get("Os"), image_info.get("Architecture")) != ("linux", "arm64"):
    stop("image platform differs")

started = utc_now()
os.umask(0o077)
master, slave = pty.openpty()
proc = subprocess.Popen(
    [CLI, "db", "pull"], cwd=ROOT, stdin=slave, stdout=slave,
    stderr=slave, close_fds=True, start_new_session=True,
)
os.close(slave)
captured = bytearray()
history_no_sent = False
stop_reason = None
deadline = time.monotonic() + 300
announced = set()


def cleaned():
    return re.sub(r"\x1b\[[0-?]*[ -/]*[@-~]", "", captured.decode("utf-8", "replace"))


def cancel(reason):
    global stop_reason
    stop_reason = reason
    if proc.poll() is None:
        os.killpg(proc.pid, signal.SIGINT)


try:
    while True:
        ready, _, _ = select.select([master], [], [], 0.25)
        if ready:
            try:
                chunk = os.read(master, 65536)
            except OSError:
                break
            if not chunk:
                break
            captured.extend(chunk)
            clean = cleaned()
            if re.search(r"Enter (?:your )?(?:database |DB )?password", clean, re.I):
                cancel("USER_LOCAL_DATABASE_PASSWORD_REQUIRED")
                break
            if re.search(r"Enter (?:your )?(?:access |API )?token", clean, re.I):
                cancel("USER_LOCAL_AUTHENTICATION_REQUIRED")
                break
            if "Update remote migration history table?" in clean and not history_no_sent:
                os.write(master, b"n\r")
                history_no_sent = True
                print(json.dumps({"event": "REMOTE_HISTORY_QUESTION_ANSWERED_N"}), flush=True)
            for text, event in (("Connecting to remote database", "CONNECTING"),
                                ("Dumping schema from remote database", "DUMPING_SCHEMA"),
                                ("Schema written to", "SCHEMA_FILE_WRITTEN")):
                if text in clean and event not in announced:
                    announced.add(event)
                    print(json.dumps({"event": event}), flush=True)
            if len(captured) > 8 * 1024 * 1024:
                cancel("OUTPUT_LIMIT_NO_AUTOMATIC_RETRY")
                break
        if time.monotonic() >= deadline:
            cancel("TIMEOUT_NO_AUTOMATIC_RETRY")
            break
        if proc.poll() is not None and not ready:
            break
    try:
        exit_code = proc.wait(timeout=5)
    except subprocess.TimeoutExpired:
        os.killpg(proc.pid, signal.SIGTERM)
        exit_code = proc.wait(timeout=5)
finally:
    os.close(master)

clean = cleaned()
files = []
for file in sorted((ROOT / "supabase/migrations").iterdir()):
    if file.is_file():
        content = file.read_bytes()
        files.append({"path": str(file.relative_to(ROOT)), "bytes": len(content),
                      "sha256": hashlib.sha256(content).hexdigest()})
print(json.dumps({
    "command": "supabase db pull", "cli_version": "2.22.6", "project_ref": PROJECT,
    "started_at_utc": started, "ended_at_utc": utc_now(), "exit_code": exit_code,
    "stop_reason": stop_reason, "database_password_supplied": False,
    "history_question_seen": "Update remote migration history table?" in clean,
    "history_question_answer": "n" if history_no_sent else None,
    "finished_pull_message_seen": "Finished supabase db pull" in clean,
    "history_repair_message_seen": "Repaired migration history" in clean,
    "authentication_error_seen": bool(re.search(r"password authentication failed|unauthorized|invalid access token", clean, re.I)),
    "network_error_seen": bool(re.search(r"no such host|connection refused|network is unreachable|operation not permitted", clean, re.I)),
    "raw_output_bytes": len(captured), "raw_output_sha256": hashlib.sha256(captured).hexdigest(),
    "raw_output_persisted": False, "raw_output_displayed": False,
    "generated_migrations": files,
}, indent=2), flush=True)
