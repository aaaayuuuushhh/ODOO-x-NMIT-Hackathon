import pytest
from backend.app.services.db_sync import sync_database, seed_database, get_database_sync_summary
from backend.app.models import User, Employee

def test_sync_and_seed_database(app):
    with app.app_context():
        sync_ok, sync_msg = sync_database()
        assert sync_ok is True
        assert "synchronized" in sync_msg.lower()

        seed_ok, seed_msg = seed_database(force=True)
        assert seed_ok is True

        summary_ok, summary = get_database_sync_summary()
        assert summary_ok is True
        assert summary['users_count'] >= 4
        assert summary['employees_count'] >= 4
        assert summary['attendance_records_count'] >= 4
        assert summary['leave_requests_count'] >= 2
        assert summary['salary_structures_count'] >= 4
        assert summary['payroll_records_count'] >= 2

def test_db_sync_endpoints(client):
    res_status = client.get('/api/v1/db/sync-status')
    assert res_status.status_code == 200
    json_status = res_status.get_json()
    assert json_status['success'] is True
    assert 'users_count' in json_status['data']

    res_sync = client.post('/api/v1/db/sync', json={'seed': True, 'force': True})
    assert res_sync.status_code == 200
    json_sync = res_sync.get_json()
    assert json_sync['success'] is True
    assert json_sync['data']['users_count'] >= 4
