import { db } from './db.js';
import pkg from 'jsonwebtoken';
const { verify  } = pkg;

import dotenv from 'dotenv';
dotenv.config();
 

const rlsContext = (req, res, next) => {
  const { clientId, role } = req.user;

  if (!clientId || !role) {
    return next(new Error('RLS context missing: clientId and role are required on req.user'));
  }

  // Create an extended Prisma Client for this specific request using rlsPrisma
  req.tx = db.rlsPrisma.$extends({
    query: {
      $allModels: {
        async $allOperations({ model, operation, args, query }) {
          if (!model) {
            return query(args);
          }
          // Wrap the query inside a transaction to locally scope RLS settings
          const modelName = model.charAt(0).toLowerCase() + model.slice(1);
          return db.rlsPrisma.$transaction(async (tx) => {
            await tx.$executeRawUnsafe(`SELECT set_config('app.current_client_id', '${clientId}', true);`);
            await tx.$executeRawUnsafe(`SELECT set_config('app.current_user_role', '${role}', true);`);
            return tx[modelName][operation](args);
          });
        }
      }
    }
  });

  next();
};


// Verifies the Bearer JWT and attaches the decoded payload to req.user
const authenticateToken = (req, res, next) => {
  const token = (req.headers['authorization'] || '').split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Authentication token required' });

  if (!process.env.JWT_SECRET) {
    throw new Error("CRITICAL: JWT_SECRET variable is missing from your environment setup.");
  }


  verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return res.status(403).json({ error: 'Invalid or expired token' });
    req.user = decoded;
    next();
  });
};

export const middleware = [authenticateToken, rlsContext];
