from flask import Flask, render_template, request, redirect, url_for, session, jsonify, flash
import sqlite3
import json
import os
import secrets
import re
from functools import wraps
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__)
secret_key = os.environ.get("SHOPEASY_SECRET_KEY")
if not secret_key and os.environ.get("RENDER"):
    raise RuntimeError("Set SHOPEASY_SECRET_KEY in the production environment.")
app.secret_key = secret_key or "local-development-key-change-before-deploy"
DATABASE = os.environ.get("SHOPEASY_DATABASE", os.path.join(app.root_path, "database.db"))


def get_db():
    os.makedirs(os.path.dirname(os.path.abspath(DATABASE)), exist_ok=True)
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn


def csrf_token():
    token = session.get("csrf_token")
    if not token:
        token = secrets.token_hex(32)
        session["csrf_token"] = token
    return token


@app.before_request
def protect_state_changes():
    if request.method == "POST":
        submitted = request.form.get("csrf_token")
        if request.is_json:
            submitted = request.headers.get("X-CSRFToken")
        if not submitted or submitted != session.get("csrf_token"):
            return jsonify(success=False, message="Invalid or expired security token. Refresh and try again."), 403


@app.context_processor
def security_context():
    return {"csrf_token": csrf_token()}


def init_db():
    conn = get_db()
    conn.executescript("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            price REAL NOT NULL,
            category TEXT,
            description TEXT,
            image TEXT,
            original_price REAL,
            rating REAL DEFAULT 4.8
        );
        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customer TEXT,
            email TEXT,
            phone TEXT,
            address TEXT,
            payment TEXT,
            items TEXT,
            total REAL,
            order_date TEXT,
            user_id INTEGER,
            status TEXT DEFAULT 'Pending'
        );
        CREATE TABLE IF NOT EXISTS admins (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL
        );
    """)
    columns = [row["name"] for row in conn.execute("PRAGMA table_info(orders)").fetchall()]
    if "user_id" not in columns:
        conn.execute("ALTER TABLE orders ADD COLUMN user_id INTEGER")
    if "status" not in columns:
        conn.execute("ALTER TABLE orders ADD COLUMN status TEXT DEFAULT 'Pending'")
    product_columns = [row["name"] for row in conn.execute("PRAGMA table_info(products)").fetchall()]
    if "image" not in product_columns:
        conn.execute("ALTER TABLE products ADD COLUMN image TEXT")
    if "original_price" not in product_columns:
        conn.execute("ALTER TABLE products ADD COLUMN original_price REAL")
    if "rating" not in product_columns:
        conn.execute("ALTER TABLE products ADD COLUMN rating REAL DEFAULT 4.8")

    if conn.execute("SELECT COUNT(*) FROM products").fetchone()[0] == 0:
        conn.executemany(
            "INSERT INTO products (name, price, category, description, image, original_price, rating) VALUES (?, ?, ?, ?, ?, ?, ?)",
            [
                ("Classic T-Shirt", 499, "Clothing", "Comfortable everyday cotton T-shirt.", "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80", 699, 4.7),
                ("Everyday Sneakers", 1499, "Footwear", "Lightweight shoes for daily use.", "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80", 1899, 4.9),
                ("Minimal Watch", 999, "Accessories", "A clean, modern wrist watch.", "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80", 1299, 4.6),
                ("Wireless Headphones", 1999, "Electronics", "Enjoy your favourite music wirelessly.", "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80", 2499, 4.8)
            ]
        )
    else:
        image_defaults = [
            ("Classic T-Shirt", "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80"),
            ("Everyday Sneakers", "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80"),
            ("Minimal Watch", "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80"),
            ("Wireless Headphones", "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80")
        ]
        conn.executemany(
            "UPDATE products SET image = ? WHERE name = ? AND (image IS NULL OR image = '')",
            [(image, name) for name, image in image_defaults]
        )
        conn.execute("UPDATE products SET original_price = CASE WHEN original_price IS NULL THEN price * 1.25 ELSE original_price END")
        conn.execute("UPDATE products SET rating = COALESCE(rating, 4.8)")

    admin_username = os.environ.get("SHOPEASY_ADMIN_USERNAME")
    admin_password = os.environ.get("SHOPEASY_ADMIN_PASSWORD")
    if admin_username and admin_password:
        admin = conn.execute(
            "SELECT id FROM admins WHERE username = ?", (admin_username,)
        ).fetchone()
        if admin is None:
            conn.execute(
                "INSERT INTO admins (username, password) VALUES (?, ?)",
                (admin_username, generate_password_hash(admin_password))
            )
    conn.commit()
    conn.close()


def login_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        if "user_id" not in session:
            flash("Please log in first.", "error")
            return redirect(url_for("login"))
        return fn(*args, **kwargs)
    return wrapper


def admin_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        if "admin_id" not in session:
            return redirect(url_for("admin_login"))
        return fn(*args, **kwargs)
    return wrapper


@app.route("/")
def home():
    search = request.args.get("search", "").strip()
    category = request.args.get("category", "").strip()
    conn = get_db()
    where = []
    params = []
    if search:
        where.append("(name LIKE ? OR category LIKE ? OR description LIKE ?)")
        term = f"%{search}%"
        params.extend([term, term, term])
    if category:
        where.append("category = ?")
        params.append(category)
    sql = "SELECT * FROM products"
    if where:
        sql += " WHERE " + " AND ".join(where)
    sql += " ORDER BY id DESC"
    products = conn.execute(sql, params).fetchall()
    categories = conn.execute(
        "SELECT DISTINCT category FROM products WHERE category IS NOT NULL AND category != '' ORDER BY category"
    ).fetchall()
    conn.close()
    return render_template("index.html", products=products, categories=categories,
                           search=search, selected_category=category)


@app.route("/product/<int:product_id>")
def product_detail(product_id):
    conn = get_db()
    product = conn.execute("SELECT * FROM products WHERE id = ?", (product_id,)).fetchone()
    related = []
    if product:
        related = conn.execute(
            "SELECT * FROM products WHERE category = ? AND id != ? ORDER BY id DESC LIMIT 4",
            (product["category"], product_id)
        ).fetchall()
    conn.close()
    if product is None:
        return "Product not found", 404
    return render_template("product_detail.html", product=product, related=related)


@app.route("/register", methods=["GET", "POST"])
def register():
    if request.method == "POST":
        name = request.form.get("name", "").strip()
        email = request.form.get("email", "").strip().lower()
        password = request.form.get("password", "")
        if len(name) < 2 or not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", email) or len(password) < 6:
            flash("Enter a valid name and email. Password must be at least 6 characters.", "error")
            return render_template("register.html")
        conn = get_db()
        try:
            conn.execute(
                "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
                (name, email, generate_password_hash(password))
            )
            conn.commit()
        except sqlite3.IntegrityError:
            flash("That email is already registered.", "error")
            conn.close()
            return render_template("register.html")
        conn.close()
        flash("Registration successful. Please log in.", "success")
        return redirect(url_for("login"))
    return render_template("register.html")


@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        email = request.form.get("email", "").strip().lower()
        password = request.form.get("password", "")
        conn = get_db()
        user = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
        conn.close()
        if user and check_password_hash(user["password"], password):
            session["user_id"] = user["id"]
            session["user_name"] = user["name"]
            return redirect(url_for("home"))
        flash("Invalid email or password.", "error")
    return render_template("login.html")


@app.route("/logout")
def logout():
    session.pop("user_id", None)
    session.pop("user_name", None)
    return redirect(url_for("home"))


@app.route("/about")
def about():
    return render_template("about.html")


@app.route("/contact", methods=["GET", "POST"])
def contact():
    if request.method == "POST":
        name = request.form.get("name", "").strip()
        email = request.form.get("email", "").strip().lower()
        message = request.form.get("message", "").strip()
        if len(name) < 2 or not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", email) or len(message) < 10:
            flash("Please enter your name, a valid email, and a detailed message.", "error")
            return render_template("contact.html")
        flash("Thanks! Your message has been received. Our team will reply soon.", "success")
        return redirect(url_for("contact"))
    return render_template("contact.html")


@app.route("/api/newsletter", methods=["POST"])
def newsletter():
    data = request.get_json(silent=True) or {}
    email = str(data.get("email", "")).strip().lower()
    if not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", email):
        return jsonify(success=False, message="Please enter a valid email address."), 400
    return jsonify(success=True, message="Welcome to the ShopEasy insider list!")


@app.route("/cart")
def cart():
    return render_template("cart.html")


@app.route("/checkout")
@login_required
def checkout():
    conn = get_db()
    user = conn.execute("SELECT name, email FROM users WHERE id=?", (session["user_id"],)).fetchone()
    conn.close()
    return render_template("checkout.html", user=user)


@app.route("/order-confirmation/<int:order_id>")
@login_required
def order_confirmation(order_id):
    conn = get_db()
    row = conn.execute(
        "SELECT * FROM orders WHERE id = ? AND user_id = ?",
        (order_id, session["user_id"])
    ).fetchone()
    conn.close()
    if row is None:
        return "Order not found", 404
    order = dict(row)
    try:
        order["items"] = json.loads(order["items"] or "[]")
    except (json.JSONDecodeError, TypeError):
        order["items"] = []
    return render_template("order_confirmation.html", order=order)


@app.route("/profile", methods=["GET", "POST"])
@login_required
def profile():
    conn = get_db()
    if request.method == "POST":
        name = request.form.get("name", "").strip()
        email = request.form.get("email", "").strip().lower()
        password = request.form.get("password", "")
        if len(name) < 2 or not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", email):
            conn.close()
            flash("Enter a valid name and email address.", "error")
            return redirect(url_for("profile"))
        try:
            if password:
                if len(password) < 6:
                    raise ValueError("Password must be at least 6 characters.")
                conn.execute(
                    "UPDATE users SET name=?, email=?, password=? WHERE id=?",
                    (name, email, generate_password_hash(password), session["user_id"])
                )
            else:
                conn.execute(
                    "UPDATE users SET name=?, email=? WHERE id=?",
                    (name, email, session["user_id"])
                )
            conn.commit()
        except sqlite3.IntegrityError:
            conn.close()
            flash("That email is already in use.", "error")
            return redirect(url_for("profile"))
        except ValueError as error:
            conn.close()
            flash(str(error), "error")
            return redirect(url_for("profile"))
        session["user_name"] = name
        conn.close()
        flash("Profile updated.", "success")
        return redirect(url_for("profile"))
    user = conn.execute("SELECT id, name, email FROM users WHERE id=?", (session["user_id"],)).fetchone()
    conn.close()
    return render_template("profile.html", user=user)


@app.route("/api/place-order", methods=["POST"])
@login_required
def place_order():
    data = request.get_json(silent=True) or {}
    items = data.get("items", [])
    customer = data.get("customer", "").strip()
    email = data.get("email", "").strip().lower()
    phone = data.get("phone", "").strip()
    address = data.get("address", "").strip()
    payment = data.get("payment", "Cash on Delivery")

    if not customer or not email or not phone or not address or not items:
        return jsonify(success=False, message="Please complete all fields and add products to your cart."), 400
    if not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", email):
        return jsonify(success=False, message="Please enter a valid email address."), 400
    if not re.match(r"^[0-9+ -]{8,15}$", phone):
        return jsonify(success=False, message="Please enter a valid phone number."), 400
    if payment not in ("Cash on Delivery", "UPI (demo selection only)"):
        return jsonify(success=False, message="Please select a valid payment method."), 400

    conn = get_db()
    verified_items = []
    subtotal = 0
    try:
        for item in items:
            product_id = int(item.get("id"))
            quantity = int(item.get("quantity", 1))
            if quantity < 1 or quantity > 99:
                raise ValueError("Invalid product quantity.")
            product = conn.execute(
                "SELECT id, name, price FROM products WHERE id = ?", (product_id,)
            ).fetchone()
            if product is None:
                raise ValueError("A product in your cart is no longer available.")
            subtotal += product["price"] * quantity
            verified_items.append({
                "id": product["id"], "name": product["name"],
                "price": product["price"], "quantity": quantity
            })
        delivery = 0 if subtotal >= 999 else 50
        total = subtotal + delivery
        cursor = conn.execute(
            """INSERT INTO orders
               (customer, email, phone, address, payment, items, total, order_date, user_id, status)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (customer, email, phone, address, payment, json.dumps(verified_items),
             total, datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
             session["user_id"], "Pending")
        )
        order_id = cursor.lastrowid
        conn.commit()
        return jsonify(success=True, message="Your order was placed successfully.", order_id=order_id)
    except (ValueError, TypeError):
        conn.rollback()
        return jsonify(success=False, message="Invalid cart details. Please refresh your cart and try again."), 400
    finally:
        conn.close()


