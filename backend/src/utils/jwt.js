import jwt from 'jsonwebtoken';

const expiresIn = process.env.JWT_EXPIRES_IN || '7d';

export const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn });

export const sendTokenCookie = (res, token) => {
  const options = {
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
  };
  res.cookie('token', token, options);
};
