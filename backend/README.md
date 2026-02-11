# Thumbnail Generator Backend

Backend API for AI-powered YouTube thumbnail generator using Node.js, Express, MongoDB, and Hugging Face AI.

## 🚀 Features

- **User Authentication**: JWT-based registration and login
- **AI Thumbnail Generation**: Automatic thumbnail creation using Hugging Face Stable Diffusion
- **Thumbnail Management**: CRUD operations for user thumbnails
- **Image Storage**: Local file storage for generated thumbnails
- **User Statistics**: Track thumbnail generation and usage

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v14 or higher)
- **MongoDB** (v4.4 or higher)
- **npm** or **yarn**

## 🛠️ Installation

### Step 1: Clone and Navigate
```bash
cd backend
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Setup Environment Variables

Create a `.env` file in the backend directory:
```bash
cp .env.example .env
```

Edit `.env` file with your configuration:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/thumbnail-generator
JWT_SECRET=your-super-secret-jwt-key-here
HUGGINGFACE_API_KEY=your-huggingface-api-key
FRONTEND_URL=http://localhost:5173
```

### Step 4: Get Hugging Face API Key (FREE)

1. Go to [https://huggingface.co/](https://huggingface.co/)
2. Sign up for a free account
3. Go to Settings → Access Tokens
4. Create a new token with "read" access
5. Copy the token and paste it in your `.env` file as `HUGGINGFACE_API_KEY`

### Step 5: Setup MongoDB

**Option A: Local MongoDB**
```bash
# Install MongoDB locally
# Ubuntu/Debian
sudo apt-get install mongodb

# macOS
brew install mongodb-community

# Start MongoDB
sudo service mongodb start  # Linux
brew services start mongodb-community  # macOS
```

**Option B: MongoDB Atlas (Cloud - FREE)**
1. Go to [https://www.mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account
3. Create a new cluster (Free tier M0)
4. Get your connection string
5. Update `MONGODB_URI` in `.env`:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/thumbnail-generator
```

### Step 6: Create Required Directories
```bash
mkdir uploads
```

## 🎯 Running the Server

### Development Mode (with auto-restart)
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start on `http://localhost:5000`

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Thumbnails
- `POST /api/thumbnails/generate` - Generate new thumbnail (requires auth)
- `GET /api/thumbnails` - Get all user thumbnails (requires auth)
- `GET /api/thumbnails/:id` - Get single thumbnail (requires auth)
- `PUT /api/thumbnails/:id` - Update thumbnail (requires auth)
- `DELETE /api/thumbnails/:id` - Delete thumbnail (requires auth)
- `PATCH /api/thumbnails/:id/publish` - Toggle publish status (requires auth)

### Users
- `GET /api/users/profile` - Get user profile (requires auth)
- `PUT /api/users/profile` - Update user profile (requires auth)
- `GET /api/users/stats` - Get user statistics (requires auth)

## 🔑 API Usage Examples

### Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Generate Thumbnail
```bash
curl -X POST http://localhost:5000/api/thumbnails/generate \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "How to Code in JavaScript",
    "userPrompt": "Colorful coding theme",
    "aspectRatio": "16:9",
    "style": "Bold & Graphic",
    "colorScheme": "Vibrant"
  }'
```

## 🔗 Frontend Integration

### 1. Install Axios in Frontend
```bash
cd ../frontend
npm install axios
```

### 2. Create API Service File

Create `src/services/api.js`:
```javascript
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me')
};

// Thumbnail APIs
export const thumbnailAPI = {
  generate: (data) => api.post('/thumbnails/generate', data),
  getAll: () => api.get('/thumbnails'),
  getById: (id) => api.get(`/thumbnails/${id}`),
  update: (id, data) => api.put(`/thumbnails/${id}`, data),
  delete: (id) => api.delete(`/thumbnails/${id}`),
  togglePublish: (id) => api.patch(`/thumbnails/${id}/publish`)
};

// User APIs
export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  getStats: () => api.get('/users/stats')
};

export default api;
```

### 3. Update Login Component

In your `Login.jsx`, update the `handleSubmit`:
```javascript
import { authAPI } from '../services/api';

const handleSubmit = async (e) => {
  e.preventDefault();
  
  try {
    if (state === "login") {
      const response = await authAPI.login({
        email: formData.email,
        password: formData.password
      });
      
      // Save token
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      
      alert('Login successful!');
      // Redirect to dashboard
      window.location.href = '/genrate';
    } else {
      const response = await authAPI.register({
        name: formData.name,
        email: formData.email,
        password: formData.password
      });
      
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      
      alert('Registration successful!');
      window.location.href = '/genrate';
    }
  } catch (error) {
    alert(error.response?.data?.message || 'An error occurred');
  }
};
```

### 4. Update Generate Component

In your `Genrate.jsx`, update the `handleGenerate`:
```javascript
import { thumbnailAPI } from '../services/api';

const handleGenerate = async () => {
  if (!title.trim()) {
    alert("Please enter a title!");
    return;
  }
  
  setLoading(true);
  
  try {
    const response = await thumbnailAPI.generate({
      title: title.trim(),
      userPrompt: additionalDetails.trim(),
      aspectRatio,
      style,
      colorScheme
    });
    
    setThumbnail(response.data.thumbnail);
    alert('Thumbnail generated successfully!');
  } catch (error) {
    alert(error.response?.data?.message || 'Failed to generate thumbnail');
  } finally {
    setLoading(false);
  }
};
```

### 5. Update MyGeneration Component

In your `MyGenration.jsx`, fetch real thumbnails:
```javascript
import { thumbnailAPI } from '../services/api';

useEffect(() => {
  const fetchThumbnails = async () => {
    try {
      setLoading(true);
      const response = await thumbnailAPI.getAll();
      setThumbnails(response.data.thumbnails);
    } catch (error) {
      console.error('Error fetching thumbnails:', error);
      alert('Failed to load thumbnails');
    } finally {
      setLoading(false);
    }
  };
  
  fetchThumbnails();
}, []);

const handleDelete = async (id) => {
  if (window.confirm("Are you sure you want to delete this thumbnail?")) {
    try {
      await thumbnailAPI.delete(id);
      setThumbnails(prev => prev.filter(thumb => thumb._id !== id));
      alert('Deleted successfully!');
    } catch (error) {
      alert('Failed to delete thumbnail');
    }
  }
};

const togglePublish = async (id) => {
  try {
    const response = await thumbnailAPI.togglePublish(id);
    setThumbnails(prev => prev.map(thumb => 
      thumb._id === id ? response.data.thumbnail : thumb
    ));
    alert(response.data.message);
  } catch (error) {
    alert('Failed to update status');
  }
};
```

## 📁 Project Structure

```
backend/
├── models/
│   ├── User.js          # User model
│   └── Thumbnail.js     # Thumbnail model
├── routes/
│   ├── auth.js          # Authentication routes
│   ├── thumbnails.js    # Thumbnail CRUD routes
│   └── users.js         # User profile routes
├── uploads/             # Generated thumbnails storage
├── .env                 # Environment variables
├── .env.example         # Environment template
├── .gitignore          # Git ignore file
├── package.json        # Dependencies
├── server.js           # Main server file
└── README.md           # This file
```

## 🔒 Security Notes

- Always use strong `JWT_SECRET` in production
- Never commit `.env` file to git
- Keep your Hugging Face API key private
- Use HTTPS in production
- Implement rate limiting for production

## 🐛 Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running: `sudo service mongodb status`
- Check connection string in `.env`
- For Atlas, check IP whitelist and credentials

### Hugging Face API Error
- Verify API key is correct
- Check API usage limits
- Ensure you have internet connection
- The free tier has rate limits

### Port Already in Use
```bash
# Find process using port 5000
lsof -i :5000

# Kill the process
kill -9 <PID>
```

## 📝 License

MIT

## 👨‍💻 Support

For issues and questions, please create an issue in the repository.
