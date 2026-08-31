import express from 'express';
import User from '../models/User.js';
import Post from '../models/Post.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', auth, async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    const filter = q
      ? { $or: [{ name: { $regex: q, $options: 'i' } }, { bio: { $regex: q, $options: 'i' } }] }
      : {};
    const users = await User.find(filter)
      .select('name bio followers')
      .sort({ createdAt: 1 })
      .limit(50);
    res.json(users.map((u) => ({
      _id: u._id,
      name: u.name,
      bio: u.bio,
      followers: (u.followers || []).length,
      isFollowing: (u.followers || []).some((id) => id.equals(req.user.id)),
    })));
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.put('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const name = (req.body.name || '').trim();
    if (name) user.name = name;
    if (req.body.bio !== undefined) user.bio = (req.body.bio || '').trim().slice(0, 200);
    await user.save();
    res.json({ user });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/:id/follow', auth, async (req, res) => {
  try {
    if (req.params.id === String(req.user.id)) return res.status(400).json({ message: 'Cannot follow yourself' });
    const me = await User.findById(req.user.id);
    const target = await User.findById(req.params.id);
    if (!target) return res.status(404).json({ message: 'User not found' });
    const i = me.following.findIndex((id) => id.equals(target._id));
    if (i >= 0) { me.following.splice(i, 1); target.followers.pull(me._id); }
    else { me.following.push(target._id); target.followers.push(me._id); }
    await me.save(); await target.save();
    res.json({ following: me.following.length, isFollowing: i < 0 });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

export default router;
