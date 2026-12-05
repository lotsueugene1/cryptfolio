import { verifyAccessToken } from '../utils/jwt.js'

export function requireAuth(request, response, next) {
  const token = request.cookies.access_token

  if (!token) {
    return response.status(401).json({
      message: 'Authentication required',
    })
  }

  try {
    const payload = verifyAccessToken(token)
    const userId = Number(payload.sub)

    if (!Number.isInteger(userId)) {
      return response.status(401).json({
        message: 'Invalid authentication token',
      })
    }

    request.userId = userId
    next()
  } catch {
    return response.status(401).json({
      message: 'Invalid or expired authentication token',
    })
  }
}