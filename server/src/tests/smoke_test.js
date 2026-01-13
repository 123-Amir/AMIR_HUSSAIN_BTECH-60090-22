const request = require('supertest');
const appModule = require('../app');
const app = appModule && appModule.default ? appModule.default : appModule;

(async () => {
  try {
    console.log('=== SMOKE TEST: Full Integration Flow ===\n');

    const email = `smoke+${Date.now()}@example.com`;
    const password = 'password123';

    // 1. Signup
    console.log('1. Signing up user...');
    const signupRes = await request(app).post('/api/auth/signup').send({ email, password, name: 'Smoke Test User' });
    if (signupRes.status !== 200) { console.error('Signup failed'); process.exit(1); }
    const token = signupRes.body.token;
    const userId = signupRes.body.user.id;
    console.log(`   ✓ User created: ${userId}`);

    // 2. Login
    console.log('2. Logging in...');
    const loginRes = await request(app).post('/api/auth/login').send({ email, password });
    if (loginRes.status !== 200 || loginRes.body.token !== token) { console.error('Login failed'); process.exit(1); }
    console.log('   ✓ Login successful');

    const auth = (req) => req.set('Authorization', `Bearer ${token}`);

    // 3. Create tasks with different statuses
    console.log('3. Creating tasks...');
    const task1Res = await auth(request(app).post('/api/tasks')).send({
      title: 'Write tests',
      description: 'Add integration tests for frontend',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
    });
    const task1 = task1Res.body;
    if (!task1.id) { console.error('Create task 1 failed'); process.exit(1); }
    console.log(`   ✓ Task 1 created: "${task1.title}" (PENDING)`);

    const task2Res = await auth(request(app).post('/api/tasks')).send({
      title: 'Deploy to production',
      status: 'IN_PROGRESS',
      description: 'Setup CI/CD pipeline'
    });
    const task2 = task2Res.body;
    if (task2.status !== 'IN_PROGRESS') { console.error('Create task 2 failed'); process.exit(1); }
    console.log(`   ✓ Task 2 created: "${task2.title}" (IN_PROGRESS)`);

    const task3Res = await auth(request(app).post('/api/tasks')).send({
      title: 'Code review',
      status: 'COMPLETED',
      description: 'Review PR #123'
    });
    const task3 = task3Res.body;
    if (task3.status !== 'COMPLETED') { console.error('Create task 3 failed'); process.exit(1); }
    console.log(`   ✓ Task 3 created: "${task3.title}" (COMPLETED)`);

    // 4. List all tasks
    console.log('4. Listing all tasks...');
    const listRes = await auth(request(app).get('/api/tasks'));
    if (listRes.body.length !== 3) { console.error(`Expected 3 tasks, got ${listRes.body.length}`); process.exit(1); }
    console.log(`   ✓ Retrieved ${listRes.body.length} tasks`);

    // 5. Filter by status
    console.log('5. Filtering tasks...');
    const pendingRes = await auth(request(app).get('/api/tasks?status=PENDING'));
    if (pendingRes.body.length !== 1) { console.error(`Expected 1 PENDING task, got ${pendingRes.body.length}`); process.exit(1); }
    console.log(`   ✓ PENDING: ${pendingRes.body.length} task`);

    const inProgressRes = await auth(request(app).get('/api/tasks?status=IN_PROGRESS'));
    if (inProgressRes.body.length !== 1) { console.error(`Expected 1 IN_PROGRESS task, got ${inProgressRes.body.length}`); process.exit(1); }
    console.log(`   ✓ IN_PROGRESS: ${inProgressRes.body.length} task`);

    const completedRes = await auth(request(app).get('/api/tasks?status=COMPLETED'));
    if (completedRes.body.length !== 1) { console.error(`Expected 1 COMPLETED task, got ${completedRes.body.length}`); process.exit(1); }
    console.log(`   ✓ COMPLETED: ${completedRes.body.length} task`);

    // 6. Update task (move status)
    console.log('6. Updating task status...');
    const updateRes = await auth(request(app).put(`/api/tasks/${task1.id}`)).send({ status: 'IN_PROGRESS' });
    if (updateRes.status !== 200 || updateRes.body.status !== 'IN_PROGRESS') { console.error('Update failed'); process.exit(1); }
    console.log(`   ✓ Task moved to IN_PROGRESS`);

    // 7. Get single task
    console.log('7. Getting single task...');
    const getRes = await auth(request(app).get(`/api/tasks/${task1.id}`));
    if (getRes.body.status !== 'IN_PROGRESS') { console.error('Get failed'); process.exit(1); }
    console.log(`   ✓ Task retrieved with updated status`);

    // 8. Edit task fields
    console.log('8. Editing task fields...');
    const editRes = await auth(request(app).put(`/api/tasks/${task1.id}`)).send({
      title: 'Write and review tests',
      description: 'Add integration tests and get approval'
    });
    if (editRes.body.title !== 'Write and review tests') { console.error('Edit failed'); process.exit(1); }
    console.log(`   ✓ Task title and description updated`);

    // 9. Delete task
    console.log('9. Deleting task...');
    const delRes = await auth(request(app).delete(`/api/tasks/${task3.id}`));
    if (delRes.status !== 200) { console.error('Delete failed'); process.exit(1); }
    const finalListRes = await auth(request(app).get('/api/tasks'));
    if (finalListRes.body.length !== 2) { console.error(`Expected 2 tasks after delete, got ${finalListRes.body.length}`); process.exit(1); }
    console.log(`   ✓ Task deleted; ${finalListRes.body.length} tasks remain`);

    // 10. Get profile
    console.log('10. Getting user profile...');
    const profileRes = await auth(request(app).get('/api/users/me'));
    if (profileRes.body.id !== userId || profileRes.body.email !== email) { console.error('Get profile failed'); process.exit(1); }
    console.log(`   ✓ Profile retrieved: ${profileRes.body.email}`);

    // 11. Update profile
    console.log('11. Updating profile...');
    const updateProfileRes = await auth(request(app).put('/api/users/me')).send({ name: 'Updated Name' });
    if (updateProfileRes.body.name !== 'Updated Name') { console.error('Update profile failed'); process.exit(1); }
    console.log(`   ✓ Profile updated`);

    console.log('\n=== ALL TESTS PASSED ✓ ===\n');
    process.exit(0);
  } catch (err) {
    console.error('ERROR:', err.message || err);
    process.exit(1);
  }
})();
