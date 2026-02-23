import os
from flask import Flask, request, jsonify, send_from_directory, Blueprint
from flask_cors import CORS
import mysql.connector
from mysql.connector import Error
from flask_bcrypt import Bcrypt
import jwt
import datetime
from functools import wraps

app = Flask(__name__)
CORS(app)
bcrypt = Bcrypt(app)

app.config['SECRET_KEY'] = 'your_secret_key_here'
DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': '',
    'database': 'Camera_rental',
    'port': 3307
}

api = Blueprint('api', __name__)

def get_db_connection():
    try:
        connection = mysql.connector.connect(**DB_CONFIG)
        return connection
    except Error as e:
        print(f"Error connecting to MySQL: {e}")
        return None

# Auth Decorator
def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({'message': 'Token is missing!'}), 401
        try:
            if token.startswith('Bearer '):
                token = token.split(' ')[1]
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=["HS256"])
            current_user_id = data['user_id']
        except:
            return jsonify({'message': 'Token is invalid!'}), 401
        return f(current_user_id, *args, **kwargs)
    return decorated

# --- Auth Routes ---

@api.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    name = data.get('name')
    email = data.get('email')
    password = data.get('password')
    phone = data.get('phone')

    if not name or not email or not password:
        return jsonify({'message': 'Missing required fields'}), 400

    hashed_password = bcrypt.generate_password_hash(password).decode('utf-8')
    conn = get_db_connection()
    if not conn: return jsonify({'message': 'DB Connection Error'}), 500
    cursor = conn.cursor()
    try:
        cursor.execute("INSERT INTO users (name, email, password, phone) VALUES (%s, %s, %s, %s)", 
                       (name, email, hashed_password, phone))
        conn.commit()
        return jsonify({'message': 'User registered successfully'}), 201
    except Error as e:
        if "Duplicate entry" in str(e):
            return jsonify({'message': 'Email already exists'}), 400
        return jsonify({'message': str(e)}), 500
    finally:
        cursor.close()
        conn.close()

@api.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    if not email or not password:
        return jsonify({'message': 'Missing email or password'}), 400
    conn = get_db_connection()
    if not conn: return jsonify({'message': 'DB Connection Error'}), 500
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT * FROM users WHERE email = %s", (email,))
        user = cursor.fetchone()
        if user and bcrypt.check_password_hash(user['password'], password):
            token = jwt.encode({
                'user_id': user['id'],
                'role': user['role'],
                'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24)
            }, app.config['SECRET_KEY'], algorithm="HS256")
            return jsonify({
                'success': True,
                'token': token,
                'user': {
                    'id': user['id'],
                    'name': user['name'],
                    'email': user['email'],
                    'role': user['role'],
                    'phone': user['phone']
                }
            })
        return jsonify({'success': False, 'message': 'Invalid credentials'}), 401
    finally:
        cursor.close()
        conn.close()

# --- Equipment Routes ---

@api.route('/equipment', methods=['GET'])
def get_all_equipment():
    conn = get_db_connection()
    if not conn: return jsonify({'message': 'DB Connection Error'}), 500
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT * FROM equipment")
        equipment = cursor.fetchall()
        for item in equipment:
            cursor.execute("SELECT spec FROM equipment_specs WHERE equipment_id = %s", (item['id'],))
            item['specs'] = [s['spec'] for s in cursor.fetchall()]
        return jsonify(equipment)
    finally:
        cursor.close()
        conn.close()

@api.route('/equipment', methods=['POST'])
@token_required
def add_equipment(current_user_id):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT role FROM users WHERE id = %s", (current_user_id,))
    user = cursor.fetchone()
    if user['role'] != 'admin':
        return jsonify({'message': 'Unauthorized'}), 403
    data = request.get_json()
    try:
        cursor.execute("INSERT INTO equipment (name, category, description, price, price_unit, image) VALUES (%s, %s, %s, %s, %s, %s)",
                       (data['name'], data['category'], data['description'], data['price'], data['priceUnit'], data['image']))
        eq_id = cursor.lastrowid
        if 'specs' in data:
            for spec in data['specs']:
                cursor.execute("INSERT INTO equipment_specs (equipment_id, spec) VALUES (%s, %s)", (eq_id, spec))
        conn.commit()
        return jsonify({'id': eq_id, 'message': 'Equipment added successfully'}), 201
    except Exception as e:
        return jsonify({'message': str(e)}), 500
    finally:
        cursor.close()
        conn.close()

