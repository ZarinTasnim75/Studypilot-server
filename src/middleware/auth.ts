import type { Request, Response, NextFunction } from "express"; 
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../lib/auth.js"; 

// Extend Express Request interface to include session user
declare global {
  namespace Express {
    interface Request {
      user?: typeof auth.$Infer.Session.user;
      session?: typeof auth.$Infer.Session.session;
    }
  }
}

export const requireAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session) {
      return res.status(401).json({ message: "Unauthorized: Active session required" });
    }

    req.user = session.user;
    req.session = session.session;
    next();
  } catch (error) {
    return res.status(500).json({ message: "Authentication verification failed", error });
  }
};