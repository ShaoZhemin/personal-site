#!/usr/bin/env python3
"""邵哲敏个人网站后台 —— 登录、内容草稿、发布、上传。"""
import hashlib
import json
import os
import re
import secrets
import threading
import time
from pathlib import Path

from flask import Flask, jsonify, request, send_from_directory, session, redirect, abort
from werkzeug.security import check_password_hash

APP_DIR = Path(__file__).resolve().parent
CONFIG_PATH = Path(os.environ.get("ADMIN_CONFIG", APP_DIR / "config.json"))
SITE_ROOT = Path(os.environ.get("SITE_ROOT", "/var/www/shaozhemin"))
DATA_DIR = SITE_ROOT / "data"
DRAFT_DIR = Path(os.environ.get("DRAFT_DIR", "/var/lib/shaozhemin/drafts"))
COMMENTS_PATH = Path(os.environ.get("COMMENTS_PATH", "/var/lib/shaozhemin/comments.json"))
UPLOAD_DIR = SITE_ROOT / "assets" / "img" / "uploads"
ADMIN_DIR = APP_DIR / "admin"

ALLOWED = {"site", "gallery", "articles", "journal"}
MAX_BODY = 2 * 1024 * 1024
MAX_COMMENT_BODY = 16 * 1024
MAX_UPLOAD = 500 * 1024 * 1024

# 留言：同一 IP 10 分钟 5 条；名字 20 字、内容 1000 字
COMMENT_NAME_MAX = 20
COMMENT_TEXT_MAX = 1000
COMMENT_WINDOW = 10 * 60
COMMENT_LIMIT = 5
COMMENT_HITS: dict[str, list[float]] = {}
COMMENT_HITS_LOCK = threading.Lock()
COMMENTS_LOCK = threading.Lock()

CONFIG = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))

app = Flask(__name__, static_folder=None)
app.config.update(
    SECRET_KEY=CONFIG["secret_key"],
    SESSION_COOKIE_NAME="szm_admin",
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SECURE=True,
    SESSION_COOKIE_SAMESITE="Lax",
    PERMANENT_SESSION_LIFETIME=60 * 60 * 24 * 30,
    MAX_CONTENT_LENGTH=MAX_UPLOAD + 4 * 1024 * 1024,
)

DRAFT_DIR.mkdir(parents=True, exist_ok=True)
DATA_DIR.mkdir(parents=True, exist_ok=True)
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

ATTEMPTS: dict[str, list[float]] = {}


def client_ip() -> str:
    return request.headers.get("X-Real-IP") or request.remote_addr or "?"


def too_many(ip: str) -> bool:
    now = time.time()
    arr = [t for t in ATTEMPTS.get(ip, []) if now - t < 600]
    ATTEMPTS[ip] = arr
    return len(arr) >= 8


def require_login():
    if not session.get("u"):
        abort(401)


def safe_name(name: str) -> str:
    if name not in ALLOWED:
        abort(404)
    return name


def read_json(path: Path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return None


def write_json(path: Path, obj):
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(obj, ensure_ascii=False, indent=2), encoding="utf-8")
    os.replace(tmp, path)


def csrf_ok() -> bool:
    if request.method in ("GET", "HEAD", "OPTIONS"):
        return True
    if request.headers.get("X-Admin") != "1":
        return False
    origin = request.headers.get("Origin")
    host = request.headers.get("Host", "")
    if origin and host and origin.split("://")[-1] != host:
        return False
    return True


# ---------------------------------------------------------------- 留言
def normalize_text(raw, keep_newlines: bool = False) -> str:
    """统一换行、去掉控制字符；保留换行（留言正文）或压成空格（署名）。"""
    text = str(raw or "").replace("\r\n", "\n").replace("\r", "\n")
    text = "".join(
        ch for ch in text
        if (keep_newlines and ch == "\n") or ch == "\t" or ord(ch) >= 32
    )
    return text.strip()


def clean_name(raw) -> str:
    return " ".join(normalize_text(raw).split())[:COMMENT_NAME_MAX] or "匿名"


def ip_hash(ip: str) -> str:
    raw = f"comments:{CONFIG['secret_key']}:{ip}".encode("utf-8")
    return hashlib.sha256(raw).hexdigest()[:16]


def load_comments() -> dict:
    if not COMMENTS_PATH.exists():
        return {}
    data = read_json(COMMENTS_PATH)
    if not isinstance(data, dict):
        raise RuntimeError("comments.json 格式损坏")
    return data


def save_comments(data: dict):
    COMMENTS_PATH.parent.mkdir(parents=True, exist_ok=True)
    write_json(COMMENTS_PATH, data)
    try:
        os.chmod(COMMENTS_PATH, 0o600)
    except OSError:
        pass


def public_comment(c: dict) -> dict:
    return {
        "id": c.get("id", ""),
        "name": c.get("name") or "匿名",
        "text": c.get("text", ""),
        "ts": c.get("ts", 0),
    }


def comment_ts(c: dict) -> int:
    try:
        return int(c.get("ts") or 0)
    except (TypeError, ValueError):
        return 0