@app.route("/my-orders")
@login_required
def my_orders():
    conn = get_db()
    rows = conn.execute(
        "SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC",
        (session["user_id"],)
    ).fetchall()
    conn.close()
    orders = []
    for row in rows:
        order = dict(row)
        try:
            order["items"] = json.loads(order["items"] or "[]")
        except (json.JSONDecodeError, TypeError):
            order["items"] = []
        orders.append(order)
    return render_template("my_orders.html", orders=orders)


@app.route("/admin-login", methods=["GET", "POST"])
def admin_login():
    if request.method == "POST":
        username = request.form.get("username", "").strip()
        password = request.form.get("password", "")
        conn = get_db()
        admin = conn.execute("SELECT * FROM admins WHERE username = ?", (username,)).fetchone()
        conn.close()
        if admin and check_password_hash(admin["password"], password):
            session["admin_id"] = admin["id"]
            session["admin_username"] = admin["username"]
            return redirect(url_for("admin_dashboard"))
        flash("Invalid admin username or password.", "error")
    return render_template("admin_login.html")


@app.route("/admin-logout")
def admin_logout():
    session.pop("admin_id", None)
    session.pop("admin_username", None)
    return redirect(url_for("admin_login"))


@app.route("/admin-dashboard")
@admin_required
def admin_dashboard():
    conn = get_db()
    stats = {
        "total_products": conn.execute("SELECT COUNT(*) FROM products").fetchone()[0],
        "total_customers": conn.execute("SELECT COUNT(*) FROM users").fetchone()[0],
        "total_orders": conn.execute("SELECT COUNT(*) FROM orders").fetchone()[0],
        "total_revenue": conn.execute("SELECT COALESCE(SUM(total), 0) FROM orders WHERE status != 'Cancelled'").fetchone()[0]
    }
    recent_orders = conn.execute("SELECT * FROM orders ORDER BY id DESC LIMIT 8").fetchall()
    status_counts = conn.execute(
        "SELECT status, COUNT(*) AS count FROM orders GROUP BY status"
    ).fetchall()
    category_counts = conn.execute(
        """SELECT category, COUNT(*) AS count FROM products
           WHERE category IS NOT NULL AND category != '' GROUP BY category ORDER BY count DESC LIMIT 6"""
    ).fetchall()
    conn.close()
    return render_template("admin_dashboard.html", stats=stats, recent_orders=recent_orders,
                           status_counts=status_counts, category_counts=category_counts)


