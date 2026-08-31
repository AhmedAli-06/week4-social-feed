import express from 'express';
import Post from '../models/Post.js';
import User from '../models/User.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { author } = req.query;
    const filter = author ? { author } : {};
    const posts = await Post.find(filter)
      .populate('author', 'name')
      .populate('comments.author', 'name')
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(posts);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/', auth, async (req, res) => {
  try {
    const content = (req.body.content || '').trim();
    if (!content) return res.status(400).json({ message: 'Post cannot be empty' });
    const post = await Post.create({ author: req.user.id, content });
    await post.populate('author', 'name');
    res.status(201).json(post);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/:id/like', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    const i = post.likes.findIndex((id) => id.equals(req.user.id));
    if (i >= 0) post.likes.splice(i, 1); else post.likes.push(req.user.id);
    await post.save();
    res.json({ likes: post.likes.length, liked: i < 0 });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/:id/comment', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    const text = (req.body.text || '').trim();
    if (!text) return res.status(400).json({ message: 'Comment cannot be empty' });
    post.comments.push({ author: req.user.id, text });
    await post.save();
    await post.populate('comments.author', 'name');
    res.status(201).json(post.comments);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.delete('/:id/comments/:commentId', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    const comment = post.comments.id(req.params.commentId);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });
    const ownComment = comment.author.equals(req.user.id);
    const ownPost = post.author.equals(req.user.id);
    if (!ownComment && !ownPost) return res.status(403).json({ message: 'Not your comment' });
    comment.deleteOne();
    await post.save();
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    if (!post.author.equals(req.user.id)) return res.status(403).json({ message: 'Not your post' });
    await post.deleteOne();
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

export default router;
