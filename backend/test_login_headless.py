import urllib.request
import json

url = "http://127.0.0.1:8000/api/login/"
data = {
    "email": "admin123@gmail.com",
    "password": "ADMIN@ERP"
}
jsondata = json.dumps(data).encode('utf-8')

req = urllib.request.Request(url, data=jsondata, headers={'Content-Type': 'application/json'})

print(f"Testing Login to {url}")
print(f"Payload: {data}")

try:
    with urllib.request.urlopen(req) as response:
        print(f"Status Code: {response.getcode()}")
        print(f"Response Body: {response.read().decode('utf-8')}")
except urllib.error.HTTPError as e:
    print(f"HTTP Error: {e.code}")
    print(f"Error Body: {e.read().decode('utf-8')}")
except Exception as e:
    print(f"Error: {e}")
