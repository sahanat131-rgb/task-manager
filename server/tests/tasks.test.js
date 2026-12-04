require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');

// Tests use their own database, so your real tasks are never touched.
beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_URI, { dbName: 'taskmanager_test' });
});

afterEach(async () => {
  await mongoose.connection.collection('tasks').deleteMany({});
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe('Tasks API', () => {
  test('GET /api/health reports ok and db connected', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ status: 'ok', db: true });
  });

  test('POST creates a task with default status todo', async () => {
    const res = await request(app).post('/api/tasks').send({ title: 'Write tests' });
    expect(res.statusCode).toBeLessThan(300);
    expect(res.body.title).toBe('Write tests');
    expect(res.body.status).toBe('todo');
  });

  test('POST without a title returns 400', async () => {
    const res = await request(app).post('/api/tasks').send({ description: 'no title' });
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toMatch(/title/i);
  });

  test('GET lists tasks and filters by status', async () => {
    await request(app).post('/api/tasks').send({ title: 'A' });
    await request(app).post('/api/tasks').send({ title: 'B', status: 'done' });

    const all = await request(app).get('/api/tasks');
    expect(all.body).toHaveLength(2);

    const done = await request(app).get('/api/tasks?status=done');
    expect(done.body).toHaveLength(1);
    expect(done.body[0].title).toBe('B');
  });

  test('PATCH updates a task status', async () => {
    const created = await request(app).post('/api/tasks').send({ title: 'Move me' });
    const res = await request(app)
      .patch(`/api/tasks/${created.body._id}`)
      .send({ status: 'in-progress' });
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('in-progress');
  });

  test('DELETE removes a task', async () => {
    const created = await request(app).post('/api/tasks').send({ title: 'Delete me' });
    const del = await request(app).delete(`/api/tasks/${created.body._id}`);
    expect(del.statusCode).toBeLessThan(300);

    const list = await request(app).get('/api/tasks');
    expect(list.body).toHaveLength(0);
  });

  test('an invalid id is rejected instead of crashing the server', async () => {
    const res = await request(app).delete('/api/tasks/not-a-real-id');
    expect([400, 404]).toContain(res.statusCode);
  });
});