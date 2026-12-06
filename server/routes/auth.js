import { Router } from 'express'
import bcrypt from 'bcrypt'
import {createUser, findUserByEmail, findUserById,} from '../models/user.js'
import { createAccessToken } from '../utils/jwt.js'
import { requireAuth } from '../middleware/require-auth.js'

const router = Router()

//Register
router.post('/register', async (request, response) => {
  const { name, email, password } = request.body

  if (
    typeof name !== 'string' ||
    typeof email !== 'string' ||
    typeof password !== 'string'
  ) {
    return response.status(400).json({
      message: 'Name, email, and password are required',
    })
  }

  const normalizedName = name.trim()
  const normalizedEmail = email.trim().toLowerCase()

  if (!normalizedName || !normalizedEmail) {
    return response.status(400).json({
      message: 'Name and email are required',
    })
  }

  if (password.length < 8) {
    return response.status(400).json({
      message: 'Password must contain at least 8 characters',
    })
  }

  try {
    const existingUser = await findUserByEmail(normalizedEmail)

    if (existingUser) {
      return response.status(409).json({
        message: 'An account with this email already exists',
      })
    }

    const passwordHash = await bcrypt.hash(password, 12)

    const user = await createUser({
      name: normalizedName,
      email: normalizedEmail,
      passwordHash,
    })

    return response.status(201).json({ user })
  } catch (error) {
    console.error(error)

    return response.status(500).json({
      message: 'Unable to create account',
    })
  }
})

//Login
router.post('/login', async (request, response) => {
  const { email, password } = request.body

  if (
    typeof email !== 'string' ||
    typeof password !== 'string'
  ) {
    return response.status(400).json({
      message: 'Email and password are required',
    })
  }

  try {
    const user = await findUserByEmail(email)

    if (!user) {
      return response.status(401).json({
        message: 'Invalid email or password',
      })
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.password_hash
    )

    if (!passwordMatches) {
      return response.status(401).json({
        message: 'Invalid email or password',
      })
    }

    const token = createAccessToken(user.id)

    response.cookie('access_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 15 * 60 * 1000,
      path: '/',
    })

    return response.json({
      user: await findUserById(user.id),
    })
  } catch (error) {
    console.error(error)

    return response.status(500).json({
      message: 'Unable to log in',
    })
  }
})

router.get('/me', requireAuth, async (request, response) => {
  const user = await findUserById(request.userId)

  if (!user) {
    return response.status(401).json({
      message: 'User no longer exists',
    })
  }

  return response.json({ user })
})

//Logout
router.post('/logout', (request, response) => {
  response.clearCookie('access_token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  })

  return response.status(204).send()
})

export default router