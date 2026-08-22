def test_health_check(client):
    response = client.get('/api/v1/health')
    assert response.status_code == 200
    json_data = response.get_json()
    assert json_data['success'] is True
    assert json_data['data']['status'] == 'online'
    assert json_data['data']['database'] == 'healthy'
    assert json_data['data']['api_version'] == 'v1'
