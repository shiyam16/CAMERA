import mysql.connector
from mysql.connector import Error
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

def init_db():
    try:
        print("Connecting to MySQL on port 3307...")
        connection = mysql.connector.connect(
            host=DB_CONFIG['host'],
            user=DB_CONFIG['user'],
            password=DB_CONFIG['password'],
            port=DB_CONFIG['port']
        )
        
        if connection.is_connected():
            print("Connected successfully.")
            cursor = connection.cursor()
            
            # --- SCHEMA SETUP ---
            print("Executing schema...")
            with open('backend/schema.sql', 'r') as f:
                schema = f.read()
            
            for command in schema.split(';'):
                if command.strip():
                    try:
                        cursor.execute(command)
                    except Error as e:
                        print(f"Schema Error: {e}")
            
            # --- CLEAR DATA ---
            print("Cleaning tables...")
            cursor.execute("SET FOREIGN_KEY_CHECKS = 0")
            cursor.execute("TRUNCATE TABLE equipment_specs")
            cursor.execute("TRUNCATE TABLE equipment")
            cursor.execute("TRUNCATE TABLE users")
            cursor.execute("SET FOREIGN_KEY_CHECKS = 1")
            
            # --- SEED EQUIPMENT ---
            print("Seeding equipment...")
            with open('backend/seed_data.sql', 'r') as f:
                seed_data = f.read()
            
            for command in seed_data.split(';'):
                cmd = command.strip()
                if cmd and "INSERT INTO users" not in cmd and "USE " not in cmd:
                    try:
                        cursor.execute(cmd)
                    except Error as e:
                        print(f"Seed Error: {e}")
            
            # --- SEED USERS (HASHED) ---
            print("Seeding users with hashes...")
            users = [
                ('Administrator', 'admin@gmail.com', 'admin123', 'admin'),
                ('Test User', 'user@example.com', 'user123', 'user')
            ]
            
            for name, email, password, role in users:
                hashed_pw = bcrypt.generate_password_hash(password).decode('utf-8')
                cursor.execute("INSERT INTO users (name, email, password, role) VALUES (%s, %s, %s, %s)",
                               (name, email, hashed_pw, role))

            connection.commit()
            print("Database initialized and seeded successfully!")
            
    except Error as e:
        print(f"Fatal Error: {e}")
    finally:
        if 'connection' in locals() and connection.is_connected():
            cursor.close()
            connection.close()

if __name__ == "__main__":
    init_db()
