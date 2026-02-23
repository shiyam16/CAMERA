# Camera Rental Management System

A comprehensive Camera rental management system with separate admin and user interfaces.

## Features

### Admin Features
- Dashboard with statistics and analytics
- View all orders from all users with date/time
- Manage equipment inventory
- User management
- Order status updates

### User Features
- Browse equipment catalog with search and filters
- Add items to wishlist
- Place rental orders
- View own orders only
- Profile page with wishlist display

## Tech Stack
- **Frontend**: HTML5, Tailwind CSS, JavaScript
- **Storage**: LocalStorage (for demo purposes)
- **Theme**: Orange and white color scheme

## Getting Started

1. Open `index.html` in your browser
2. Use demo credentials:
   - **Admin**: username: `admin`, password: `admin123`
   - **User**: Register a new account

## Project Structure
```
Camerarental/
├── index.html              # Landing page
├── login.html              # Login page
├── register.html           # Registration page
├── admin/
│   ├── dashboard.html      # Admin dashboard
│   ├── orders.html         # All orders management
│   ├── equipment.html      # Equipment management
│   └── users.html          # User management
├── user/
│   ├── dashboard.html      # User dashboard
│   ├── equipment.html      # Equipment catalog
│   ├── orders.html         # User's orders
│   ├── wishlist.html       # Wishlist page
│   └── profile.html        # User profile
├── js/
│   ├── auth.js             # Authentication logic
│   ├── data.js             # Data management
│   └── components.js       # Reusable components
└── css/
    └── styles.css          # Custom styles
```

## Key Features Implemented

✅ Role-based authentication (Admin/User)
✅ Admin can view all orders with user details
✅ Users can only see their own orders
✅ Wishlist functionality with heart icon
✅ Wishlist visible in user profile
✅ Orders placed by users appear in admin orders page
✅ Orange and white theme throughout
✅ Responsive design
✅ Smooth animations and transitions

## Pages Count
- **Admin Pages**: 4 (Dashboard, Orders, Equipment, Users)
- **User Pages**: 5 (Dashboard, Equipment, Orders, Wishlist, Profile)
- **Auth Pages**: 2 (Login, Register)
- **Total**: 12 pages

## Notes
- Data is stored in browser localStorage for demonstration
- In production, replace with backend API and database
- All features are fully functional in the frontend
