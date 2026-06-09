import unittest
import json
from app import app, db
from models import User, Task

class TaskFlowAPITestCase(unittest.TestCase):
    def setUp(self):
        # Configure app for testing
        app.config['TESTING'] = True
        app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///:memory:' # Use in-memory SQLite database for test speed and isolation
        app.config['JWT_SECRET_KEY'] = 'test-jwt-secret'
        
        self.client = app.test_client()
        
        with app.app_context():
            db.create_all()

    def tearDown(self):
        with app.app_context():
            db.session.remove()
            db.drop_all()

    def test_user_registration_and_login(self):
        # Test Registration
        reg_response = self.client.post('/register', 
            data=json.dumps({'username': 'testuser', 'password': 'testpassword'}),
            content_type='application/json'
        )
        self.assertEqual(reg_response.status_code, 201)
        self.assertIn('User registered successfully', reg_response.get_data(as_text=True))

        # Test Duplicate Username Registration
        dup_response = self.client.post('/register', 
            data=json.dumps({'username': 'testuser', 'password': 'anotherpassword'}),
            content_type='application/json'
        )
        self.assertEqual(dup_response.status_code, 400)
        self.assertIn('Username already exists', dup_response.get_data(as_text=True))

        # Test Login
        login_response = self.client.post('/login', 
            data=json.dumps({'username': 'testuser', 'password': 'testpassword'}),
            content_type='application/json'
        )
        self.assertEqual(login_response.status_code, 200)
        data = json.loads(login_response.get_data(as_text=True))
        self.assertIn('token', data)
        self.assertEqual(data['user']['username'], 'testuser')

    def test_task_operations_unauthorized(self):
        # Test fetch tasks without JWT header
        get_response = self.client.get('/tasks')
        self.assertEqual(get_response.status_code, 401)

        # Test create task without JWT header
        post_response = self.client.post('/tasks',
            data=json.dumps({'title': 'No Auth Task'}),
            content_type='application/json'
        )
        self.assertEqual(post_response.status_code, 401)

    def test_task_crud_lifecycle(self):
        # 1. Register and Login to get a token
        self.client.post('/register', 
            data=json.dumps({'username': 'user1', 'password': 'password123'}),
            content_type='application/json'
        )
        login_response = self.client.post('/login', 
            data=json.dumps({'username': 'user1', 'password': 'password123'}),
            content_type='application/json'
        )
        token = json.loads(login_response.get_data(as_text=True))['token']
        headers = {'Authorization': f'Bearer {token}'}

        # 2. Create a new task (POST /tasks)
        create_response = self.client.post('/tasks',
            data=json.dumps({
                'title': 'Test Flask CRUD',
                'description': 'Ensure backend code behaves perfectly',
                'priority': 'High'
            }),
            headers=headers,
            content_type='application/json'
        )
        self.assertEqual(create_response.status_code, 201)
        task_data = json.loads(create_response.get_data(as_text=True))
        self.assertEqual(task_data['title'], 'Test Flask CRUD')
        self.assertEqual(task_data['priority'], 'High')
        self.assertEqual(task_data['completed'], False)
        task_id = task_data['id']

        # 3. Read tasks (GET /tasks)
        read_response = self.client.get('/tasks', headers=headers)
        self.assertEqual(read_response.status_code, 200)
        tasks_list = json.loads(read_response.get_data(as_text=True))
        self.assertEqual(len(tasks_list), 1)
        self.assertEqual(tasks_list[0]['id'], task_id)

        # 4. Update task (PUT /tasks/<id>)
        update_response = self.client.put(f'/tasks/{task_id}',
            data=json.dumps({
                'completed': True,
                'priority': 'Medium',
                'description': 'Updated task description details'
            }),
            headers=headers,
            content_type='application/json'
        )
        self.assertEqual(update_response.status_code, 200)
        updated_task_data = json.loads(update_response.get_data(as_text=True))
        self.assertEqual(updated_task_data['completed'], True)
        self.assertEqual(updated_task_data['priority'], 'Medium')
        self.assertEqual(updated_task_data['description'], 'Updated task description details')

        # 5. Delete task (DELETE /tasks/<id>)
        delete_response = self.client.delete(f'/tasks/{task_id}', headers=headers)
        self.assertEqual(delete_response.status_code, 200)

        # 6. Verify deleted (GET /tasks should be empty list)
        final_read_response = self.client.get('/tasks', headers=headers)
        final_tasks_list = json.loads(final_read_response.get_data(as_text=True))
        self.assertEqual(len(final_tasks_list), 0)

if __name__ == '__main__':
    unittest.main()
