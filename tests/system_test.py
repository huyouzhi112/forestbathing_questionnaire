import requests
import json
import unittest
import os

class TestSystemIntegrity(unittest.TestCase):

    @classmethod
    def setUpClass(cls):
        '''
        Authenticate with system and set up tokens for tests
        '''
        assert cls.username is not None
        assert cls.password is not None

        url = f"{cls.url}/api/system/login"

        payload = json.dumps({
        "username": cls.username,
        "password": cls.password
        })
        headers = {
        'Content-Type': 'application/json'
        }

        response = requests.request("POST", url, headers=headers, data=payload)
        assert response.ok

        token = response.json().get('token') 
        assert token

        # Store access token
        cls.token = f'Bearer {token}'

    def test_redis(self):
        url = f"{self.url}/api/video-streaming/profiles-online"

        payload={}
        headers = {
        'authorization': self.token,
        }

        response = requests.request("GET", url, headers=headers, data=payload)

        # print(response.json())
        assert response.ok

    def test_mysql(self):
        url = f"{self.url}/api/system/get-all-residents"

        payload = {}
        headers = {
        'Authorization': self.token,
        'Content-Type': 'application/json'
        }

        response = requests.request("GET", url, headers=headers, data=payload)

        # print(response.json())
        assert response.ok



if __name__ == '__main__':
    # Set TEST_URL to the desired target (e.g. api.braintagger.com) or it defaults to localhost:8000
    TestSystemIntegrity.url = os.environ.get('TEST_URL', 'http://localhost:8000')
    # Set the following to a system user on the target
    TestSystemIntegrity.username = os.environ.get('TEST_USERNAME') 
    TestSystemIntegrity.password = os.environ.get('TEST_PASSWORD')
    
    unittest.main()
    