@app.route("/admin/products", methods=["GET", "POST"])
@admin_required
def manage_products():
    conn = get_db()
    if request.method == "POST":
        name = request.form.get("name", "").strip()
        category = request.form.get("category", "").strip()
        description = request.form.get("description", "").strip()
        image = request.form.get("image", "").strip()
        original_price_raw = request.form.get("original_price", "").strip()
        try:
            original_price = float(original_price_raw) if original_price_raw else None
        except ValueError:
            original_price = None
        try:
            price = float(request.form.get("price", ""))
            if not name or price < 0:
                raise ValueError
        except ValueError:
            flash("Enter a valid product name and price.", "error")
            conn.close()
            return redirect(url_for("manage_products"))
        conn.execute(
            "INSERT INTO products (name, price, category, description, image, original_price) VALUES (?, ?, ?, ?, ?, ?)",
            (name, price, category, description, image, original_price)
        )
        conn.commit()
        conn.close()
        flash("Product added.", "success")
        return redirect(url_for("manage_products"))
    search = request.args.get("search", "").strip()
    products = conn.execute(
        "SELECT * FROM products WHERE name LIKE ? OR category LIKE ? ORDER BY id DESC",
        (f"%{search}%", f"%{search}%")
    ).fetchall()
    conn.close()
    return render_template("manage_products.html", products=products, search=search)


