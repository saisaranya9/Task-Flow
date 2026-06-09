from .auth import auth_bp
from .user import user_bp
from .tasks import tasks_bp
from .tags import tags_bp

__all__ = ['auth_bp', 'user_bp', 'tasks_bp', 'tags_bp']
