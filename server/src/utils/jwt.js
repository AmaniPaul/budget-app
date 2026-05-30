import jwt from 'jsonwebtoken';

const EXPIRES_IN = '7d';

export function signToken(user) {
  return jwt.sign(
    { email: user.email },
    process.env.JWT_SECRET,
    { subject: String(user.id), expiresIn: EXPIRES_IN },
  );
}
