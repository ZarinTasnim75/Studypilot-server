import { Router } from 'express';
import { db, auth } from '../lib/auth.js';
import { fromNodeHeaders } from 'better-auth/node';
const router = Router();
// PATCH /api/users/profile
router.patch('/profile', async (req, res) => {
    try {
        const session = await auth.api.getSession({
            headers: fromNodeHeaders(req.headers),
        });
        if (!session || !session.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        const { name, institute } = req.body;
        // Better Auth stores user accounts in the 'user' collection
        await db.collection('user').updateOne({ email: session.user.email }, {
            $set: {
                name,
                institute,
                updatedAt: new Date(),
            },
        });
        return res.status(200).json({ message: 'Profile updated successfully' });
    }
    catch (error) {
        console.error('Error updating profile:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});
export default router;
