import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from django.test import Client

print("Starting tests...")
c = Client(SERVER_NAME='localhost')

print("--- Testing Registration ---")
res_reg = c.post('/api/auth/register/', {
    'email': 'newuser456@example.com',
    'password': 'securepassword1',
    'password_confirm': 'securepassword1',
    'full_name': 'New User'
})
print("Status:", res_reg.status_code)
try:
    print("Response json:", res_reg.json())
except:
    print("Response content:", res_reg.content)

print("\n--- Testing Login ---")
res_login = c.post('/api/auth/login/', {
    'email': 'newuser456@example.com',
    'password': 'securepassword1'
})
print("Status:", res_login.status_code)
try:
    print("Response json:", res_login.json())
except:
    print("Response content:", res_login.content)

print("\n--- Testing Refresh ---")
if res_login.status_code == 200:
    data = res_login.json()
    refresh_token = data.get('refresh')
    res_refresh = c.post('/api/auth/token/refresh/', {
        'refresh': refresh_token
    })
    print("Status:", res_refresh.status_code)
    try:
        print("Response json:", res_refresh.json())
    except:
        print("Response content:", res_refresh.content)
