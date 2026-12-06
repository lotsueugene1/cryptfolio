import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import request from 'supertest'

const clientOrigin = 'http://localhost:5173'

let app
let db
let databaseDirectory

beforeAll(async () => {
  databaseDirectory = await mkdtemp(join(tmpdir(), 'cryptfolio-auth-'))

  process.env.CLIENT_ORIGIN = clientOrigin
  process.env.JWT_SECRET = 'test-secret-that-is-at-least-32-characters-long'
  process.env.NODE_ENV = 'test'
  process.env.TURSO_DATABASE_URL = `file:${join(databaseDirectory, 'auth.db')}`
  process.env.VERCEL = '1'
  delete process.env.TURSO_AUTH_TOKEN

  app = (await import('../index.js')).default
  db = (await import('../db.js')).default
})

beforeEach(async () => {
  await db.execute('DELETE FROM holdings')
  await db.execute('DELETE FROM users')
})

afterAll(async () => {
  db?.close()

  if (databaseDirectory) {
    await rm(databaseDirectory, { recursive: true, force: true })
  }
})

async function registerUser(overrides = {}) {
  return request(app)
    .post('/api/auth/register')
    .set('Origin', clientOrigin)
    .send({
      name: 'Demo User',
      email: 'demo@example.com',
      password: 'demopass123',
      ...overrides,
    })
}

describe('authentication API', () => {
  it('registers a user without exposing the password hash', async () => {
    const response = await registerUser()

    expect(response.status).toBe(201)
    expect(response.body.user).toMatchObject({
      name: 'Demo User',
      email: 'demo@example.com',
    })
    expect(response.body.user).not.toHaveProperty('password_hash')
  })

  it('rejects missing registration fields', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .set('Origin', clientOrigin)
      .send({ email: 'demo@example.com' })

    expect(response.status).toBe(400)
    expect(response.body.message).toBe('Name, email, and password are required')
  })

  it('rejects passwords shorter than eight characters', async () => {
    const response = await registerUser({ password: 'short' })

    expect(response.status).toBe(400)
    expect(response.body.message).toBe('Password must contain at least 8 characters')
  })

  it('rejects duplicate email addresses regardless of case', async () => {
    await registerUser({ email: 'Demo@Example.com' })
    const response = await registerUser({ email: 'demo@example.com' })

    expect(response.status).toBe(409)
    expect(response.body.message).toBe('An account with this email already exists')
  })

  it('logs in and stores authentication in an HTTP-only cookie', async () => {
    await registerUser()

    const response = await request(app)
      .post('/api/auth/login')
      .set('Origin', clientOrigin)
      .send({
        email: 'demo@example.com',
        password: 'demopass123',
      })

    const cookie = response.headers['set-cookie']?.[0]

    expect(response.status).toBe(200)
    expect(response.body.user.email).toBe('demo@example.com')
    expect(cookie).toContain('access_token=')
    expect(cookie).toContain('HttpOnly')
    expect(cookie).toContain('SameSite=Strict')
  })

  it('rejects an incorrect password', async () => {
    await registerUser()

    const response = await request(app)
      .post('/api/auth/login')
      .set('Origin', clientOrigin)
      .send({
        email: 'demo@example.com',
        password: 'incorrect-password',
      })

    expect(response.status).toBe(401)
    expect(response.body.message).toBe('Invalid email or password')
  })

  it('rejects unauthenticated profile requests', async () => {
    const response = await request(app).get('/api/auth/me')

    expect(response.status).toBe(401)
    expect(response.body.message).toBe('Authentication required')
  })

  it('returns the authenticated user and logs them out', async () => {
    const agent = request.agent(app)

    await registerUser()
    await agent
      .post('/api/auth/login')
      .set('Origin', clientOrigin)
      .send({
        email: 'demo@example.com',
        password: 'demopass123',
      })

    const profileResponse = await agent.get('/api/auth/me')
    const logoutResponse = await agent
      .post('/api/auth/logout')
      .set('Origin', clientOrigin)

    expect(profileResponse.status).toBe(200)
    expect(profileResponse.body.user.email).toBe('demo@example.com')
    expect(logoutResponse.status).toBe(204)
    expect(logoutResponse.headers['set-cookie']?.[0]).toContain('access_token=;')
  })

  it('rejects state-changing requests from an untrusted origin', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .set('Origin', 'https://attacker.example')
      .send({
        name: 'Demo User',
        email: 'demo@example.com',
        password: 'demopass123',
      })

    expect(response.status).toBe(403)
    expect(response.body.message).toBe('Untrusted request origin')
  })
})
