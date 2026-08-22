"""
Verify what SMTP environment vars the Flask server actually sees at runtime.
"""
import sys, json, urllib.request

BASE = "http://localhost:5000/api/v1"

req = urllib.request.Request(f"{BASE}/email/test-smtp")
try:
    with urllib.request.urlopen(req, timeout=10) as resp:
        data = json.loads(resp.read())
        print("SMTP TEST:", data.get("message", data))
except urllib.error.HTTPError as e:
    data = json.loads(e.read())
    print("SMTP FAILED:", data.get("message", data))
except Exception as ex:
    print("ERROR:", ex)
