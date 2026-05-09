from app import app

with app.test_client() as client:
    print("Testing /disease-alert with New Delhi coordinates (Monsoon test potential)..")
    resp = client.get('/disease-alert?lat=28.6139&lon=77.2090')
    print("Status Code:", resp.status_code)
    try:
        print("Response JSON:", resp.json)
    except Exception as e:
        print("Error parsing JSON:", e)
        print("Raw Data:", resp.data)
