ShopEasy - Flask E-Commerce Demo

SETUP (Windows / VS Code)
1. Extract this ZIP.
2. Open the extracted ShopEasy folder in VS Code.
3. Open Terminal > New Terminal.
4. Install Flask:
   py -m pip install -r requirements.txt
5. Start the website:
   py app.py
6. Open http://127.0.0.1:5000/ in your browser.
7. Keep the terminal open while using the website. Stop with Ctrl+C.

Admin demo login:
Username: admin
Password: Admin@123

The database.db file is created automatically on first run.
Cart contents are stored in the browser's localStorage.
UPI is only a demo payment selection; no real payment gateway is connected.

Added features:
- Product images and category filters
- Product detail and wishlist pages
- Order confirmation and customer profile pages
- Improved search and mobile layout
- Admin dashboard charts
- CSRF tokens on state-changing requests
- Server-verified cart prices and quantities
- Free delivery on orders of ₹999 or more
- Premium responsive homepage, navigation, category sections and newsletter
- Quick-view product popup and product discount/rating cards
- Scroll progress, reveal animations, sticky navigation and back-to-top control
- Improved cart, checkout, authentication, About and Contact pages

For real deployment, set SHOPEASY_SECRET_KEY in the environment, use HTTPS,
and connect a trusted payment gateway. Do not use the demo admin password publicly.
