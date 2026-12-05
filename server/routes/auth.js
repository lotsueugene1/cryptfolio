import { Router } from 'express'
import bcrypt from 'bcrypt'
import {createUser, findUserByEmail} from '../models/user.js'

const router = Router()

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
    const existingUser = findUserByEmail(normalizedEmail)

    if (existingUser) {
      return response.status(409).json({
        message: 'An account with this email already exists',
      })
    }

    const passwordHash = await bcrypt.hash(password, 12)

    const user = createUser({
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

export default router