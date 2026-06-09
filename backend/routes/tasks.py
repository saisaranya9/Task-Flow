from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Task, Tag
from datetime import datetime

tasks_bp = Blueprint('tasks', __name__)

@tasks_bp.route('', methods=['GET'])
@jwt_required()
def get_tasks():
    user_id = get_jwt_identity()
    page = request.args.get('page', 1, type=int)
    limit = request.args.get('limit', 10, type=int)
    search = request.args.get('search', '').strip()
    status = request.args.get('status', 'All')
    priority = request.args.get('priority', 'All')
    sort_by = request.args.get('sort_by', 'created_at_desc')
    
    query = Task.query.filter_by(user_id=user_id)
    
    if search:
        search_term = f'%{search}%'
        query = query.filter(Task.title.ilike(search_term) | Task.description.ilike(search_term))
    if status == 'Completed' or status == 'Done':
        query = query.filter(Task.status == 'Done')
    elif status == 'Active':
        query = query.filter(Task.status != 'Done')
    elif status in ['To Do', 'In Progress']:
        query = query.filter(Task.status == status)
        
    if priority != 'All':
        query = query.filter_by(priority=priority)
        
    if sort_by == 'due_date_asc':
        query = query.order_by(db.nullslast(Task.due_date.asc()))
    elif sort_by == 'priority_desc':
        query = query.order_by(
            db.case(
                (Task.priority == 'High', 1),
                (Task.priority == 'Medium', 2),
                (Task.priority == 'Low', 3),
                else_=4
            )
        )
    else:
        query = query.order_by(Task.created_at.desc())
    
    pagination = query.paginate(page=page, per_page=limit, error_out=False)
    
    return jsonify({
        'tasks': [task.to_dict() for task in pagination.items],
        'total': pagination.total,
        'pages': pagination.pages,
        'current_page': pagination.page
    }), 200

@tasks_bp.route('', methods=['POST'])
@jwt_required()
def create_task():
    user_id = get_jwt_identity()
    data = request.get_json() or {}
    title = data.get('title')
    description = data.get('description', '')
    priority = data.get('priority', 'Medium')
    status = data.get('status', 'To Do')
    due_date_str = data.get('due_date')
    tags_data = data.get('tags', [])

    if not title or not title.strip():
        return jsonify({'error': 'Task title is required'}), 400

    if priority not in ['Low', 'Medium', 'High']:
        priority = 'Medium'
        
    due_date = None
    if due_date_str:
        try:
            due_date = datetime.fromisoformat(due_date_str)
        except ValueError:
            return jsonify({'error': 'Invalid due date format'}), 400

    if status not in ['To Do', 'In Progress', 'Done']:
        status = 'To Do'

    task = Task(
        title=title.strip(),
        description=description.strip(),
        priority=priority,
        status=status,
        completed=(status == 'Done'),
        due_date=due_date,
        user_id=user_id
    )
    
    if isinstance(tags_data, list):
        for tag_name in tags_data:
            if isinstance(tag_name, str) and tag_name.strip():
                name = tag_name.strip()
                tag = Tag.query.filter_by(user_id=user_id, name=name).first()
                if not tag:
                    tag = Tag(name=name, user_id=user_id)
                task.tags.append(tag)

    db.session.add(task)
    db.session.commit()
    return jsonify(task.to_dict()), 201

@tasks_bp.route('/<int:task_id>', methods=['PUT'])
@jwt_required()
def update_task(task_id):
    user_id = get_jwt_identity()
    task = Task.query.filter_by(id=task_id, user_id=user_id).first()

    if not task:
        return jsonify({'error': 'Task not found'}), 404

    data = request.get_json() or {}
    title = data.get('title')
    description = data.get('description')
    completed = data.get('completed')
    priority = data.get('priority')
    status = data.get('status')
    due_date_str = data.get('due_date')
    tags_data = data.get('tags')

    if title is not None:
        if not title.strip():
            return jsonify({'error': 'Task title cannot be empty'}), 400
        task.title = title.strip()

    if description is not None:
        task.description = description.strip()

    if completed is not None:
        task.completed = bool(completed)
        if task.completed:
            task.status = 'Done'
        elif task.status == 'Done':
            task.status = 'To Do'

    if status is not None:
        if status in ['To Do', 'In Progress', 'Done']:
            task.status = status
            task.completed = (status == 'Done')

    if priority is not None:
        if priority not in ['Low', 'Medium', 'High']:
            return jsonify({'error': 'Invalid priority level'}), 400
        task.priority = priority

    if 'due_date' in data:
        if not due_date_str:
            task.due_date = None
        else:
            try:
                task.due_date = datetime.fromisoformat(due_date_str)
            except ValueError:
                return jsonify({'error': 'Invalid due date format'}), 400

    if tags_data is not None and isinstance(tags_data, list):
        task.tags = []
        for tag_name in tags_data:
            if isinstance(tag_name, str) and tag_name.strip():
                name = tag_name.strip()
                tag = Tag.query.filter_by(user_id=user_id, name=name).first()
                if not tag:
                    tag = Tag(name=name, user_id=user_id)
                task.tags.append(tag)

    db.session.commit()
    return jsonify(task.to_dict()), 200

@tasks_bp.route('/<int:task_id>', methods=['DELETE'])
@jwt_required()
def delete_task(task_id):
    user_id = get_jwt_identity()
    task = Task.query.filter_by(id=task_id, user_id=user_id).first()

    if not task:
        return jsonify({'error': 'Task not found'}), 404

    db.session.delete(task)
    db.session.commit()
    return jsonify({'message': 'Task deleted successfully'}), 200
