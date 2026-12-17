# ShopEasy — Flask E-Commerce Demo

A Flask + SQLite storefront with product browsing, search, categories, user accounts, cart, checkout demo, order history and admin management.

## Run locally (Windows)

```powershell
cd ShopEasy
py -m venv .venv
.venv\Scripts\Activate.ps1
py -m pip install -r requirements.txt
py app.py
``

Open http://127.0.0.1:5000/.

Local demo admin credentials are created only for local runs: `admin / Admin@123`. Change them before sharing a local instance. The UPI/payment selection is a demonstration and does not charge money.

## Deploy on Render

This repository includes `render.yaml` for a persistent-disk Flask deployment.

1. Create a new Web Service in Render and connect this repository.
2. Set the **Root Directory** to `ShopEasy` if Render does not pick it up from the Blueprint.
3. Set `SHOPEASY_ADMIN_USERNAME` and a strong `SHOPEASY_ADMIN_PASSWORD` in the service environment.
4. Keep the generated `SHOPEASY_SECRET_KEY` secret. Never commit credentials.
5. Confirm the persistent disk is mounted at `/var/data`; SQLite is configured to use `/var/data/database.db`.

The included disk is important: the SQLite database must not live on an ephemeral deployment filesystem. Back up the database regularly.

## Production notes

- Configure HTTPS (provided by Render).
- Replace demo payment selection with a trusted payment gateway before accepting real payments.
- Add an email provider before promising newsletter/contact delivery; those forms currently show a demo confirmation.
- The built-in admin is created only when `SHOPEASY_ADMIN_PASSWORD` is set. Set that variable before the first production boot.
- SQLite is suitable for a small demo. For a multi-instance or high-traffic store, migrate to managed PostgreSQL.

## Stack

Python · Flask · SQLite · Jinja2 · HTML · CSS · JavaScript
