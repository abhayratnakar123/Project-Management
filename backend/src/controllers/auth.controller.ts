import { Request, Response } from 'express';
import { authService } from '../services/auth.service';
import { catchAsync } from '../utils/catchAsync';
import { sendSuccess } from '../utils/response';

export const register = catchAsync(async (req: Request, res: Response) => {
  console.log(req.body);
  const user = await authService.registerUser(req.body);
  const { accessToken, user: userWithoutPass } = authService.createSendToken(user, res);

  sendSuccess(res, 201, 'User registered successfully', { user: userWithoutPass, accessToken });
});

export const login = catchAsync(async (req: Request, res: Response) => {
  const user = await authService.loginUser(req.body);
  const { accessToken, user: userWithoutPass } = authService.createSendToken(user, res);

  sendSuccess(res, 200, 'Login successful', { user: userWithoutPass, accessToken });
});

export const refresh = catchAsync(async (req: Request, res: Response) => {
  const token = req.cookies.jwt;
  const user = await authService.refreshToken(token);
  const { accessToken, user: userWithoutPass } = authService.createSendToken(user, res);

  sendSuccess(res, 200, 'Token refreshed', { user: userWithoutPass, accessToken });
});

export const logout = catchAsync(async (req: Request, res: Response) => {
  const cookieOptions = {
    expires: new Date(Date.now() + 10 * 1000), // 10 seconds
    httpOnly: true,
  };
  res.cookie('jwt', 'loggedout', cookieOptions);
  res.cookie('accessToken', 'loggedout', cookieOptions);
  sendSuccess(res, 200, 'Logged out successfully');
});

export const me = catchAsync(async (req: Request, res: Response) => {
  const user = (req as any).user;
  if (user) {
    user.password = undefined;
  }
  sendSuccess(res, 200, 'Current user fetched', { user });
});
