from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import Tag

tags_bp = Blueprint('tags', __name__)

@tags_bp.route('', methods=['GET'])
@jwt_required()
def get_tags():
    user_id = get_jwt_identity()
    tags = Tag.query.filter_by(user_id=user_id).all()
    return jsonify([tag.to_dict() for tag in tags]), 200
