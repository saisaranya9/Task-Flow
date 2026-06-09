from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, User

user_bp = Blueprint('user', __name__)

@user_bp.route('/profile', methods=['GET'])
@jwt_required()
def get_profile():
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404
    return jsonify(user.to_dict()), 200

@user_bp.route('/profile', methods=['PUT'])
@jwt_required()
def update_profile():
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    data = request.get_json() or {}
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')
    job_title = data.get('job_title')
    department = data.get('department')
    timezone = data.get('timezone')

    if username and username.strip():
        existing = User.query.filter_by(username=username.strip()).first()
        if existing and existing.id != user.id:
            return jsonify({'error': 'Username already taken'}), 400
        user.username = username.strip()
    
    if email and email.strip():
        existing = User.query.filter_by(email=email.strip()).first()
        if existing and existing.id != user.id:
            return jsonify({'error': 'Email already registered'}), 400
        user.email = email.strip()

    if password and password.strip():
        user.set_password(password.strip())
        
    if 'job_title' in data:
        user.job_title = job_title.strip() if job_title else None
        
    if 'department' in data:
        user.department = department.strip() if department else None
        
    if 'timezone' in data:
        user.timezone = timezone.strip() if timezone else None
        
    db.session.commit()
    return jsonify(user.to_dict()), 200
