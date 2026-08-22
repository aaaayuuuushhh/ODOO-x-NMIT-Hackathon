"""
Dayflow HRMS - E2E Live Database API Verification
Tests all major endpoints against the running Flask server.
"""
import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')
import urllib.request
import urllib.error
import json

BASE = "http://127.0.0.1:5000/api/v1"
PASS = "[PASS]"
FAIL = "[FAIL]"

results = []

def post(path, body, token=None):
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(
        f"{BASE}{path}",
        data=json.dumps(body).encode(),
        headers=headers,
        method="POST"
    )
    with urllib.request.urlopen(req, timeout=10) as resp:
        return resp.status, json.loads(resp.read().decode())

def get(path, token=None):
    headers = {}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(f"{BASE}{path}", headers=headers, method="GET")
    with urllib.request.urlopen(req, timeout=10) as resp:
        return resp.status, json.loads(resp.read().decode())

def test(label, fn, expect_status=200):
    try:
        status, data = fn()
        ok = status == expect_status and data.get("success", False)
        icon = PASS if ok else FAIL
        print(f"  {icon}  {label} — HTTP {status}")
        results.append((label, ok, status, None))
        return status, data
    except urllib.error.HTTPError as e:
        body = json.loads(e.read().decode()) if e.fp else {}
        print(f"  {FAIL}  {label} — HTTP {e.code}: {body.get('message', e.reason)}")
        results.append((label, False, e.code, str(e)))
        return e.code, {}
    except Exception as e:
        print(f"  {FAIL}  {label} — ERROR: {e}")
        results.append((label, False, 0, str(e)))
        return 0, {}


print("\n" + "="*55)
print("  DAYFLOW HRMS — E2E LIVE DATABASE VERIFICATION")
print("="*55)

# ── HEALTH ───────────────────────────────────────────────
print("\n[Health]")
_, health_data = test("Health check", lambda: get("/health"))

# ── ADMIN LOGIN ──────────────────────────────────────────
print("\n[Auth — Admin]")
admin_token = None
try:
    status, data = post("/auth/login", {"identifier": "admin@dayflow.internal", "password": "Password123!"})
    ok = status == 200 and data.get("success")
    admin_token = data.get("data", {}).get("access_token")
    role = data.get("data", {}).get("user", {}).get("role", "?")
    print(f"  {PASS if ok else FAIL}  Admin login — HTTP {status} | Role: {role}")
    results.append(("Admin login", ok, status, None))
except Exception as e:
    print(f"  {FAIL}  Admin login — {e}")
    results.append(("Admin login", False, 0, str(e)))

# ── HR LOGIN ─────────────────────────────────────────────
print("\n[Auth — HR]")
hr_token = None
try:
    status, data = post("/auth/login", {"identifier": "hr@dayflow.internal", "password": "Password123!"})
    ok = status == 200 and data.get("success")
    hr_token = data.get("data", {}).get("access_token")
    role = data.get("data", {}).get("user", {}).get("role", "?")
    print(f"  {PASS if ok else FAIL}  HR login — HTTP {status} | Role: {role}")
    results.append(("HR login", ok, status, None))
except Exception as e:
    print(f"  {FAIL}  HR login — {e}")
    results.append(("HR login", False, 0, str(e)))

# ── AUTH ME ──────────────────────────────────────────────
print("\n[Auth — /me]")
test("GET /auth/me (Admin)", lambda: get("/auth/me", admin_token))

# ── EMPLOYEES ────────────────────────────────────────────
print("\n[Employees]")
_, emp_data = test("GET /employees (all)", lambda: get("/employees", admin_token))
count = len(emp_data.get("data", {}).get("employees", []))
print(f"       → {count} employees in database")

# ── ATTENDANCE ───────────────────────────────────────────
print("\n[Attendance]")
_, att_data = test("GET /attendance/all (company-wide)", lambda: get("/attendance/all", admin_token))
att_count = len(att_data.get("data", {}).get("records", []))
print(f"       → {att_count} attendance records")

_, my_att = test("GET /attendance/my-records (self)", lambda: get("/attendance/my-records", hr_token))

# ── LEAVE ────────────────────────────────────────────────
print("\n[Leave]")
_, leave_data = test("GET /leave/requests (company-wide)", lambda: get("/leave/requests", admin_token))
leave_count = len(leave_data.get("data", {}).get("requests", []))
print(f"       → {leave_count} leave requests")

_, my_leave = test("GET /leave/my-requests (self)", lambda: get("/leave/my-requests", hr_token))

# ── PAYROLL ──────────────────────────────────────────────
print("\n[Payroll]")
_, payroll_data = test("GET /payroll/records (company-wide)", lambda: get("/payroll/records", admin_token))
payroll_count = len(payroll_data.get("data", {}).get("records", []))
print(f"       → {payroll_count} payroll records")

_, my_slips = test("GET /payroll/my-slips (self)", lambda: get("/payroll/my-slips", hr_token))

# ── NOTIFICATIONS ─────────────────────────────────────────
print("\n[Notifications]")
_, notif_data = test("GET /notifications (self)", lambda: get("/notifications", admin_token))
notif_count = len(notif_data.get("data", {}).get("notifications", []))
print(f"       → {notif_count} notifications")

# ── DOCUMENTS ────────────────────────────────────────────
print("\n[Documents]")
test("GET /documents/my-documents (self)", lambda: get("/documents/my-documents", admin_token))

# ── SALARY STRUCTURE ─────────────────────────────────────
print("\n[Salary Structure]")
test("GET /payroll/salary-structure/me (self)", lambda: get("/payroll/salary-structure/me", hr_token))

# ── SUMMARY ──────────────────────────────────────────────
total = len(results)
passed = sum(1 for _, ok, _, _ in results if ok)
failed = total - passed

print("\n" + "="*55)
print(f"  RESULTS: {passed}/{total} tests passed | {failed} failed")
print("="*55)

for label, ok, code, err in results:
    icon = PASS if ok else FAIL
    suffix = f"  (HTTP {code})" if code else ""
    print(f"  {icon}  {label}{suffix}")

print()
if failed > 0:
    print("WARNING: Some endpoints failed - check output above for details.")
    sys.exit(1)
else:
    print("SUCCESS: All endpoints verified against the live database!")
    sys.exit(0)
