# Dealer CRM + Lead Management System

A comprehensive CRM system for managing dealers, leads, orders, and payments. Built with React, Node.js, and MongoDB.

## 🎯 Features

### Authentication & Security
- JWT-based authentication
- Role-based access control (Admin, Dealer, Sales Team)
- Secure password hashing with bcrypt

### Dealer Management
- Create, edit, delete dealers
- Dealer profile with assigned area
- Dealer verification system
- Performance tracking metrics

### Lead Management
- Lead capture and tracking
- Area-based automatic dealer assignment
- Lead status: New, Contacted, Converted, Lost
- Lead priority management
- Notes and interaction history

### Order Management
- Create and manage orders
- Link orders to leads and dealers
- Order status tracking (Pending, Confirmed, Processing, Shipped, Delivered)
- Itemized order products with quantity and pricing

### Payment System
- Payment recording and tracking
- Auto-ledger updates
- Payment method support (Cash, Card, Online, Bank Transfer, UPI, EMI)
- Payment summary and analytics

### Support Tickets
- Ticket creation and management
- Status tracking (Open, In Progress, On Hold, Resolved, Closed)
- Priority levels (Low, Medium, High, Urgent)
- Message threading

### Analytics & Dashboards
- **Admin Dashboard**: Total leads, conversion rate, revenue, dealer performance
- **Dealer Dashboard**: Assigned leads, sales performance, order history
- **Sales Dashboard**: Lead management, order tracking, performance metrics

### WhatsApp Integration (Mock)
- Lead notifications
- Payment reminders
- Promotional broadcasts

## 🛠 Tech Stack

### Frontend
- React 18 with Vite
- Tailwind CSS for styling
- Framer Motion for animations
- React Router for navigation
- Axios for API calls

### Backend
- Node.js with Express
- MongoDB with Mongoose
- JWT for authentication
- bcrypt for password hashing

## 📋 Prerequisites

- Node.js >= 18.0.0
- MongoDB >= 6.0
- npm or yarn

## 🚀 Installation

### 1. Clone the repository
```bash
git clone <repository-url>
cd dealer-crm
```

### 2. Backend Setup
```bash
cd server
npm install
```

Create a `.env` file in the `server` directory:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/dealer_crm
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d
```

### 3. Frontend Setup
```bash
cd client
npm install
```

Create a `.env` file in the `client` directory:
```env
VITE_API_URL=http://localhost:5000/api
```

## 🗄️ Database Seeding

Run the seed script to populate sample data:
```bash
cd server
npm run seed
```

This creates:
- 3 users (Admin, Dealer, Sales)
- 5 dealers
- 20 leads
- 10 orders
- 8 payments
- 5 support tickets

## 🏃 Running the Application

### Development Mode

**Backend:**
```bash
cd server
npm run dev
```
Server runs on `http://localhost:5000`

**Frontend:**
```bash
cd client
npm run dev
```
Frontend runs on `http://localhost:5173`

### Production Build

**Backend:**
```bash
cd server
npm start
```

**Frontend:**
```bash
cd client
npm run build
npm run preview
```

## 👤 Default Login Credentials

After seeding the database:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@example.com | password |
| Dealer | dealer@example.com | password |
| Sales | sales@example.com | password |

## 📁 Project Structure

```
dealer-crm/
├── client/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   └── ui/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   └── App.jsx
│   ├── index.html
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   └── scripts/
│   │       └── seed.js
│   └── package.json
└── README.md
```

## 🎨 UI Components

- **Card**: Reusable card component with hover effects
- **Navbar**: Responsive navigation with role-based links
- **Sidebar**: Role-specific menu navigation
- **StatusBadge**: Color-coded status indicators
- **SearchInput**: Search input with icon
- **Pagination**: Full pagination controls

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile
- `POST /api/auth/logout` - Logout

### Dealers
- `GET /api/dealers` - List all dealers
- `POST /api/dealers` - Create dealer
- `GET /api/dealers/:id` - Get dealer details
- `PUT /api/dealers/:id` - Update dealer
- `DELETE /api/dealers/:id` - Delete dealer

### Leads
- `GET /api/leads` - List all leads
- `POST /api/leads` - Create lead
- `GET /api/leads/:id` - Get lead details
- `PUT /api/leads/:id` - Update lead
- `DELETE /api/leads/:id` - Delete lead

### Orders
- `GET /api/orders` - List all orders
- `POST /api/orders` - Create order
- `PUT /api/orders/:id/status` - Update order status

### Payments
- `GET /api/payments` - List all payments
- `POST /api/payments` - Record payment

### Tickets
- `GET /api/tickets` - List all tickets
- `POST /api/tickets` - Create ticket
- `POST /api/tickets/:id/assign` - Assign ticket (Admin only)

### Dashboard
- `GET /api/dashboard/admin` - Admin dashboard stats
- `GET /api/dashboard/dealer` - Dealer dashboard stats
- `GET /api/dashboard/sales` - Sales dashboard stats

## 🧪 Testing

1. Ensure MongoDB is running
2. Run the seed script: `cd server && npm run seed`
3. Start backend: `cd server && npm run dev`
4. Start frontend: `cd client && npm run dev`
5. Login with default credentials

## 📝 Business Logic

1. **Lead Assignment**: Leads are automatically assigned to dealers based on area match
2. **One Lead → One Dealer**: Each lead can only be assigned to one dealer
3. **Dealer Access**: Dealers can only view data assigned to them
4. **Admin Access**: Admin has full access to all data
5. **Payment Ledger**: Payments automatically update the dealer ledger balance

## 🔒 Security Notes

- Change `JWT_SECRET` in production to a strong, unique secret
- Use environment-specific MongoDB URIs
- Implement HTTPS in production
- Add rate limiting for production use

## 📄 License

MIT License

## 👥 Author

Built by Om Sagar for Techfanatics Equipment Limited
