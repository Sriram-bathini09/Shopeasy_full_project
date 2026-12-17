# ShopEasy

## Overview

ShopEasy is a full-stack e-commerce web application built with Flask and SQLite. It provides customer registration and login, product browsing and search, category filtering, wishlist and cart interactions, checkout, order history, profile management, and a session-protected admin interface.

## Problem Statement

This project demonstrates how a small online shopping system can connect a responsive Jinja2 frontend with Flask routes, SQLite database operations, server-side validation, authentication sessions, and admin workflows.

## Features

### Customer

- User registration and login
- Werkzeug password hashing
- Session-based authentication
- Product search and category filtering
- Product detail pages
- Browser-persisted wishlist
- Browser-persisted shopping cart
- Quantity and removal controls
- Server-verified checkout prices
- Checkout and order confirmation
- Order history
- Customer profile updates

### Admin

- Separate admin login
- Protected admin routes
- Dashboard statistics and charts
- Product add, edit, delete, and search
- Customer search and deletion
- Order search and status updates

### UI

- Premium responsive layout
- Sticky navigation
- Mobile navigation menu
- Scroll progress indicator
- Reveal animations
- Product quick-view popup
- Cart and confirmation interactions
- About and contact pages

## Technologies Used

- Python 3
- Flask
- SQLite
- Jinja2
- HTML5
- CSS3
- JavaScript
- Werkzeug security utilities

## Project Architecture

- `app.py` contains Flask initialization, database setup, routes, authentication, and validation.
- `templates/` contains Jinja2 pages.
- `static/css/style.css` contains shared responsive styling.
- `static/js/script.js` contains cart, wishlist, modal, reveal, and checkout interactions.
- `database.db` is generated and initialized by the application.

## Folder Structure

```text
ShopEasy/
├── app.py
├── database.db
├── requirements.txt
├── README.md
├── static/
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── script.js
└── templates/
    ├── base.html
    ├── index.html
    ├── login.html
    ├── register.html
    ├── cart.html
    ├── checkout.html
    ├── my_orders.html
    ├── profile.html
    ├── product_detail.html
    ├── order_confirmation.html
    ├── about.html
    ├── contact.html
    ├── admin_login.html
    ├── admin_dashboard.html
    ├── manage_products.html
    ├── edit_product.html
    ├── manage_customers.html
    └── manage_orders.html
```

## Installation

```powershell
cd ShopEasy_Full_Project\ShopEasy
py -m pip install -r requirements.txt
```

## How to Run

```powershell
py app.py
```

Open:

```text
http://127.0.0.1:5000/
```

Admin login:

```text
Username: admin
Password: Admin@123
```

The demo password is for local development. Use a strong environment-based secret and change the demo credentials before deployment.

## Screenshots

Screenshots are not committed yet. Add files under `screenshots/` and embed them like:

```markdown
![ShopEasy homepage](screenshots/homepage.png)
![ShopEasy dashboard](screenshots/admin-dashboard.png)
```

## Security and Deployment Notes

- Set `SHOPEASY_SECRET_KEY` to a strong random value for deployment.
- Keep Flask debug mode disabled in production.
- Do not commit `database.db`.
- Do not store payment card data.
- Use HTTPS and a real payment provider for production payment processing.
- CSRF tokens protect the implemented state-changing forms and order endpoint.

## Future Improvements

- Add automated tests
- Add persistent server-side wishlist storage
- Add password reset
- Add local or managed product image storage
- Add pagination
- Add inventory management
- Integrate a real payment gateway
- Deploy using a production WSGI server

## Author

**Sriram Bathini**

GitHub: https://github.com/Sriram-bathini09
