"""One scoped CLI link attempt, with a real TTY and no raw output persistence.

Only the documented empty database-password prompt is answered. This skips
linkDatabase in installed Supabase CLI 2.22.6. No token/password is supplied.
"""
import hashlib
import json
import os
import pty
import re
import select
import signal
import subprocess
import time

PROJECT = "iklsghevdtqqkjuaympc"
WORKDIR = "/Users/M2proMini/Documents/khanyong_projects"
CLI = "/usr/local/bin/supabase"

if os.environ.get("SUPABASE_DB_PASSWORD") or os.environ.get("DB_PASSWORD"):
    raise SystemExit("STOP: database-password environment is present; value not read out")
if subprocess.check_output([CLI, "--version"], stderr=subprocess.DEVNULL).strip() != b"2.22.6":
    raise SystemExit("STOP: CLI version differs from reviewed 2.22.6")

master, slave = pty.openpty()
proc = subprocess.Popen(
    [CLI, "link", "--project-ref", PROJECT], cwd=WORKDIR,
    stdin=slave, stdout=slave, stderr=slave, close_fds=True,
    start_new_session=True,
)
os.close(slave)
captured = bytearray()
empty_password_sent = False
stop_reason = None
deadline = time.monotonic() + 45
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
            clean = re.sub(r"\x1b\[[0-?]*[ -/]*[@-~]", "", captured.decode("utf-8", "replace"))
            if "Enter your database password (or leave blank to skip):" in clean and not empty_password_sent:
                os.write(master, b"\r")
                empty_password_sent = True
            elif re.search(r"Enter (?:your )?(?:access |API )?token", clean, re.I):
                stop_reason = "USER_LOCAL_AUTHENTICATION_REQUIRED"
                os.killpg(proc.pid, signal.SIGINT)
                break
        if time.monotonic() >= deadline:
            stop_reason = "TIMEOUT_NO_AUTOMATIC_RETRY"
            os.killpg(proc.pid, signal.SIGINT)
            break
        if proc.poll() is not None and not ready:
            break
    try:
        exit_code = proc.wait(timeout=5)
    except subprocess.TimeoutExpired:
        proc.terminate()
        exit_code = proc.wait(timeout=5)
finally:
    os.close(master)

clean = re.sub(r"\x1b\[[0-?]*[ -/]*[@-~]", "", captured.decode("utf-8", "replace"))
print(json.dumps({
    "command": "supabase link --project-ref " + PROJECT,
    "cli_version": "2.22.6", "exit_code": exit_code,
    "database_password_empty_tty_response_sent": empty_password_sent,
    "finished_link_message_seen": "supabase link" in clean and "Finished" in clean,
    "missing_access_token_message_seen": "Access token not provided" in clean,
    "auth_error_seen": bool(re.search(r"unauthorized|invalid access token|access token not provided", clean, re.I)),
    "network_error_seen": bool(re.search(r"no such host|connection refused|network is unreachable|operation not permitted", clean, re.I)),
    "config_diff_warning_seen": "Local config differs" in clean,
    "stop_reason": stop_reason,
    "raw_output_bytes": len(captured),
    "raw_output_sha256": hashlib.sha256(captured).hexdigest(),
    "raw_output_persisted": False,
    "raw_output_displayed": False,
    "project_ref_file_exists": os.path.isfile(os.path.join(WORKDIR, "supabase/.temp/project-ref")),
}, indent=2))
