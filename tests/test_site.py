"""Run with: python -m unittest discover tests"""

import json
import os
import re
import sys
import unittest
import urllib.error
from pathlib import Path
from unittest.mock import patch

ROOT = Path(__file__).parent.parent
sys.path.insert(0, str(ROOT))
import app as site  # noqa: E402
import content  # noqa: E402

JSON = {"accept": "application/json"}


class SiteTest(unittest.TestCase):
    def setUp(self):
        self.web = site.app.test_client()

    def join(self, **form):
        with patch.object(site, "supabase") as call:
            return self.web.post("/waitlist", data=form, headers=JSON), call

    def test_pages_and_every_local_file_they_use(self):
        for path in ["/", "/auth/confirmed", "/auth/reset-password", "/theme.css"]:
            page = self.web.get(path)
            self.assertEqual(page.status_code, 200, path)
            self.assertIn("frame-ancestors 'none'", page.headers["Content-Security-Policy"])
            for file in re.findall(r'(?:src|href)="(/[\w./-]+\.\w+)"', page.text):
                with self.web.get(file) as found:
                    self.assertEqual(found.status_code, 200, file)
            self.assertNotRegex(page.text, r"<script>|\sstyle=|\son\w+=")  # the security policy blocks these
        self.assertEqual(self.web.get("/nope").status_code, 404)

    def test_old_sign_in_links_go_home(self):
        for path in ["/dashboard", "/dashboard/x", "/auth/login", "/auth/sign-up", "/auth/callback"]:
            self.assertEqual(self.web.get(path).headers["Location"], "/", path)

    def test_waitlist_saves_a_clean_email(self):
        reply, call = self.join(email="  Someone@Example.TEST ", platform="both")
        self.assertEqual(reply.status_code, 200)
        self.assertEqual(call.call_args.args[1], {"email": "someone@example.test", "platform": "both"})

    def test_waitlist_refuses_bad_input_and_bots(self):
        for form in [{}, {"email": "nope", "platform": "ios"}, {"email": "a@b.co", "platform": "x"}, {"email": "a" * 250 + "@b.co", "platform": "ios"}, {"email": "a@b.co\nc@d.co", "platform": "ios"}]:
            reply, call = self.join(**form)
            self.assertEqual(reply.status_code, 400, form)
            call.assert_not_called()
        reply, call = self.join(email="a@b.co", platform="ios", website="spam")
        self.assertEqual(reply.status_code, 200)
        call.assert_not_called()

    def test_waitlist_failure_is_reported(self):
        with patch.object(site, "supabase", side_effect=urllib.error.URLError("down")):
            reply = self.web.post("/waitlist", data={"email": "<b>@b.co", "platform": "ios"})
        self.assertEqual(reply.status_code, 502)
        self.assertIn("could not add you", reply.text)
        self.assertNotIn("<b>@b.co", reply.text)

    def test_archive_needs_its_secret(self):
        with patch.dict(os.environ, {"CRON_SECRET": "s"}), patch.object(site, "supabase", return_value=3):
            self.assertEqual(self.web.get("/api/cron/monthly-archive").status_code, 401)
            self.assertEqual(self.web.get("/api/cron/monthly-archive", headers={"Authorization": "Bearer s"}).json["users"], 3)
        with patch.dict(os.environ):
            os.environ.pop("CRON_SECRET", None)
            self.assertEqual(self.web.get("/api/cron/monthly-archive", headers={"Authorization": "Bearer None"}).status_code, 401)

    def test_words_match_the_app(self):
        code = (ROOT / "mobile/lib/salah.ts").read_text("utf-8")
        for name, _, _, text in content.DAY:
            self.assertIn(f"name: '{name}'", code)
            self.assertIn(text, code)
        methods = re.search(r"METHODS = \{(.*?)\}", code, re.S)[1]
        self.assertEqual(re.findall(r": '(.+?)'", methods), content.METHODS)

    def test_colours_are_readable_and_match_the_app(self):
        def light(colour):
            parts = [int(colour[i:i + 2], 16) / 255 for i in (1, 3, 5)]
            return sum(w * (p / 12.92 if p <= 0.04045 else ((p + 0.055) / 1.055) ** 2.4) for w, p in zip((0.2126, 0.7152, 0.0722), parts))

        def contrast(a, b):
            a, b = sorted((light(site.THEME[a]), light(site.THEME[b])))
            return (b + 0.05) / (a + 0.05)

        for text in ["text", "muted", "mint", "red"]:
            for back in ["background", "card", "deep"]:
                self.assertGreaterEqual(contrast(text, back), 4.5, (text, back))
        self.assertGreaterEqual(contrast("onMint", "mint"), 4.5)
        self.assertGreaterEqual(contrast("outline", "background"), 3)
        settings = (ROOT / "mobile/app.json").read_text("utf-8")
        self.assertTrue(set(re.findall(r"#[0-9a-fA-F]{6}\b", settings)) <= set(site.THEME.values()), settings)
        json.loads(settings)


if __name__ == "__main__":
    unittest.main()
