import 'dotenv/config'
import jwt from 'jsonwebtoken'

const secret = process.env.JWT_SECRET

if (!secret || secret.length < 32) {
  throw new Error('JWT_SECRET must contain at least 32 characters')
}

export function createAccessToken(userId) {
  return jwt.sign({}, secret, {
    algorithm: 'HS256',
    subject: String(userId),
    issuer: 'cryptfolio-api',
    audience: 'cryptfolio-web',
    expiresIn: '15m',
  })
}

export function verifyAccessToken(token) {
  return jwt.verify(token, secret, {
    algorithms: ['HS256'],
    issuer: 'cryptfolio-api',
    audience: 'cryptfolio-web',
  })
}