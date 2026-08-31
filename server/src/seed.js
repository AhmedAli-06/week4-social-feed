import bcrypt from 'bcryptjs';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Post from './models/Post.js';

export async function seedData() {
  const count = await User.countDocuments();
  if (count > 0) return;

  const hash = await bcrypt.hash('Demo1234!', 10);
  const demo = await User.findOneAndUpdate(
    { email: 'demo@demo.com' },
    { name: 'Demo User', email: 'demo@demo.com', password: hash, bio: 'Just here for the feed.' },
    { upsert: true, new: true }
  );

  const others = await User.insertMany([
    { name: 'Mara Lin', email: 'mara@demo.com', password: hash, bio: 'Photographer.' },
    { name: 'Theo Park', email: 'theo@demo.com', password: hash, bio: 'Builds things.' },
  ]);

  await Post.insertMany([
    { author: demo._id, content: 'First post from the demo account. Say hi in the replies.' },
    { author: others[0]._id, content: 'Morning light on the water. Best hours to shoot, no question.' },
    { author: others[1]._id, content: 'Shipped a small tool today. Feels good to finish.' },
    { author: demo._id, content: 'What are you all building this week?' },
  ]);
  console.log('[seed] Demo user + 3 sample users + 4 posts ready (demo@demo.com / Demo1234!)');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  connectDB().then(() => seedData()).then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
}
