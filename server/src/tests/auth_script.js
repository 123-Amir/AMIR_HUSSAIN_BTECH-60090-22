const request = require('supertest');
const appModule = require('../app');
const app = appModule && appModule.default ? appModule.default : appModule;

(async () => {
  try {
    const email = `test+${Date.now()}@example.com`;
    const password = 'password123';

    const signupRes = await request(app).post('/api/auth/signup').send({ email, password, name: 'Test' });
    console.log('signup', signupRes.status, signupRes.body);

    const loginRes = await request(app).post('/api/auth/login').send({ email, password });
    console.log('login', loginRes.status, loginRes.body);

    if (signupRes.status === 200 && loginRes.status === 200) {
      console.log('AUTH TEST: OK');
      process.exit(0);
    } else {
      console.error('AUTH TEST: FAILED');
      process.exit(2);
    }
  } catch (err) {
    console.error('ERROR', err);
    process.exit(1);
  }
})();
