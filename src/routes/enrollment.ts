import { Router, type Request, type Response } from 'express';
import { db, auth } from '../lib/auth';
import { fromNodeHeaders } from 'better-auth/node';
import { ObjectId } from 'mongodb';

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

router.post('/', async (req: Request, res: Response) => {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session || !session.user) {
      return res.status(401).json({ error: 'Unauthorized. Please sign in.' });
    }

    const { resourceId, resourceTitle, totalPrice, institute, age, wantsHardcopy, address } = req.body;

    if (!resourceId || !institute || !age) {
      return res.status(400).json({ error: 'Missing required enrollment fields.' });
    }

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

// 2. GET: Fetch enrollments belonging ONLY to logged-in user
router.get('/', async (req: Request, res: Response) => {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session || !session.user) {
      return res.status(401).json({ error: 'Unauthorized. Please sign in.' });
    }

    const enrollments = await db
      .collection('enrollments')
      .find({ userId: session.user.id })
      .sort({ createdAt: -1 })
      .toArray();

    return res.status(200).json(enrollments);
  } catch (error) {
    console.error('Error fetching enrollments:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// 3. DELETE: Remove an enrollment by ID
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session || !session.user) {
      return res.status(401).json({ error: 'Unauthorized.' });
    }

    const { id } = req.params;

    const result = await db.collection('enrollments').deleteOne({
      _id: new ObjectId(id),
      userId: session.user.id, // Ensures a user can only delete their own item
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Enrollment not found or unauthorized.' });
    }

    return res.status(200).json({ message: 'Enrollment deleted successfully.' });
  } catch (error) {
    console.error('Error deleting enrollment:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;