# CivicPulse 🏛️

A comprehensive civic issue reporting and management platform that connects citizens with local authorities to resolve community problems efficiently.

![CivicPulse](https://img.shields.io/badge/CivicPulse-v1.0-blue)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.1.0-green)
![React](https://img.shields.io/badge/React-18-blue)
![License](https://img.shields.io/badge/License-MIT-yellow)

## 🌟 Live Demo

- **Frontend**: [https://civic-pulse-pi-opal.vercel.app](https://civic-pulse-pi-opal.vercel.app)
- **Backend API**: [https://civicpulse-production-6736.up.railway.app](https://civicpulse-production-6736.up.railway.app)

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Usage](#usage)
- [API Documentation](#api-documentation)
- [User Roles](#user-roles)
- [Project Structure](#project-structure)
- [Contributing](#contributing)
- [License](#license)

## 🎯 Overview

CivicPulse is a full-stack web application designed to streamline the process of reporting and resolving civic issues. It provides a complete workflow from issue reporting to resolution with role-based access control, real-time notifications, and image documentation.

### Key Highlights

- **Multi-Role System**: 5 distinct user roles with specific responsibilities
- **Smart Assignment**: Area-based matching and AI-powered recommendations
- **Complete Workflow**: 15+ issue status states for granular tracking
- **Image Documentation**: Cloudinary integration for persistent image storage
- **Real-time Notifications**: Role-based alert system
- **Rating System**: Citizen feedback and performance tracking
- **Responsive Design**: Mobile-first with dark/light theme support

## ✨ Features

### For Citizens
- Report civic issues with detailed descriptions
- Upload multiple images for evidence
- Track issue progress in real-time
- Rate completed work (1-5 stars)
- Receive notifications on status updates

### For Authorities
- Review and verify reported issues
- Assign officers based on area
- Escalate issues when needed
- Monitor overall progress
- View performance analytics

### For Officers
- Review assigned issues
- Assign workers intelligently
- Monitor task completion
- Track worker performance
- Manage deadlines

### For Workers
- View assigned tasks
- Upload completion images
- Update task status
- Track progress
- Receive notifications

### For Admins
- Manage user accounts
- Create officers and workers
- System oversight
- User management

## 🛠 Tech Stack

### Frontend
- **Framework**: React 18 with Vite
- **Language**: JavaScript (ES6+)
- **Styling**: Custom CSS with CSS Variables
- **State Management**: React Hooks
- **Deployment**: Vercel

### Backend
- **Framework**: Spring Boot 4.1.0
- **Language**: Java 17
- **Build Tool**: Maven
- **Database**: MySQL
- **ORM**: Spring Data JPA with Hibernate
- **Security**: Spring Security + JWT
- **Deployment**: Railway

### Infrastructure
- **Frontend Hosting**: Vercel
- **Backend Hosting**: Railway
- **Image Storage**: Cloudinary
- **Database**: MySQL (Railway)
- **Version Control**: GitHub

## 🏗 Architecture

```
┌─────────────────┐
│   Frontend      │
│   (React/Vite)  │
│   Vercel        │
└────────┬────────┘
         │ HTTPS
         ↓
┌─────────────────┐
│   Backend       │
│   (Spring Boot) │
│   Railway       │
└────────┬────────┘
         │
    ┌────┴────┐
    ↓         ↓
┌──────┐  ┌──────┐
│ MySQL │  │Cloud │
│      │  │inary │
└──────┘  └──────┘
```

## 🚀 Installation

### Prerequisites
- Node.js 18+ and npm
- Java 17+
- Maven 3.8+
- MySQL 8.0+
- Cloudinary account (free tier)

### Clone the Repository
```bash
git clone https://github.com/shreyaa-naik/CivicPulse.git
cd CivicPulse
```

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Configure database in `src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/civicpulse
spring.datasource.username=your_mysql_username
spring.datasource.password=your_mysql_password
```

3. Add Cloudinary credentials:
```properties
cloudinary.cloud.name=your_cloud_name
cloudinary.api.key=your_api_key
cloudinary.api.secret=your_api_secret
```

4. Build and run:
```bash
./mvnw spring-boot:run
```

Backend will start on `http://localhost:8080`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Configure API URL in `.env`:
```env
VITE_API_BASE_URL=http://localhost:8080
```

4. Start development server:
```bash
npm run dev
```

Frontend will start on `http://localhost:5173`

## 🔐 Environment Variables

### Backend (application.properties)
```properties
# Database Configuration
spring.datasource.url=jdbc:mysql://${MYSQLHOST}:${MYSQLPORT}/${MYSQLDATABASE}
spring.datasource.username=${MYSQLUSER}
spring.datasource.password=${MYSQLPASSWORD}

# Cloudinary Configuration
cloudinary.cloud.name=${CLOUDINARY_CLOUD_NAME}
cloudinary.api.key=${CLOUDINARY_API_KEY}
cloudinary.api.secret=${CLOUDINARY_API_SECRET}

# Server Port
server.port=${PORT:8080}
```

### Frontend (.env)
```env
VITE_API_BASE_URL=http://localhost:8080
```

## 📖 Usage

### 1. Register as Citizen
- Visit the application
- Click "Register"
- Fill in your details
- Verify email (if enabled)

### 2. Report an Issue
- Log in as Citizen
- Click "Report Issue"
- Fill in issue details
- Upload images
- Submit

### 3. Authority Workflow
- Log in as Authority
- Review reported issues
- Verify and approve
- Assign to Officer
- Monitor progress

### 4. Officer Workflow
- Log in as Officer
- Review assigned issues
- Assign to Worker (area-based)
- Set deadlines
- Track completion

### 5. Worker Workflow
- Log in as Worker
- View assigned tasks
- Complete work
- Upload completion images
- Update status

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/users/me` - Get current user

### Issue Endpoints
- `GET /api/issues` - Get all issues (filtered by role)
- `POST /api/issues` - Create new issue
- `GET /api/issues/{id}` - Get issue by ID
- `PUT /api/issues/{id}/status` - Update issue status
- `PUT /api/issues/{id}/assign-officer` - Assign officer
- `PUT /api/issues/{id}/assign-worker` - Assign worker
- `POST /api/issues/{id}/rate` - Rate completed work

### Upload Endpoints
- `POST /api/uploads` - Upload image to Cloudinary

### Notification Endpoints
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications/{id}/read` - Mark as read

## 👥 User Roles

### CITIZEN
- Report issues
- Upload images
- Track progress
- Rate completed work

### AUTHORITY
- Review issues
- Assign officers
- Escalate problems
- Monitor analytics

### OFFICER
- Review assignments
- Assign workers
- Monitor progress
- Track performance

### WORKER
- View tasks
- Complete work
- Upload images
- Update status

### ADMIN
- Manage users
- Create accounts
- System oversight

## 📁 Project Structure

```
CivicPulse/
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/civicpulse/backend/
│   │   │   │   ├── config/          # Configuration classes
│   │   │   │   ├── controller/      # REST controllers
│   │   │   │   ├── dto/            # Data transfer objects
│   │   │   │   ├── entity/          # JPA entities
│   │   │   │   ├── repository/      # JPA repositories
│   │   │   │   ├── security/        # Security configuration
│   │   │   │   └── service/         # Business logic
│   │   │   └── resources/
│   │   │       └── application.properties
│   │   └── test/
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── dashboard/          # Role-specific dashboards
│   │   │   └── ui/                 # Reusable UI components
│   │   ├── pages/                   # Page components
│   │   ├── config/                  # Configuration files
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env
│   └── package.json
└── README.md
```

## 🔧 Development

### Running Tests
```bash
# Backend tests
cd backend
./mvnw test

# Frontend tests
cd frontend
npm test
```

### Building for Production
```bash
# Backend
cd backend
./mvnw clean package

# Frontend
cd frontend
npm run build
```

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👨‍💻 Author

**Shreyaa Naik**

## 🙏 Acknowledgments

- Spring Boot team for the amazing framework
- React team for the excellent UI library
- Cloudinary for image storage solution
- Railway and Vercel for hosting services

## 📞 Support

For support, email support@civicpulse.com or open an issue in the repository.

## 🔗 Links

- [Live Demo](https://civic-pulse-pi-opal.vercel.app)
- [Backend API](https://civicpulse-production-6736.up.railway.app)
- [GitHub Repository](https://github.com/shreyaa-naik/CivicPulse)

---

Made with ❤️ by CivicPulse Team
