# pyrefly: ignore [missing-import]
from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from config import Config
from models import db
from flask_swagger_ui import get_swaggerui_blueprint

# Import Blueprints
from routes.auth import auth_bp
from routes.user import user_bp
from routes.tasks import tasks_bp
from routes.tags import tags_bp

app = Flask(__name__)
app.config.from_object(Config)

# Enable CORS for the React development server
CORS(app, resources={r"/*": {"origins": "*"}})

db.init_app(app)
jwt = JWTManager(app)

# Ensure database tables exist
with app.app_context():
    db.create_all()

# Setup Swagger UI
SWAGGER_URL = '/api/docs'
API_URL = '/static/swagger.json'
swaggerui_blueprint = get_swaggerui_blueprint(
    SWAGGER_URL,
    API_URL,
    config={
        'app_name': "TaskFlow API"
    }
)
app.register_blueprint(swaggerui_blueprint, url_prefix=SWAGGER_URL)

# Register API Route Blueprints
# Auth routes are registered at the root level to support existing /login and /register paths
app.register_blueprint(auth_bp, url_prefix='')
app.register_blueprint(user_bp, url_prefix='/user')
app.register_blueprint(tasks_bp, url_prefix='/tasks')
app.register_blueprint(tags_bp, url_prefix='/tags')

@app.route('/')
def home():
    return jsonify({
        "message": "Task Flow Backend Running Successfully"
    })
# Error handler for JWT validation failures
@jwt.unauthorized_loader
def unauthorized_response(callback):
    return jsonify({
        'error': 'Missing Authorization Header or token'
    }), 401

@jwt.invalid_token_loader
def invalid_token_response(callback):
    return jsonify({
        'error': 'Signature verification failed / Invalid token'
    }), 401

@jwt.expired_token_loader
def expired_token_response(jwt_header, jwt_payload):
    return jsonify({
        'error': 'The token has expired'
    }), 401

if __name__ == '__main__':
    # Running flask API server
    app.run(host='0.0.0.0', port=5000, debug=True)
