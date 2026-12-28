import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../modules/auth/auth.js";

export const requireRole = (...roles) => async (req, res, next) => {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });

  if (!session) {
    return res.status(401).json({ message: "Please log in" });
  }

  if (roles.length && !roles.includes(session.user.role)) {
    return res.status(403).json({ message: "Access denied" });
  }

  req.user = session.user;
  next();
};