@api.route('/equipment/<int:eq_id>', methods=['PUT', 'DELETE'])
@token_required
def manage_equipment(current_user_id, eq_id):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT role FROM users WHERE id = %s", (current_user_id,))
    user = cursor.fetchone()
    if user['role'] != 'admin':
        return jsonify({'message': 'Unauthorized'}), 403
    if request.method == 'DELETE':
        cursor.execute("DELETE FROM equipment WHERE id = %s", (eq_id,))
        conn.commit()
        return jsonify({'message': 'Equipment deleted'})
    elif request.method == 'PUT':
        data = request.get_json()
        cursor.execute("UPDATE equipment SET name=%s, category=%s, description=%s, price=%s, price_unit=%s, image=%s, available=%s WHERE id=%s",
                       (data['name'], data['category'], data['description'], data['price'], data['priceUnit'], data['image'], data['available'], eq_id))
        cursor.execute("DELETE FROM equipment_specs WHERE equipment_id = %s", (eq_id,))
        if 'specs' in data:
            for spec in data['specs']:
                cursor.execute("INSERT INTO equipment_specs (equipment_id, spec) VALUES (%s, %s)", (eq_id, spec))
        conn.commit()
        return jsonify({'message': 'Equipment updated'})
    cursor.close()
    conn.close()

# --- Order Routes ---

@api.route('/orders', methods=['POST'])
@token_required
def create_order(current_user_id):
    data = request.get_json()
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("INSERT INTO orders (user_id, equipment_id, start_date, end_date, total_price, payment_method) VALUES (%s, %s, %s, %s, %s, %s)",
                       (current_user_id, data['equipmentId'], data['startDate'], data['endDate'], data['totalPrice'], data['paymentMethod']))
        order_id = cursor.lastrowid
        cursor.execute("INSERT INTO notifications (user_id, type, message, related_id) VALUES (%s, 'success', %s, %s)",
                       (current_user_id, f"Order #{order_id} placed successfully!", str(order_id)))
        conn.commit()
        return jsonify({'id': order_id, 'message': 'Order created successfully'}), 201
    finally:
        cursor.close()
        conn.close()

@api.route('/orders', methods=['GET'])
@token_required
def get_orders(current_user_id):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT role FROM users WHERE id = %s", (current_user_id,))
    user = cursor.fetchone()
    if user['role'] == 'admin':
        cursor.execute("""
            SELECT o.id, o.user_id, o.equipment_id, 
                   o.start_date as startDate, o.end_date as endDate, 
                   o.total_price as totalPrice, o.payment_method as paymentMethod, 
                   o.status, o.created_at as createdAt,
                   u.name as userName, u.email as userEmail, e.name as equipmentName 
            FROM orders o 
            JOIN users u ON o.user_id = u.id 
            JOIN equipment e ON o.equipment_id = e.id
            ORDER BY o.created_at DESC
        """)
    else:
        cursor.execute("""
            SELECT o.id, o.user_id, o.equipment_id, 
                   o.start_date as startDate, o.end_date as endDate, 
                   o.total_price as totalPrice, o.payment_method as paymentMethod, 
                   o.status, o.created_at as createdAt,
                   e.name as equipmentName 
            FROM orders o 
            JOIN equipment e ON o.equipment_id = e.id 
            WHERE o.user_id = %s
            ORDER BY o.created_at DESC
        """, (current_user_id,))
    orders = cursor.fetchall()
    return jsonify(orders)

