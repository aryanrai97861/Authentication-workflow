# Lead Management System

A full-stack web application for managing leads with authentication, CRUD operations, pagination, and filtering capabilities.

## Features

### Authentication
- User registration and login
- JWT authentication with httpOnly cookies
- Password hashing with bcrypt
- Protected routes and API endpoints

### Lead Management
- Complete CRUD operations for leads
- Server-side pagination
- Advanced filtering with multiple operators
- Data grid with AG Grid
- Lead status tracking and scoring

### Technical Features
- RESTful API with proper HTTP status codes
- Responsive design for desktop and mobile
- Real-time data updates
- Form validation and error handling

## Tech Stack

### Frontend
- **React** - UI framework
- **React Router** - Client-side routing
- **AG Grid** - Data grid component
- **Axios** - HTTP client
- **Tailwind CSS** - Styling (via CDN)

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing

## Project Structure

```
lead-management-system/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   └── Lead.js
│   ├── routes/
│   │   ├── auth.js
│   │   └── leads.js
│   ├── middleware/
│   │   └── auth.js
│   ├── server.js
│   ├── package.json
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   ├── auth.js
│   │   │   └── leads.js
│   │   ├── components/
│   │   │   ├── Navbar.js
│   │   │   └── ProtectedRoute.js
│   │   ├── context/
│   │   │   └── AuthContext.js
│   │   ├── pages/
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── LeadsList.js
│   │   │   └── LeadForm.js
│   │   ├── App.js
│   │   └── index.js
│   ├── package.json
│   └── .env
├── setup.md
├── DEPLOYMENT.md
├── README.md
└── todo.md
```

## Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd lead-management-system
   ```

2. **Set up the backend**
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Edit .env with your configuration
   npm start
   ```

3. **Set up the frontend**
   ```bash
   cd ../frontend
   npm install
   cp .env.example .env
   # Edit .env with your API URL
   npm start
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## API Documentation

### Authentication Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| POST | `/api/auth/logout` | Logout user |
| GET | `/api/auth/me` | Get current user |

### Lead Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/leads` | Get leads with pagination/filters |
| GET | `/api/leads/:id` | Get single lead |
| POST | `/api/leads` | Create new lead |
| PUT | `/api/leads/:id` | Update lead |
| DELETE | `/api/leads/:id` | Delete lead |

### Lead Model

```javascript
{
  first_name: String,
  last_name: String,
  email: String (unique),
  phone: String,
  company: String,
  city: String,
  state: String,
  source: Enum ['website', 'facebook_ads', 'google_ads', 'referral', 'events', 'other'],
  status: Enum ['new', 'contacted', 'qualified', 'lost', 'won'],
  score: Number (0-100),
  lead_value: Number,
  last_activity_at: Date,
  is_qualified: Boolean,
  created_by: ObjectId,
  createdAt: Date,
  updatedAt: Date
}
```

### Filtering

The API supports advanced filtering with the following operators:

- **String fields** (email, company, city): `equals`, `contains`
- **Enum fields** (status, source): `equals`, `in`
- **Number fields** (score, lead_value): `equals`, `gt`, `lt`, `between`
- **Date fields** (created_at, last_activity_at): `on`, `before`, `after`, `between`
- **Boolean fields** (is_qualified): `equals`

Example filter query:
```javascript
{
  "status": { "operator": "in", "value": ["new", "contacted"] },
  "score": { "operator": "gt", "value": 50 },
  "company": { "operator": "contains", "value": "tech" }
}
```

## Setup and Deployment

- **Local Setup**: See [setup.md](./setup.md) for detailed local development setup
- **Production Deployment**: See [DEPLOYMENT.md](./DEPLOYMENT.md) for production deployment guide

## Environment Variables

### Backend (.env)
```env
PORT=5000
NODE_ENV=development
JWT_SECRET=your_jwt_secret_key
MONGODB_URI=mongodb://localhost:27017/lead_management
```

### Frontend (.env)
```env
REACT_APP_API_URL=http://localhost:5000/api 
```

## Testing

### Manual Testing Checklist

#### Authentication
- [ ] User can register with valid data
- [ ] User cannot register with existing email
- [ ] User can login with correct credentials
- [ ] User cannot login with incorrect credentials
- [ ] User can logout successfully
- [ ] Protected routes redirect to login when not authenticated

#### Lead Management
- [ ] User can view leads list with pagination
- [ ] User can create new lead with all required fields
- [ ] User can edit existing lead
- [ ] User can delete lead with confirmation
- [ ] Filtering works for all supported fields and operators
- [ ] Pagination works correctly
- [ ] Data grid displays all lead information properly

#### UI/UX
- [ ] Application is responsive on mobile devices
- [ ] Forms show validation errors appropriately
- [ ] Loading states are displayed during API calls
- [ ] Success/error messages are shown for user actions

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

If you encounter any issues or have questions:
1. Check the [setup.md](./setup.md) and [DEPLOYMENT.md](./DEPLOYMENT.md) guides
2. Review the troubleshooting sections
3. Check existing issues in the repository
4. Create a new issue with detailed information about the problem

## Acknowledgments

- Built with Create React App
- Uses AG Grid for data tables
- Authentication pattern inspired by industry best practices
- UI components styled with Tailwind CSS

