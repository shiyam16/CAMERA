import requests
import time

BASE_URL = "http://localhost:5000/api"

def test_api():
    print("Starting API Verification...")
    
    # 1. Register a user
    user_data = {
        "name": "Test User",
        "email": f"test_{int(time.time())}@example.com",
        "password": "password123",
        "phone": "1234567890"
    }
    
    response = requests.post(f"{BASE_URL}/register", json=user_data)
    print(f"Registration: {response.status_code}, {response.json()}")
    assert response.status_code == 201
    
    # 2. Login
    login_data = {
        "email": user_data["email"],
        "password": "password123"
    }
    response = requests.post(f"{BASE_URL}/login", json=login_data)
    print(f"Login: {response.status_code}, {response.json()}")
    assert response.status_code == 200
    token = response.json()["token"]
    user_id = response.json()["user"]["id"]
    headers = {"Authorization": f"Bearer {token}"}
    
    # 3. Get Equipment
    response = requests.get(f"{BASE_URL}/equipment")
    print(f"Get Equipment: {response.status_code}, Count: {len(response.json())}")
    assert response.status_code == 200
    equipment = response.json()
    eq_id = equipment[0]["id"]
    
    # 4. Add to Wishlist
    response = requests.post(f"{BASE_URL}/wishlist", json={"equipmentId": eq_id}, headers=headers)
    print(f"Add to Wishlist: {response.status_code}, {response.json()}")
    assert response.status_code in [200, 201]
    
    # 5. Get Wishlist
    response = requests.get(f"{BASE_URL}/wishlist", headers=headers)
    print(f"Get Wishlist: {response.status_code}, Count: {len(response.json())}")
    assert response.status_code == 200
    
    # 6. Place Order
    order_data = {
        "equipmentId": eq_id,
        "startDate": "2026-03-01",
        "endDate": "2026-03-05",
        "totalPrice": 5000,
        "paymentMethod": "COD"
    }
    response = requests.post(f"{BASE_URL}/orders", json=order_data, headers=headers)
    print(f"Place Order: {response.status_code}, {response.json()}")
    assert response.status_code == 201
    order_id = response.json()["id"]
    
    # 7. Get User Orders
    response = requests.get(f"{BASE_URL}/orders", headers=headers)
    print(f"Get Orders: {response.status_code}, Count: {len(response.json())}")
    assert response.status_code == 200
    
    # 8. Admin Login
    admin_login = {
        "email": "admin@example.com",
        "password": "admin123"
    }
    response = requests.post(f"{BASE_URL}/login", json=admin_login)
    print(f"Admin Login: {response.status_code}")
    assert response.status_code == 200
    admin_token = response.json()["token"]
    admin_headers = {"Authorization": f"Bearer {admin_token}"}
    
    # 9. Admin: Get All Orders
    response = requests.get(f"{BASE_URL}/orders", headers=admin_headers)
    print(f"Admin Get Orders: {response.status_code}, Count: {len(response.json())}")
    assert response.status_code == 200
    
    # 10. Admin: Update Order Status
    response = requests.patch(f"{BASE_URL}/orders/{order_id}", json={"status": "confirmed"}, headers=admin_headers)
    print(f"Admin Update Order Status: {response.status_code}, {response.json()}")
    assert response.status_code == 200
    
    # 11. Admin: Get Users
    response = requests.get(f"{BASE_URL}/admin/users", headers=admin_headers)
    print(f"Admin Get Users: {response.status_code}, Count: {len(response.json())}")
    assert response.status_code == 200

    print("\nAll API Tests Passed!")

if __name__ == "__main__":
    test_api()