def same_origin() -> bool:
    origin = request.headers.get("Origin")
    if not origin:
        return True
    host = request.headers.get("Host", "")
    return bool(host) and origin.split("://")[-1] == host


def comment_rate_ok(ip: str) -> bool:
    now = time.time()
    with COMMENT_HITS_LOCK:
        arr = [t for t in COMMENT_HITS.get(ip, []) if now - t < COMMENT_WINDOW]
        COMMENT_HITS[ip] = arr
        if len(COMMENT_HITS) > 2000:
            for key in [k for k, v in COMMENT_HITS.items() if not v or v[-1] < now - COMMENT_WINDOW]:
                COMMENT_HITS.pop(key, None)
        if len(arr) >= COMMENT_LIMIT:
            return False
        arr.append(now)
        return True


def find_version(project_id: str, version: str):
    data = read_json(DATA_DIR / "journal.json") or {}
    for project in data.get("projects") or []:
        if project.get("id") != project_id:
            continue
        for item in project.get("versions") or []:
            if item.get("v") == version:
                return project
    return None


# ---------------------------------------------------------------- 静态页面
def no_store(resp):
    resp.headers["Cache-Control"] = "no-store, max-age=0"
    return resp


@app.get("/admin/")
@app.get("/admin")
def admin_index():
    if not session.get("u"):
        return redirect("/admin/login", code=302)
    return no_store(send_from_directory(ADMIN_DIR, "index.html"))


@app.get("/admin/login")
def admin_login_page():
    if session.get("u"):
        return redirect("/admin/", code=302)
    return no_store(send_from_directory(ADMIN_DIR, "login.html"))


@app.get("/admin/<path:name>")
def admin_assets(name: str):
    target = (ADMIN_DIR / name).resolve()
    if not str(target).startswith(str(ADMIN_DIR.resolve())):
        abort(404)
    if not target.is_file():
        abort(404)
    return no_store(send_from_directory(ADMIN_DIR, name))


# ---------------------------------------------------------------- 认证
@app.post("/api/login")
def login():
    ip = client_ip()
    if too_many(ip):
        return jsonify(ok=False, error="尝试次数太多，请 10 分钟后再试"), 429

    body = request.get_json(silent=True) or {}
    user = str(body.get("username", "")).strip()
    pw = str(body.get("password", ""))

    ok = user == CONFIG["username"] and check_password_hash(CONFIG["password_hash"], pw)
    if not ok:
        ATTEMPTS.setdefault(ip, []).append(time.time())
        time.sleep(0.4)
        return jsonify(ok=False, error="账号或密码不对"), 401

    session.clear()
    session.permanent = True
    session["u"] = CONFIG["username"]
    ATTEMPTS.pop(ip, None)
    return jsonify(ok=True)


@app.post("/api/logout")
def logout():
    session.clear()
    return jsonify(ok=True)


@app.get("/api/session")
def api_session():
    return jsonify(ok=True, authenticated=bool(session.get("u")), user=session.get("u"))


# ---------------------------------------------------------------- 内容
@app.get("/api/content/<name>")
def get_content(name: str):
    require_login()
    name = safe_name(name)
    draft = DRAFT_DIR / f"{name}.json"
    published = DATA_DIR / f"{name}.json"
    source = draft if draft.exists() else published
    return jsonify(ok=True, content=read_json(source) if source.exists() else None,
                   hasDraft=draft.exists())


@app.put("/api/content/<name>")
def put_content(name: str):
    require_login()
    if not csrf_ok():
        abort(403)
    name = safe_name(name)
    if request.content_length and request.content_length > MAX_BODY:
        return jsonify(ok=False, error="内容太大"), 413
    body = request.get_json(silent=True)
    if body is None:
        return jsonify(ok=False, error="格式不对"), 400
    write_json(DRAFT_DIR / f"{name}.json", body)
    return jsonify(ok=True)


@app.get("/api/status")
def status():
    require_login()
    names = {}
    for name in sorted(ALLOWED):
        draft = DRAFT_DIR / f"{name}.json"
        pub = DATA_DIR / f"{name}.json"
        names[name] = {
            "hasDraft": draft.exists(),
            "draftAt": int(draft.stat().st_mtime) if draft.exists() else None,
            "publishedAt": int(pub.stat().st_mtime) if pub.exists() else None,
        }
    return jsonify(ok=True, items=names)


@app.post("/api/publish")
def publish():
    require_login()
    if not csrf_ok():
        abort(403)
    published = []
    for draft in DRAFT_DIR.glob("*.json"):
        name = draft.stem
        if name not in ALLOWED:
            continue
        write_json(DATA_DIR / f"{name}.json", read_json(draft))
        draft.unlink(missing_ok=True)
        published.append(name)
    return jsonify(ok=True, published=published)


@app.post("/api/discard")
def discard():
    require_login()
    if not csrf_ok():
        abort(403)
    for draft in DRAFT_DIR.glob("*.json"):
        draft.unlink(missing_ok=True)
    return jsonify(ok=True)


