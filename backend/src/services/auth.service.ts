import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { userRepository } from '../repositories/user.repository';
import { AppError } from '../utils/AppError';

class AuthService {
  private signToken(id: string, secret: string, expiresIn: string) {
    return jwt.sign({ id }, secret, { expiresIn: expiresIn as any });
  }

  public createSendToken(user: any, res: any) {
    const accessToken = this.signToken(user._id.toString(), env.JWT_SECRET, env.JWT_EXPIRES_IN);
    const refreshToken = this.signToken(user._id.toString(), env.JWT_REFRESH_SECRET, env.JWT_REFRESH_EXPIRES_IN);

    const cookieOptions = {
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: 'strict' as const,
    };

    res.cookie('jwt', refreshToken, cookieOptions);
    res.cookie('accessToken', accessToken, cookieOptions);

    // Remove password from output
    user.password = undefined;

    return {
      accessToken,
      user,
    };
  }

  async registerUser(data: any) {
    const existingUser = await userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new AppError('Email already in use', 400);
    }

    const newUser = await userRepository.create({
      name: data.name,
      email: data.email,
      password: data.password,
    });

    return newUser;
  }

  async loginUser(data: any) {
    if (!data.email || !data.password) {
      throw new AppError('Please provide email and password', 400);
    }

    const user = await userRepository.findByEmail(data.email, true);

    if (!user || !(await user.comparePassword(data.password))) {
      throw new AppError('Incorrect email or password', 401);
    }

    return user;
  }

  async refreshToken(token: string) {
    if (!token) {
      throw new AppError('Please login', 401);
    }

    const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET) as any;
    const currentUser = await userRepository.findById(decoded.id);

    if (!currentUser) {
      throw new AppError('The user belonging to this token no longer exists.', 401);
    }

    return currentUser;
  }
}

export const authService = new AuthService();
