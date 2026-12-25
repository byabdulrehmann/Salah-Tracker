"""The Siraj website: a features page, the waiting list, two pages opened from the app's emails, and a monthly job."""

import hmac
import json
import os
import re
import urllib.error
import urllib.request
from datetime import date, timedelta
from pathlib import Path

from flask import Flask, Response, jsonify, redirect, render_template, request

import content

app = Flask(__name__, static_folder="public", static_url_path="")
app.config["MAX_CONTENT_LENGTH"] = 16 * 1024
app.jinja_env.trim_blocks = app.jinja_env.lstrip_blocks = True

SITE = "https://siraj-salah.vercel.app"
THEME = json.loads((Path(__file__).parent / "mobile" / "theme.json").read_text("utf-8"))  # the app's own colours
EMAIL = re.compile(r"[^\s@]+@[^\s@]+\.[^\s@]+")
PLATFORMS = {"ios": "iPhone", "android": "Android", "both": "Both"}
OLD_PAGES = ["login", "sign-up", "sign-up-success", "signed-out", "forgot-password", "update-password", "callback"]


def supabase(path, body, prefer="return=minimal"):
    """Call the Supabase REST API as the server. Raises OSError if it fails."""
    key = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
    call = urllib.request.Request(
        f"{os.environ['SUPABASE_URL']}/rest/v1/{path}",
        data=json.dumps(body).encode(),
        headers={"apikey": key, "Authorization": f"Bearer {key}", "Content-Type": "application/json", "Prefer": prefer},
        method="POST",
    )
    with urllib.request.urlopen(call, timeout=8) as reply:
        return json.loads(reply.read() or "null")


def home_page(status=200, **form):
    page = render_template(
        "home.html", site=SITE, c=content, platforms=PLATFORMS, form=form, analytics=bool(os.environ.get("VERCEL")),
    )
    return page, status


@app.get("/")
def home():
    return home_page(joined="joined" in request.args)


# shortcut: no rate limit beyond the hidden field, turn on Vercel's firewall rate limit for /waitlist if bots find it
@app.post("/waitlist")
def join_waitlist():
    email = request.form.get("email", "").strip().lower()
    platform = request.form.get("platform", "")
    wants_json = request.accept_mimetypes.best == "application/json"

    def fail(message, status):
        return (jsonify(error=message), status) if wants_json else home_page(status, error=message, email=email, platform=platform)

    if len(email) > 254 or not EMAIL.fullmatch(email):
        return fail("Enter your email address.", 400)
    if platform not in PLATFORMS:
        return fail("Choose iPhone, Android or both.", 400)
    if not request.form.get("website"):  # people never see this field, bots fill it in
        try:
            # Someone already on the list gets the same answer, so the form cannot reveal who has joined.
            supabase("waitlist?on_conflict=email", {"email": email, "platform": platform}, "return=minimal,resolution=ignore-duplicates")
        except (OSError, KeyError) as error:
            app.logger.error("Waiting list failed: %s", error)
            return fail("We could not add you just now. Please try again in a little while.", 502)
    return jsonify(ok=True) if wants_json else redirect("/?joined=1#waitlist", 303)


@app.get("/auth/confirmed")
def confirmed():
    return render_template("confirmed.html")


@app.get("/auth/reset-password")
def reset_password():
    return render_template("reset.html", supabase_url=os.environ.get("SUPABASE_URL", ""), supabase_key=os.environ.get("SUPABASE_PUBLISHABLE_KEY", ""))


@app.get("/api/cron/monthly-archive")
def monthly_archive():
    secret = os.environ.get("CRON_SECRET")
    if not secret or not hmac.compare_digest(request.headers.get("Authorization", "").encode(), f"Bearer {secret}".encode()):
        return jsonify(error="Unauthorized"), 401
    month = (date.today().replace(day=1) - timedelta(days=1)).replace(day=1).isoformat()
    try:
        users = supabase("rpc/archive_month", {"target": month}, "return=representation")
    except (OSError, KeyError) as error:
        app.logger.error("Monthly archive failed: %s", error)
        return jsonify(error="Archive failed"), 500
    return jsonify(ok=True, month=month, users=users)


@app.get("/theme.css")
def theme():
    return Response(":root{" + "".join(f"--{name}:{value};" for name, value in THEME.items()) + "}", mimetype="text/css")


# The website used to have sign in and a dashboard. Those now live only in the app.
@app.get("/dashboard")
@app.get("/dashboard/<path:_>")
@app.get(f"/auth/<any({','.join(repr(page) for page in OLD_PAGES)}):_>")
def moved(_=None):
    return redirect("/", 307)


@app.errorhandler(404)
def not_found(_):
    return render_template("message.html", title="This page does not exist", text="The link may be old or mistyped."), 404


@app.after_request
def headers(response):
    supabase_url = os.environ.get("SUPABASE_URL", "")
    response.headers.update({
        "Content-Security-Policy": f"default-src 'self'; img-src 'self' data:; connect-src 'self' {supabase_url}; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
        "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
        "Referrer-Policy": "strict-origin-when-cross-origin",
        "Strict-Transport-Security": "max-age=63072000; includeSubDomains",
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
    })
    return response
