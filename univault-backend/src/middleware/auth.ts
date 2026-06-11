import type { Request, Response, NextFunction } from 'express';

// Extend Express Request type to include mock user details
export interface AuthRequest extends Request {
  user?: {
    id: string;
    name: string;
    email: string;
  };
}

export const authenticateMockToken = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      message: 'Unauthorized: Missing or invalid token format. Expected "Bearer <token>"',
    });
    return;
  }

  const token = authHeader.split(' ')[1];
  const expectedToken = process.env.MOCK_AUTH_TOKEN || 'univault-secret-mock-token-998877';

  if (token !== expectedToken) {
    res.status(401).json({
      success: false,
      message: 'Unauthorized: Access token mismatch or invalid token.',
    });
    return;
  }

  // Attach mock user
  req.user = {
    id: 'user-rishabh-1234',
    name: 'Rishabh Patel',
    email: 'rishabh.patel@university.edu',
  };

  next();
};