@api.route('/orders/<int:order_id>', methods=['PATCH', 'PUT'])
@token_required
def update_order_status(current_user_id, order_id):
    data = request.get_json()
    status = data.get('status')
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT role FROM users WHERE id = %s", (current_user_id,))
    user = cursor.fetchone()
    if user['role'] != 'admin':
        return jsonify({'message': 'Unauthorized'}), 403
    cursor.execute("SELECT * FROM orders WHERE id = %s", (order_id,))
    order = cursor.fetchone()
    if not order: return jsonify({'message': 'Order not found'}), 404
    cursor.execute("UPDATE orders SET status = %s WHERE id = %s", (status, order_id))
    notif_msg = f"Your order #{order_id} has been {status}."
    notif_type = 'error' if status == 'cancelled' else 'success'
    cursor.execute("INSERT INTO notifications (user_id, type, message, related_id) VALUES (%s, %s, %s, %s)",
                   (order['user_id'], notif_type, notif_msg, str(order_id)))
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({'message': 'Order status updated'})

# --- Wishlist Routes ---

@api.route('/wishlist', methods=['GET', 'POST'])
@token_required
def manage_wishlist(current_user_id):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    if request.method == 'GET':
        cursor.execute("""
            SELECT e.* FROM equipment e 
            JOIN wishlist w ON e.id = w.equipment_id 
            WHERE w.user_id = %s
        """, (current_user_id,))
        items = cursor.fetchall()
        cursor.close()
        conn.close()
        return jsonify(items)
    elif request.method == 'POST':
        data = request.get_json()
        try:
            cursor.execute("INSERT INTO wishlist (user_id, equipment_id) VALUES (%s, %s)", 
                           (current_user_id, data['equipmentId']))
            conn.commit()
            return jsonify({'message': 'Added to wishlist'})
        except:
            return jsonify({'message': 'Already in wishlist'}), 400
        finally:
            cursor.close()
            conn.close()

@api.route('/wishlist/<int:eq_id>', methods=['DELETE'])
@token_required
def removeFromWishlist(current_user_id, eq_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM wishlist WHERE user_id = %s AND equipment_id = %s", (current_user_id, eq_id))
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({'message': 'Removed from wishlist'})

# --- Notification Routes ---

@api.route('/notifications', methods=['GET'])
@token_required
def get_notifications(current_user_id):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("""
        SELECT id, user_id, type, message, related_id, 
               is_read as `read`, created_at as createdAt 
        FROM notifications 
        WHERE user_id = %s 
        ORDER BY created_at DESC
    """, (current_user_id,))
    notifications = cursor.fetchall()
    return jsonify(notifications)

@api.route('/notifications/<int:id>', methods=['PATCH'])
@token_required
def mark_read(current_user_id, id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("UPDATE notifications SET is_read = TRUE WHERE id = %s AND user_id = %s", (id, current_user_id))
    conn.commit()
    return jsonify({'message': 'Marked as read'})

@api.route('/notifications/mark-all-read', methods=['POST'])
@token_required
def mark_all_read(current_user_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("UPDATE notifications SET is_read = TRUE WHERE user_id = %s", (current_user_id,))
    conn.commit()
    return jsonify({'message': 'All marked as read'})

@api.route('/admin/users', methods=['GET'])
@token_required
def get_all_users(current_user_id):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT role FROM users WHERE id = %s", (current_user_id,))
    user = cursor.fetchone()
    if user['role'] != 'admin':
        return jsonify({'message': 'Unauthorized'}), 403
    cursor.execute("SELECT id, name, email, phone, role, created_at FROM users")
    users = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(users)

app.register_blueprint(api, url_prefix='/api')

# --- Frontend Routes ---

@app.route('/')
def index():
    return send_from_directory('../', 'index.html')

@app.errorhandler(404)
def serve_static(e):
    path = request.path.lstrip('/')
    if path.startswith('api/'):
        return jsonify({'message': 'API Route Not Found'}), 404
    file_path = os.path.join(os.path.dirname(__file__), '../', path)
    if os.path.exists(file_path) and os.path.isfile(file_path):
        return send_from_directory('../', path)
    if "." not in path:
        return send_from_directory('../', 'index.html')
    return jsonify({'message': 'Not Found'}), 404

if __name__ == '__main__':
    app.run(debug=True, port=5000)
