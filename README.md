# Nexora India — MERN Website

A full-featured MERN (MongoDB, Express, React, Node.js) website for **Nexora India** — a premier IT services, custom software, and digital solutions company.

## 🚀 Quick Start

### Prerequisites
- Node.js 20+ and npm
- A running MongoDB instance

### 1. Install Dependencies

```bash
npm install
```

Run all commands from the repository root. Dependencies install in `client/node_modules` and `server/node_modules`.

### 2. Configure MongoDB

Copy `server/.env.example` to `server/.env` if it doesn't already exist. Set `MONGO_URI` to your local or Atlas database. For development, use `NODE_ENV=development` and `PORT=5000` so Vite can proxy API requests to the server.

### 3. Start Development

```bash
npm run dev
```

Open **http://localhost:3000**. The command starts both Vite and Express.

For a fresh development database, `npm run seed` adds sample data. It replaces any existing services and projects in the configured database.

### Run the Built Site

```bash
npm run build
npm start
```

Express serves the built site and API together. For a local run, open **http://localhost:5000** or use the port set in `server/.env`.

---

## 📁 Project Structure

```
nexoraindia/
├── client/                  # React + Vite frontend
│   ├── public/
│   │   └── logo.jpg         # Nexora India logo
│   ├── src/
│   │   ├── api/api.js       # Axios API helpers
│   │   ├── components/      # Reusable components
│   │   │   ├── Navbar.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── ServiceCard.jsx
│   │   │   ├── ProductCard.jsx
│   │   │   └── ScrollToTop.jsx
│   │   ├── context/
│   │   │   └── CartContext.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Services.jsx
│   │   │   ├── ServiceDetail.jsx
│   │   │   ├── Products.jsx
│   │   │   ├── ProductDetail.jsx
│   │   │   ├── Cart.jsx
│   │   │   ├── Checkout.jsx
│   │   │   ├── About.jsx
│   │   │   └── Contact.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
└── server/                  # Express + MongoDB backend
    ├── models/
    │   ├── Product.js
    │   ├── Service.js
    │   ├── Order.js
    │   └── Contact.js
    ├── routes/
    │   ├── products.js
    │   ├── services.js
    │   ├── orders.js
    │   └── contact.js
    ├── seed/
    │   └── seed.js
    ├── server.js
    ├── .env
    └── package.json
```

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS v4 |
| Animations | Framer Motion |
| Icons | React Icons |
| Routing | React Router v6 |
| HTTP | Axios |
| Toasts | React Hot Toast |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |

---

## 📄 API Endpoints

| Method | Endpoint | Description |
|--------|---------|-------------|
| GET | `/api/products` | List products (with filters) |
| GET | `/api/products/:id` | Get single product |
| POST | `/api/products` | Create product |
| PUT | `/api/products/:id` | Update product |
| DELETE | `/api/products/:id` | Delete product |
| GET | `/api/services` | List all IT services |
| GET | `/api/services/:slug` | Get single service |
| POST | `/api/orders` | Place an order |
| GET | `/api/orders` | List all orders |
| POST | `/api/contact` | Submit contact form |

---

## 🎨 Brand Colors

| Color | Hex |
|-------|-----|
| Navy Blue | `#1a2d6b` |
| Orange | `#f56a00` |

---

## 📞 Contact

- **Website**: nexoraindia.com  
- **Email**: info@nexoraindia.com  
- **Phone**: +91 98765 43210
