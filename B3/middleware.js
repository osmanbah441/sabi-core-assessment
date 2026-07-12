import { prisma } from './prisma/client.js';
import pkg from 'jsonwebtoken';
const { verify } = pkg;

import dotenv from 'dotenv';
dotenv.config();

// set prisma rls context and attach to request object
export const prismaAuthMiddleware = (req, res, next) => {
  // 1. Authentication Check
  const token = (req.headers['authorization'] || '').split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Authentication token required' });

  if (!process.env.JWT_SECRET) {
    return next(new Error("CRITICAL: JWT_SECRET variable is missing from your environment setup."));
  }

  verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return res.status(403).json({ error: 'Invalid or expired token' });
    
    // Attach decoded user metadata to request object
    req.user = decoded;
    const { clientId, role } = decoded;

    if (!clientId || !role) {
      return next(new Error('RLS context missing: clientId and role are required in JWT payload'));
    }

    // 2. Attach Extended RLS Prisma Instance
    req.tx = prisma.$extends({
      query: {
        $allModels: {
          async $allOperations({ model, operation, args, query }) {
            if (!model) {
              return query(args);
            }
            
            const modelName = model.charAt(0).toLowerCase() + model.slice(1);
            
            // Execute operation inside an isolated transaction containing RLS parameters
            return prisma.$transaction(async (tx) => {
              await tx.$executeRawUnsafe(`SELECT set_config('app.current_client_id', '${clientId}', true);`);
              await tx.$executeRawUnsafe(`SELECT set_config('app.current_user_role', '${role}', true);`);
              return tx[modelName][operation](args);
            });
          }
        }
      }
    });

    // Pass the execution line over to your endpoint controller down the chain
    next();
  });
};