import mysql.connector
from flask_bcrypt import Bcrypt
from flask import Flask

app = Flask(__name__)
bcrypt = Bcrypt(app)

DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': '',
    'database': 'Camera_rental',
    'port': 3307
}

def inspect_db():
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor(dictionary=True)
        
        print("--- USERS ---")
        cursor.execute("SELECT id, name, email, role, password FROM users")
        for user in cursor.fetchall():
            is_valid = False
            # Check if admin123 works for this user (if it's an admin)
            if 'admin123' in user['password'] or 'user123' in user['password']:
                 print(f"Warning: User {user['email']} has potentially plain-text password")
            
            try:
                if bcrypt.check_password_hash(user['password'], 'admin123'):
                    pwd_check = "admin123 matches"
                elif bcrypt.check_password_hash(user['password'], 'user123'):
                    pwd_check = "user123 matches"
                else:
                    pwd_check = "password check failed"
            except:
                pwd_check = "error checking password (possibly plain text)"
                
            print(f"ID: {user['id']}, Email: {user['email']}, Role: {user['role']}, PWD Status: {pwd_check}")
            
        print("\n--- EQUIPMENT ---")
        cursor.execute("SELECT id, name, category, price FROM equipment")
        equipment = cursor.fetchall()
        print(f"Count: {len(equipment)}")
        for eq in equipment[:5]:
            print(eq)
            
        cursor.close()
        conn.close()
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    inspect_db()
