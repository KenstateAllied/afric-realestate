# Hozn - Real Estate 🏡🚀

![GitHub repo size](https://img.shields.io/github/repo-size/AHMAD-JX/Hozn-RealEstate-Fullstack?style=for-the-badge)
![GitHub stars](https://img.shields.io/github/stars/AHMAD-JX/Hozn-RealEstate-Fullstack?style=for-the-badge)
![GitHub forks](https://img.shields.io/github/forks/AHMAD-JX/Hozn-RealEstate-Fullstack?style=for-the-badge)
![GitHub license](https://img.shields.io/github/license/AHMAD-JX/Hozn-RealEstate-Fullstack?style=for-the-badge)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![Sequelize](https://img.shields.io/badge/Sequelize-52B0E7?style=for-the-badge&logo=sequelize&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-336791?style=for-the-badge&logo=postgresql&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Sass](https://img.shields.io/badge/Sass-CC6699?style=for-the-badge&logo=sass&logoColor=white)
![Git](https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white)
![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)


## 🌟 Overview
**Hozn - Real Estate** is a **Full-Stack** real estate website built with **React, Next.js, TypeScript**, and a **Node.js (Express) backend**. The platform allows users to browse, list, and manage properties seamlessly.

## 🎯 Features
- 🔥 **Modern UI/UX** with smooth animations
- 🏠 **Property listing & management**
- 🏠 **BUY & Sell Property listing **
- 🔒 **User authentication** (Signup/Login)
- 📊 **Admin Dashboard** for managing users & listings
- 📡 **Backend API** built with Express & Sequelize
- 🎨 **Fully Responsive** on all devices

  ### Backend:
- **Authentication & Authorization** (JWT-based login/signup)
- **Profile Management** (Edit user details)
- **Real Estate Listings** (Add, update, delete properties)
- **Buying & Selling API**
- **Database Management with PostgreSQL & Sequelize**
  

## 📸 Screenshots
### 🏠 Home Page
![Home](https://github.com/AHMAD-JX/Hozn-RealEstate-Fullstack/blob/eedce2626f82448aa5611f945dbc5778ddcef4eb/public/assets/images/assets/1.png)

### 🏡 Property Listing
![Properties](https://github.com/AHMAD-JX/Hozn-RealEstate-Fullstack/blob/eedce2626f82448aa5611f945dbc5778ddcef4eb/public/assets/images/assets/2.png)

### 🛠️ Dashboard
![Dashboard](https://github.com/AHMAD-JX/Hozn-RealEstate-Fullstack/blob/eedce2626f82448aa5611f945dbc5778ddcef4eb/public/assets/images/assets/3.png)

## 🛠️ Tech Stack

### 🌐 Frontend
- **React.js** (Framework: Next.js)
- **TypeScript**
- **Tailwind CSS & CSS** (for styling)
- **SCSS**
- **Framer Motion** (for animations)
- **Three.js**
- **Axios** (for API calls)

### 🖥️ Backend (real-estate-backend)
- **Node.js** (Runtime)
- **Express.js** (Framework)
- **Sequelize** (ORM for PostgreSQL/MySQL)
- **JWT (JSON Web Token)** (for authentication)
- **bcrypt.js** (for password hashing)
- **Multer** (for handling file uploads)

## 📂 Project Structure
```
Hozn-RealEstate-Fullstack/Hozn-RealEstate
├── Hozn-RealEstate/  # React + Next.js frontend
│   ├── .next/
│   ├── node_modules/
│   ├── public/
│   └── src/
|       ├── app/
│       ├── components/
│       ├── data/
|       ├── hooks/
│       ├── layouts/
│       ├── models/
│       ├── redux/
│       ├── styles/
│       ├── types/
│       └── utils/
│
├── real-estate-backend/  # Node.js Express.js backend
│   ├── config/
│   ├── migrations/
│   ├── models/
│   ├── node_modules/
│   ├── seeders/
│   └── src/
|       ├── config/
│       ├── controllers/
│       ├── middleware/
|       ├── models/
│       ├── routes/
│       ├── models/
│       ├── app.ts
│       ├── custom.d.ts
│       └── server.ts
│
└── README.md

```
## ⚙️ Installation & Setup

### 1️⃣ Install Node.js and npm
Ensure you have **Node.js** and **npm** installed. If not, install it from:
👉 [Download Node.js](https://nodejs.org/)

Check installation:
```sh
node -v
npm -v
```

### 2️⃣ Install PostgreSQL Database
Download and install **PostgreSQL**:
👉 [Download PostgreSQL](https://www.postgresql.org/download/)

After installation, create a new database:
```sh
psql -U postgres
CREATE DATABASE real-estate-backend;
```

### 3️⃣ Clone the Repository
```sh
git clone https://github.com/AHMAD-JX/Hozn-RealEstate-Fullstack.git
cd Hozn-RealEstate-Fullstack
```

### 2️⃣ Install dependencies:
```sh
# Install frontend dependencies
cd client
npm install

# Install JWT authentication backend dependencies
cd ../real-estate-backend
npm install

# Install Prisma API dependencies
cd ../server
npm install
```

### 3️⃣ Setup environment variables:
**Frontend (`client/.env.local`):**
```
NEXT_PUBLIC_API_BASE_URL=http://localhost:3002
NEXT_PUBLIC_AUTH_API_BASE_URL=http://localhost:5000/api/auth
```

**Prisma API (`server/.env`):**
```
DATABASE_URL=postgres://postgres:your_postgres_password@127.0.0.1:5432/DATABASE
JWT_SECRET=use_the_same_random_secret_as_the_auth_backend
```
**JWT authentication backend (`real-estate-backend/.env`):**
Copy `real-estate-backend/.env.example`, then configure:
```
PORT=5000
DATABASE_URL=postgres://postgres:your_postgres_password@127.0.0.1:5432/estate
JWT_SECRET=use_the_same_random_secret_as_the_prisma_api
MANAGER_SIGNUP_CODE=your_private_manager_invite_code
```
Keep the Prisma properties database and the Sequelize auth database separate.
The Prisma database must have PostGIS installed and its Prisma migration applied.
Use the same randomly generated `JWT_SECRET` (at least 32 characters) in both
backend `.env` files. Set a private manager invite code to allow manager
registrations. Run `npm run db:migrate` from `real-estate-backend` to add the
role column before starting authentication. Do not commit `.env` files.

### 4️⃣ Run the project:
Run each service in a separate terminal, starting from the repository root.

```sh
cd real-estate-backend
npm run db:migrate
npm run dev
```

```sh
cd server
npm run dev
```

```sh
cd client
npm run dev
```
## 🛠️ API Endpoints

| Method | Endpoint            | Description                 |
|--------|---------------------|-----------------------------|
| POST   | /api/auth/signup    | User Signup                |
| POST   | /api/auth/login     | User Login                 |
| GET    | /api/auth/me        | Get the authenticated user |
| GET    | /api/profile        | Get User Profile           |
| PUT    | /api/profile/edit   | Edit User Profile          |
| POST   | /api/property/add   | Add New Property           |
| GET    | /api/property/list  | List Properties            |
| POST   | /api/property/buy   | Buy Property               |
| DELETE | /api/property/sell  | Sell Property              |

#### 📌 Example API Request (Add Property):
```sh
curl -X POST "http://localhost:5000/api/properties" \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer YOUR_TOKEN" \
     -d '{"title":"Luxury Villa", "price":250000, "location":"Cairo", "description":"Spacious 3-bedroom villa"}'

```


## 📡 API Endpoints

### 🏠 Authentication (Auth Routes)
| Method | Endpoint       | Description           |
|--------|---------------|-----------------------|
| POST   | /api/auth/signup | Register a new user |
| POST   | /api/auth/login  | Authenticate user   |
| GET    | /api/auth/me     | Get the current user |

### 📄 Profile Routes
| Method | Endpoint     | Description                |
|--------|-------------|----------------------------|
| GET    | /profile    | Fetch user profile        |
| PUT    | /profile    | Update user profile       |

### 🏠 Properties Routes
| Method | Endpoint        | Description                |
|--------|----------------|----------------------------|
| GET    | /properties    | Fetch all properties      |
| POST   | /properties    | Add a new property        |
| PUT    | /properties/:id| Update property details   |
| DELETE | /properties/:id| Delete a property        |

---

## 💡 Example API Request (Update Profile)
```js
fetch('http://localhost:5000/api/profile', {
    method: 'PUT',
    headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer YOUR_TOKEN`
    },
    body: JSON.stringify({
        firstName: "John",
        lastName: "Doe",
        phoneNumber: "123456789",
        about: "Real estate expert."
    })
})
.then(res => res.json())
.then(data => console.log(data))
.catch(err => console.error(err));
```

---

## ✨ Contributing
Feel free to fork the repository and create a pull request! 😊

## 📜 License
This project is licensed under the **MIT License**.

🚀 **HOZN - Real Estate** | Built with ❤️ by [AHMAD-JX](https://github.com/AHMAD-JX)


