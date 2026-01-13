const request = require('supertest');
const appModule = require('../app');
const app = appModule && appModule.default ? appModule.default : appModule;

(async () => {
  try {
    const email = `taskuser+${Date.now()}@example.com`;
    const password = 'password123';

    const signupRes = await request(app).post('/api/auth/signup').send({ email, password, name: 'Task User' });
    console.log('signup', signupRes.status, signupRes.body);
    if (signupRes.status !== 200) process.exit(2);

    const loginRes = await request(app).post('/api/auth/login').send({ email, password });
    console.log('login', loginRes.status, loginRes.body);
    if (loginRes.status !== 200) process.exit(2);

    const token = loginRes.body.token;
    const auth = (req) => req.set('Authorization', `Bearer ${token}`);

    // Create a task
    const createRes = await auth(request(app).post('/api/tasks')).send({ title: 'Task 1', description: 'First task', dueDate: new Date().toISOString() });
    console.log('create', createRes.status, createRes.body);
    if (createRes.status !== 200) process.exit(2);
    const task1 = createRes.body;

    // Create another with status IN_PROGRESS
    const createRes2 = await auth(request(app).post('/api/tasks')).send({ title: 'Task 2', status: 'IN_PROGRESS' });
    console.log('create2', createRes2.status, createRes2.body);
    if (createRes2.status !== 200) process.exit(2);
    const task2 = createRes2.body;

    // Get all tasks
    const listRes = await auth(request(app).get('/api/tasks'));
    console.log('list', listRes.status, listRes.body.length);
    if (listRes.status !== 200) process.exit(2);

    // Filter by status
    const filterRes = await auth(request(app).get('/api/tasks').query({ status: 'IN_PROGRESS' }));
    console.log('filter IN_PROGRESS', filterRes.status, filterRes.body.map(t => t.title));
    if (filterRes.status !== 200) process.exit(2);
    if (!filterRes.body.some(t => t.id === task2.id)) {
      console.error('FILTER FAILED');
      process.exit(2);
    }

    // Update task1 status to COMPLETED
    const updateRes = await auth(request(app).put(`/api/tasks/${task1.id}`)).send({ status: 'COMPLETED', title: 'Task 1 updated' });
    console.log('update', updateRes.status, updateRes.body);
    if (updateRes.status !== 200) process.exit(2);

    // Get single
    const getRes = await auth(request(app).get(`/api/tasks/${task1.id}`));
    console.log('get', getRes.status, getRes.body);
    if (getRes.status !== 200 || getRes.body.status !== 'COMPLETED') process.exit(2);

    // Delete task2
    const delRes = await auth(request(app).delete(`/api/tasks/${task2.id}`));
    console.log('delete', delRes.status, delRes.body);
    if (delRes.status !== 200) process.exit(2);

    // Final list
    const finalList = await auth(request(app).get('/api/tasks'));
    console.log('final list count', finalList.body.length);

    console.log('TASKS TEST: OK');
    process.exit(0);
  } catch (err) {
    console.error('ERROR', err);
    process.exit(1);
  }
})();