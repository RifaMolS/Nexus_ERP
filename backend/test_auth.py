import requests
import json

BASE_URL = "http://127.0.0.1:8000/api"

def test_auth_flow():
    print("1. Attempting Login...")
    # Replace with your actual admin credentials
    username = input("Enter Admin Email: ")
    password = input("Enter Admin Password: ")
    
    login_url = f"{BASE_URL}/login/"
    try:
        response = requests.post(login_url, json={"username": username, "password": password}) # specific to SimpleJWT default
        # Note: SimpleJWT default uses 'username' and 'password' keys even if user model uses email
        
        if response.status_code == 200:
            tokens = response.json()
            access_token = tokens.get('access')
            print(f"✅ Login Successful! Token: {access_token[:10]}...")
            
            print("\n2. Attempting to hit protected endpoint (User List)...")
            headers = {"Authorization": f"Bearer {access_token}"}
            
            # Using AdminUserListView as test endpoint
            list_url = f"{BASE_URL}/accounts/users/admin/" 
            list_response = requests.get(list_url, headers=headers)
            
            if list_response.status_code == 200:
                print("✅ Protected Endpoint Accessible!")
                print(f"Data: {list_response.json()}")
            else:
                print(f"❌ Verification Failed. Status: {list_response.status_code}")
                print(f"Response: {list_response.text}")
        else:
            print(f"❌ Login Failed. Status: {response.status_code}")
            print(f"Response: {response.text}")
            
    except Exception as e:
        print(f"❌ Error: {str(e)}")

if __name__ == "__main__":
    test_auth_flow()
