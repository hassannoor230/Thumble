// In-memory user storage for offline mode
const bcrypt = require('bcryptjs');

// In-memory storage
let users = [
  {
    id: 'hassannoor2309@gmail.com',
    name: 'Hassan',
    email: 'hassannoor2309@gmail.com',
    password: '$2a$10$uR79RWfVMfGLup1KvxD7Ye5vwwotwQMP6kXJI2/cFrj0i0ftgDPXC', // Hassan@12345
    plan: 'enterprise',
    thumbnailsGenerated: 100,
    monthlyGeneratedCount: 100,
  }
];

let thumbnails = [];

// Generate JWT Token
const generateToken = (userId, email) => {
  return jwt.sign(
    { userId, email },
    process.env.JWT_SECRET || 'your-secret-key-change-in-production',
    { expiresIn: '30d' }
  );
};

// Register user in memory
const registerUser = async (name, email, password) => {
  // Check if user exists
  if (users.find(u => u.email === email)) {
    throw new Error('User already exists with this email');
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create user
  const user = {
    id: email,
    name,
    email,
    password: hashedPassword,
    plan: 'free',
    thumbnailsGenerated: 0,
    monthlyGeneratedCount: 0,
  };

  users.push(user);
  return user;
};

// Login user in memory
const loginUser = async (email, password) => {
  const user = users.find(u => u.email === email);
  if (!user) {
    throw new Error('Invalid email or password');
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new Error('Invalid email or password');
  }

  return user;
};

// Get user by email
const getUserByEmail = (email) => {
  return users.find(u => u.email === email);
};

// Update user
const updateUser = (email, updates) => {
  const index = users.findIndex(u => u.email === email);
  if (index === -1) return null;
  
  users[index] = { ...users[index], ...updates };
  return users[index];
};

// Save thumbnail
const saveThumbnail = (email, thumbnailData) => {
  const thumbnail = {
    id: Date.now().toString(),
    email,
    ...thumbnailData,
    createdAt: new Date(),
  };
  thumbnails.push(thumbnail);
  return thumbnail;
};

// Get user thumbnails
const getUserThumbnails = (email) => {
  return thumbnails.filter(t => t.email === email);
};

// Delete thumbnail
const deleteThumbnail = (email, thumbnailId) => {
  const index = thumbnails.findIndex(t => t.id === thumbnailId && t.email === email);
  if (index === -1) return false;
  
  thumbnails.splice(index, 1);
  return true;
};

module.exports = {
  generateToken,
  registerUser,
  loginUser,
  getUserByEmail,
  updateUser,
  saveThumbnail,
  getUserThumbnails,
  deleteThumbnail,
};