@app.route("/admin/products/edit/<int:product_id>", methods=["GET", "POST"])
@admin_required
def edit_product(product_id):
    conn = get_db()
    if request.method == "POST":
        name = request.form.get("name", "").strip()
        category = request.form.get("category", "").strip()
        description = request.form.get("description", "").strip()
        image = request.form.get("image", "").strip()
        original_price_raw = request.form.get("original_price", "").strip()
        try:
            original_price = float(original_price_raw) if original_price_raw else None
        except ValueError:
            original_price = None
        try:
            price = float(request.form.get("price", ""))
            if not name or price < 0:
                raise ValueError
        except ValueError:
            conn.close()
            flash("Enter valid product details.", "error")
            return redirect(url_for("edit_product", product_id=product_id))
        conn.execute(
            "UPDATE products SET name=?, price=?, category=?, description=?, image=?, original_price=? WHERE id=?",
            (name, price, category, description, image, original_price, product_id)
        )
        conn.commit()
        conn.close()
        return redirect(url_for("manage_products"))
    product = conn.execute("SELECT * FROM products WHERE id=?", (product_id,)).fetchone()
    conn.close()
    if product is None:
        return "Product not found", 404
    return render_template("edit_product.html", product=product)


@app.route("/admin/products/delete/<int:product_id>", methods=["POST"])
@admin_required
def delete_product(product_id):
    conn = get_db()
    conn.execute("DELETE FROM products WHERE id=?", (product_id,))
    conn.commit()
    conn.close()
    return redirect(url_for("manage_products"))


