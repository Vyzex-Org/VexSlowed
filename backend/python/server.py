from flask import Flask, jsonify, request
from datetime import datetime
import os
import json

app = Flask(__name__)

# Sample data
users = [
    {"id": 1, "name": "Alice Johnson", "email": "alice@example.com"},
    {"id": 2, "name": "Bob Smith", "email": "bob@example.com"},
    {"id": 3, "name": "Carol Davis", "email": "carol@example.com"}
]

@app.route('/')
def home():
    return jsonify({"message": "Welcome to the Python backend service!", "timestamp": datetime.now().isoformat()})

@app.route('/api/python/status')
def status():
    return jsonify({
        "status": "running",
        "language": "Python",
        "framework": "Flask",
        "version": "3.9+",
        "uptime": 0,
        "timestamp": datetime.now().isoformat()
    })

@app.route('/api/users', methods=['GET'])
def get_users():
    return jsonify(users)

@app.route('/api/users/<int:user_id>', methods=['GET'])
def get_user(user_id):
    user = next((u for u in users if u['id'] == user_id), None)
    if user:
        return jsonify(user)
    else:
        return jsonify({"error": "User not found"}), 404

@app.route('/api/users', methods=['POST'])
def create_user():
    data = request.get_json()
    new_user = {
        "id": len(users) + 1,
        "name": data.get("name"),
        "email": data.get("email")
    }
    users.append(new_user)
    return jsonify(new_user), 201

@app.route('/api/python/hello', methods=['GET'])
def hello_python():
    return jsonify({"message": "Hello from Python backend!", "timestamp": datetime.now().isoformat()})

# Additional Python-specific functionality
@app.route('/api/python/features', methods=['GET'])
def python_features():
    return jsonify({
        "features": [
            "Dynamic Typing",
            "Extensive Libraries",
            "Web Frameworks (Flask, Django)",
            "Data Science Capabilities",
            "Machine Learning Libraries",
            "Easy Integration"
        ]
    })

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)