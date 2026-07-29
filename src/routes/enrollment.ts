import { Router, type Request, type Response } from 'express';
import { db, auth } from '../lib/auth.js';
import { fromNodeHeaders } from 'better-auth/node';

const router = Router();

router.post('/', async (req: Request, res: Response) => {
  try {
    // 1. Verify live session with Better Auth from headers
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session || !session.user) {
      return res.status(401).json({ error: 'Unauthorized. Please sign in.' });
    }

    const { resourceId, resourceTitle, totalPrice, institute, age, wantsHardcopy, address } = req.body;

    // 2. Simple input validation
    if (!resourceId || !institute || !age) {
      return res.status(400).json({ error: 'Missing required enrollment fields.' });
    }

    // 3. Create document with session user details
    const enrollmentDoc = {
      userId: session.user.id,
      userName: session.user.name,
      userEmail: session.user.email,
      resourceId,
      resourceTitle,
      totalPrice: Number(totalPrice),
      institute,
      age: Number(age),
      wantsHardcopy: Boolean(wantsHardcopy),
      address: wantsHardcopy ? address : (address || ''),
      status: 'pending',
      createdAt: new Date(),
    };

    // 4. Save directly into MongoDB 'enrollments' collection
    const result = await db.collection('enrollments').insertOne(enrollmentDoc);

    return res.status(201).json({
      message: 'Enrollment created successfully!',
      enrollmentId: result.insertedId,
    });
  } catch (error) {
    console.error('Error saving enrollment:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;