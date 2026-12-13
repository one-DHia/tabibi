import { Router, Request, Response } from 'express';

export const authRouter = Router();

// 1. Doctor Signup
authRouter.post('/api/auth/signup', (req: Request, res: Response) => {
  const { email, password, doctorName, slug } = req.body;

  if (!email || !password || !doctorName || !slug) {
    res.status(400).json({ success: false, error: 'Champs obligatoires manquants' });
    return;
  }

  console.log(`[Auth] Inscription locale pour ${email}`);
  res.json({ success: true, message: 'verify_email' });
});

// 2. Doctor Login
authRouter.post('/api/auth/login', (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ success: false, error: 'Identifiants requis' });
    return;
  }

  res.json({ success: true });
});

// 3. Reset Password
authRouter.post('/api/auth/reset-password', (req: Request, res: Response) => {
  const { email } = req.body;

  if (!email) {
    res.status(400).json({ success: false, error: 'E-mail requis' });
    return;
  }

  res.json({ success: true });
});
