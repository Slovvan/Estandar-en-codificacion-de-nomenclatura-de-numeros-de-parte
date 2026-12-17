import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    process.env['JWT_SECRET'] ??= 'test-only-secret-with-at-least-32-bytes';
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('/users (GET) requires authentication', () => {
    return request(app.getHttpServer()).get('/users').expect(401);
  });

  it('/devices (GET) rejects an invalid bearer token', () => {
    return request(app.getHttpServer())
      .get('/devices')
      .set('Authorization', 'Bearer invalid-token')
      .expect(401);
  });

  it('/auth/login validates input without requiring a token', () => {
    return request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'not-an-email', password: 'x' })
      .expect(400);
  });

  afterEach(async () => {
    await app.close();
  });
});
