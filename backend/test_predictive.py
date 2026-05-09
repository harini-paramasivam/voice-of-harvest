import unittest
import json
from app import app

class TestPredictiveEndpoint(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()
        self.client.testing = True

    def test_predict_disease_risk(self):
        payload = {
            "crop": "Tomato",
            "temperature": 24.5,
            "humidity": 88.0,
            "rainfall": 150.0,
            "N": 50,
            "P": 50,
            "K": 50,
            "ph": 6.5
        }
        print("\nSending Payload:", payload)
        response = self.client.post('/predict-disease-risk', json=payload)
        
        # Test success
        self.assertEqual(response.status_code, 200)
        data = response.get_json()
        print("\nRisk Prediction Result:", data)
        self.assertIn("predicted_disease", data)
        
    def test_missing_crop(self):
        payload = {
            "temperature": 34.0,
            "humidity": 75.0,
        }
        response = self.client.post('/predict-disease-risk', json=payload)
        self.assertEqual(response.status_code, 200)
        print("\nNo crop Result:", response.get_json())
        self.assertIn("predicted_disease", response.get_json())

if __name__ == '__main__':
    unittest.main()