@app.route("/admin/customers")
@admin_required
def manage_customers():
    search = request.args.get("search", "").strip()
    conn = get_db()
    customers = conn.execute(
        "SELECT id, name, email FROM users WHERE name LIKE ? OR email LIKE ? ORDER BY id DESC",
        (f"%{search}%", f"%{search}%")
    ).fetchall()
    conn.close()
    return render_template("manage_customers.html", customers=customers, search=search)


@app.route("/admin/customers/delete/<int:customer_id>", methods=["POST"])
@admin_required
def delete_customer(customer_id):
    conn = get_db()
    conn.execute("DELETE FROM users WHERE id=?", (customer_id,))
    conn.commit()
    conn.close()
    return redirect(url_for("manage_customers"))


@app.route("/admin/orders")
@admin_required
def manage_orders():
    search = request.args.get("search", "").strip()
    conn = get_db()
    orders = conn.execute(
        """SELECT * FROM orders
           WHERE CAST(id AS TEXT) LIKE ? OR customer LIKE ? OR email LIKE ?
           ORDER BY id DESC""",
        (f"%{search}%", f"%{search}%", f"%{search}%")
    ).fetchall()
    conn.close()
    return render_template("manage_orders.html", orders=orders, search=search)


@app.route("/admin/orders/update/<int:order_id>", methods=["POST"])
@admin_required
def update_order_status(order_id):
    status = request.form.get("status")
    allowed = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"]
    if status not in allowed:
        return "Invalid status", 400
    conn = get_db()
    conn.execute("UPDATE orders SET status=? WHERE id=?", (status, order_id))
    conn.commit()
    conn.close()
    return redirect(url_for("manage_orders"))


# Initialize schema for both local execution and production WSGI servers.
init_db()

if __name__ == "__main__":
    app.run(debug=os.environ.get("FLASK_DEBUG") == "1")