# ---------------------------------------------------------------- 上传
@app.post("/api/upload")
def upload():
    require_login()
    if not csrf_ok():
        abort(403)
    f = request.files.get("file")
    if not f or not f.filename:
        return jsonify(ok=False, error="没有文件"), 400
    ext = Path(f.filename).suffix.lower()
    if ext not in {".jpg", ".jpeg", ".png", ".webp", ".avif", ".mp4", ".mov", ".webm"}:
        return jsonify(ok=False, error="只支持图片或视频"), 400
    name = f"{int(time.time())}-{secrets.token_hex(4)}{ext}"
    f.save(UPLOAD_DIR / name)
    return jsonify(ok=True, url=f"/assets/img/uploads/{name}")


# ---------------------------------------------------------------- 留言
@app.get("/api/comments")
def list_comments():
    project_id = (request.args.get("project") or "").strip()
    version = (request.args.get("v") or "").strip()
    if not project_id or not version:
        return jsonify(ok=False, error="缺少项目或版本参数"), 400
    with COMMENTS_LOCK:
        data = load_comments()
    versions = data.get(project_id)
    items = versions.get(version) if isinstance(versions, dict) else []
    items = [c for c in items if isinstance(c, dict)] if isinstance(items, list) else []
    items.reverse()
    items.sort(key=comment_ts, reverse=True)
    resp = jsonify(ok=True, comments=[public_comment(c) for c in items], count=len(items))
    return no_store(resp)


@app.post("/api/comments")
def create_comment():
    if not same_origin():
        return jsonify(ok=False, error="来源不合法"), 403
    if request.content_length and request.content_length > MAX_COMMENT_BODY:
        return jsonify(ok=False, error="内容太大"), 413
    body = request.get_json(silent=True)
    if not isinstance(body, dict):
        return jsonify(ok=False, error="格式不对"), 400
    # 蜜罐字段：真人看不到，机器人常会填
    if str(body.get("website") or "").strip():
        return jsonify(ok=False, error="提交失败，请刷新重试"), 400

    ip = client_ip()
    if not comment_rate_ok(ip):
        return jsonify(ok=False, error="留言太频繁了，请 10 分钟后再试"), 429

    project_id = str(body.get("project") or "").strip()
    version = str(body.get("v") or "").strip()
    if not project_id or not version or len(project_id) > 80 or len(version) > 40:
        return jsonify(ok=False, error="缺少项目或版本参数"), 400
    if not find_version(project_id, version):
        return jsonify(ok=False, error="版本不存在"), 404

    text = normalize_text(body.get("text"), keep_newlines=True)
    if not text:
        return jsonify(ok=False, error="写点什么再发布"), 400
    if len(text) > COMMENT_TEXT_MAX:
        return jsonify(ok=False, error=f"留言最多 {COMMENT_TEXT_MAX} 字"), 400

    comment = {
        "id": f"c{int(time.time())}{secrets.token_hex(4)}",
        "name": clean_name(body.get("name")),
        "text": text,
        "ts": int(time.time()),
        "ip_hash": ip_hash(ip),
    }
    with COMMENTS_LOCK:
        data = load_comments()
        bucket = data.setdefault(project_id, {})
        if not isinstance(bucket, dict):
            bucket = {}
            data[project_id] = bucket
        items = bucket.setdefault(version, [])
        if not isinstance(items, list):
            items = []
            bucket[version] = items
        items.append(comment)
        save_comments(data)

    resp = jsonify(ok=True, comment=public_comment(comment))
    return no_store(resp)


@app.delete("/api/comments/<cid>")
def delete_comment(cid: str):
    require_login()
    if not csrf_ok():
        abort(403)
    found = False
    with COMMENTS_LOCK:
        data = load_comments()
        for project_id, versions in list(data.items()):
            if not isinstance(versions, dict):
                continue
            for version, items in list(versions.items()):
                if not isinstance(items, list):
                    continue
                for i, c in enumerate(items):
                    if isinstance(c, dict) and c.get("id") == cid:
                        items.pop(i)
                        found = True
                        break
                if found:
                    if not items:
                        versions.pop(version, None)
                    break
            if found:
                if not versions:
                    data.pop(project_id, None)
                break
        if found:
            save_comments(data)
    if not found:
        return jsonify(ok=False, error="留言不存在"), 404
    return no_store(jsonify(ok=True))


@app.get("/api/admin/comments")
def admin_list_comments():
    require_login()
    with COMMENTS_LOCK:
        data = load_comments()
    journal = read_json(DATA_DIR / "journal.json") or {}
    names = {p.get("id"): p.get("name") for p in journal.get("projects") or []}
    items = []
    for project_id, versions in data.items():
        if not isinstance(versions, dict):
            continue
        for version, comments in versions.items():
            for c in comments if isinstance(comments, list) else []:
                if not isinstance(c, dict):
                    continue
                items.append({
                    **public_comment(c),
                    "project": project_id,
                    "projectName": names.get(project_id, project_id),
                    "version": version,
                })
    items.reverse()
    items.sort(key=comment_ts, reverse=True)
    return no_store(jsonify(ok=True, comments=items, count=len(items)))


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=int(os.environ.get("PORT", "8787")), threaded=True)
