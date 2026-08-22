import pytest
from flask_jwt_extended import create_access_token
from backend.app.models import User, Employee, UserRole, SalaryStructure
from backend.app.extensions import db

def test_user_registration(client):
    payload = {
        "employee_id": "EMP-999",
        "email": "new.user@dayflow.internal",
        "password": "SecurePassword123!",
        "first_name": "Alice",
        "last_name": "Smith",
        "department": "Engineering",
        "designation": "Software Developer"
    }

    res = client.post('/api/v1/auth/register', json=payload)
    assert res.status_code == 201
    json_data = res.get_json()
    assert json_data['success'] is True
    assert 'access_token' in json_data['data']
    assert json_data['data']['user']['email'] == "new.user@dayflow.internal"
    assert json_data['data']['user']['employee']['full_name'] == "Alice Smith"

def test_register_duplicate_email(client):
    payload = {
        "employee_id": "EMP-998",
        "email": "admin@dayflow.internal", # Already seeded in DB
        "password": "Password123!",
        "first_name": "Duplicate",
        "last_name": "User"
    }

    res = client.post('/api/v1/auth/register', json=payload)
    assert res.status_code == 409
    json_data = res.get_json()
    assert json_data['success'] is False
    assert "already exists" in json_data['message']

def test_register_duplicate_employee_id(client):
    payload = {
        "employee_id": "EMP-001", # Already seeded
        "email": "unique.email@dayflow.internal",
        "password": "Password123!",
        "first_name": "Duplicate",
        "last_name": "User"
    }

    res = client.post('/api/v1/auth/register', json=payload)
    assert res.status_code == 409

def test_user_login_with_email(client):
    payload = {
        "identifier": "admin@dayflow.internal",
        "password": "Password123!"
    }

    res = client.post('/api/v1/auth/login', json=payload)
    assert res.status_code == 200
    json_data = res.get_json()
    assert json_data['success'] is True
    assert 'access_token' in json_data['data']
    assert json_data['data']['user']['role'] == "ADMIN"

def test_user_login_with_employee_id(client):
    payload = {
        "identifier": "EMP-011",
        "password": "Password123!"
    }

    res = client.post('/api/v1/auth/login', json=payload)
    assert res.status_code == 200
    json_data = res.get_json()
    assert json_data['data']['user']['email'] == "hr@dayflow.internal"

def test_user_login_invalid_password(client):
    payload = {
        "identifier": "admin@dayflow.internal",
        "password": "WrongPassword123!"
    }

    res = client.post('/api/v1/auth/login', json=payload)
    assert res.status_code == 401
    json_data = res.get_json()
    assert json_data['success'] is False

def test_get_me_unauthorized(client):
    res = client.get('/api/v1/auth/me')
    assert res.status_code == 401

def test_get_me_authorized(client, app):
    with app.app_context():
        user = User.query.filter_by(email="admin@dayflow.internal").first()
        token = create_access_token(identity=user.id)

    headers = {"Authorization": f"Bearer {token}"}
    res = client.get('/api/v1/auth/me', headers=headers)
    assert res.status_code == 200
    json_data = res.get_json()
    assert json_data['data']['email'] == "admin@dayflow.internal"

def test_change_password(client, app):
    with app.app_context():
        user = User(
            employee_id="EMP-PASS-1",
            email="pass.user@dayflow.internal",
            role=UserRole.EMPLOYEE
        )
        user.set_password("OldPass123!")
        db.session.add(user)
        db.session.commit()

        token = create_access_token(identity=user.id)

    headers = {"Authorization": f"Bearer {token}"}
    change_payload = {
        "old_password": "OldPass123!",
        "new_password": "NewSecretPass456!"
    }

    res = client.post('/api/v1/auth/change-password', json=change_payload, headers=headers)
    assert res.status_code == 200

    # Test login with new password
    login_res = client.post('/api/v1/auth/login', json={"identifier": "pass.user@dayflow.internal", "password": "NewSecretPass456!"})
    assert login_res.status_code == 200


def test_email_verification_flow(client):
    # 1. Request verification OTP
    res = client.post('/api/v1/auth/send-verification', json={"email": "aayush.sharma@dayflow.demo"})
    assert res.status_code == 200
    json_data = res.get_json()
    assert json_data['success'] is True
    otp_code = json_data['data']['verification_code']

    # 2. Verify OTP
    verify_res = client.post('/api/v1/auth/verify-email', json={"email": "aayush.sharma@dayflow.demo", "code": otp_code})
    assert verify_res.status_code == 200
    assert verify_res.get_json()['success'] is True
