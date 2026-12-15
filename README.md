# 🔗 Linkly — Full-Stack URL Shortener & Analytics Platform (Monorepo)

Linkly shortens URLs and tracks clicks. This monorepo contains the React frontend (`frontend/`) and the Spring Boot API (`backend/`).

---

## 🏗️ Monorepo Structure

```text
url-shortener-platform/
 ├── .gitignore            # Universal root Gitignore (protects node_modules, target, .env, and local properties)
 ├── README.md             # Complete monorepo documentation & setup instructions
 ├── frontend/             # React 19 + Vite Single Page Application (:5173)
 │    ├── package.json
 │    └── src/
 └── backend/              # Spring Boot 3 + Java 21 REST API (:8080)
      ├── pom.xml
      └── src/
```

---

## ✨ Key Features

* **Create links** with a destination preview. Choose a custom alias from the dashboard or Create link, or leave the alias blank for an automatic six-character code.
* **QR codes** are available for both automatic and custom links. Download a 1024 × 1024 PNG or a scalable SVG.
* **Link history** supports search, sorting, domain filters and bulk copy, hide and restore. Hiding is local to the browser session and keeps redirects working.
* **Analytics** shows all-time clicks and click share for the matching links. Select a bar or a domain to filter the leaderboard.
* **Account settings** include profile edits, password changes and account deletion. Password changes through `PUT /api/v1/users/profile` require both `currentPassword` and `password`.
* **Password recovery** uses email links that expire in five minutes. Configure SMTP and set `APP_FRONTEND_URL` to the frontend origin without a trailing slash. The API returns a generic message and never includes the reset link.
* **Appearance** supports Light, Dark and System. The preference is saved in the browser and survives logout. The app respects the device’s reduced-motion setting.

### Custom short URLs

Use **Choose a custom alias** to carry a dashboard draft into **Create link**. For example, enter `myresume` to create a short URL ending in `/myresume`. Availability is checked when you save the link. You can edit its destination later without changing the published short URL.

Send a signed-in `POST /api/v1/urls` request with the following JSON body.

```json
{
  "originalUrl": "https://example.org/resume",
  "alias": "myresume"
}
```

* Omit `alias` or leave it blank for automatic generation. The assigned code is returned in `data.shortUrl`.
* Use 3–10 ASCII letters, digits, hyphens or underscores, starting with a letter or digit. Custom codes are case-sensitive. Application routes such as `login` and `dashboard` are reserved regardless of case.
* Invalid or reserved names return HTTP 400. A code already in use returns HTTP 409. Choose another alias or remove it and retry. Generated codes and aliases share the existing PostgreSQL unique constraint.

### QR codes

Select **QR code** after creating a link or use the QR icon beside a saved link in Dashboard, History or Analytics. The browser generates the image locally. Previewing and downloading leave click counts unchanged. Opening the encoded short URL records a click, and the same printed code keeps working after a destination edit.

Before printing codes for other devices, build the frontend with a reachable backend address. For example, `VITE_API_BASE_URL=https://go.example.org/api/v1` produces a code for `https://go.example.org/myresume`. A code containing `localhost` points back to the scanning device. Test a scan on that device before distributing the code.

### Validation

Frontend checks run from `frontend/` with `npm run lint`, `node --test` and `npm run build`. Run `./mvnw test` from `backend/` against a local test PostgreSQL database.

---

## 🛠️ Exact Technology Stack

### `frontend/` (`React + Vite`)
* **React 19 (`react`, `react-dom` v19.2.7)**
* **React Router DOM v7 (`react-router-dom` v7.18.1)**
* **qrcode.react v4.2.0** for browser-generated QR codes
* **Axios (`axios` v1.18.1)** with custom request interceptors for automatic `Bearer <token>` injection
* **Vite (`vite` v8.1.1)** for fast local dev server and bundling
* **Pure Vanilla CSS (`src/styles/*.css`)**

### `backend/` (`Spring Boot + Java`)
* **Java 21**
* **Spring Boot 3/4 (`spring-boot-starter-webmvc`, `spring-boot-starter-data-jpa`, `spring-boot-starter-security`, `spring-boot-starter-mail`, `spring-boot-starter-validation`)**
* **PostgreSQL (`org.postgresql:postgresql`)** with Hibernate ORM sync (`ddl-auto=update`)
* **JJWT (`io.jsonwebtoken` v0.12.6)** (`jjwt-api`, `jjwt-impl`, `jjwt-jackson`)
* **Lombok (`org.projectlombok:lombok`)**

---

## 🗺️ Application Routes & Pages

| Route Path | React Component | Access Type | Description |
| :--- | :--- | :---: | :--- |
| `/` | `Landing.jsx` | Public | Homepage / Introduction |
| `/login` | `Login.jsx` | Public | User authentication & JWT generation |
| `/register` | `Register.jsx` | Public | User account creation |
| `/forgot-password`| `ForgotPassword.jsx` | Public | Submit email to receive password reset link |
| `/reset-password` | `ResetPassword.jsx` | Public | Submit new password using email recovery token |
| `/dashboard` | `Dashboard.jsx` | Protected | Main user overview area |
| `/createurl` | `CreateUrl.jsx` | Protected | Create, copy and open a short link |
| `/history` | `History.jsx` | Protected | View past shortened links and click counts |
| `/analytics` | `Analytics.jsx` | Protected | Detailed tracking charts and metrics |
| `/profile` | `Profile.jsx` | Protected | User account management |

---

## 🚀 Step-by-Step Monorepo Setup Guide

### Step 1: Clone the Monorepo
Open your terminal and clone this repository:
```bash
git clone https://github.com/yourusername/url-shortener-platform.git
cd url-shortener-platform
```

---

### Step 2: Database Setup (`PostgreSQL`)
Open your PostgreSQL terminal (`psql`) or **pgAdmin** and create the required database:
```sql
CREATE DATABASE url_shortner_db;
```

---

### Step 3: Start Spring Boot Backend (`:8080`)
1. Navigate into the `backend/` folder:
   ```bash
   cd backend
   ```
2. Your `src/main/resources/application.properties` uses safe placeholders (`${DB_PASSWORD:admin}`, `${MAIL_PASSWORD:...}`). To test locally with your real credentials, either set environment variables or create a private `src/main/resources/application-local.properties` file:
   ```properties
   # application-local.properties (ignored by git automatically)
   spring.datasource.username=postgres
   spring.datasource.password=admin
   spring.mail.username=your-gmail@gmail.com
   spring.mail.password=your-16-char-app-password
   ```
3. Compile and launch the Spring Boot API:
   ```bash
   mvn clean install
   mvn spring-boot:run
   ```
   ✅ *Backend server runs at **`http://localhost:8080`**.*

---

### Step 4: Start React Frontend (`:5173`)
1. Open a **new terminal window** inside `url-shortener-platform` and navigate into `frontend/`:
   ```bash
   cd frontend
   ```
2. Install packages and launch Vite:
   ```bash
   npm install
   npm run dev
   ```
   ✅ *Frontend application launches at **`http://localhost:5173`**.*

---

## ☁️ Cloud Deployment Instructions (Vercel & Render)

When deploying this Monorepo to live cloud hosting:
* **Vercel (Frontend Deployment):** Import this GitHub repository in Vercel, go to **Project Settings ➡️ Root Directory**, and set it to **`frontend`**.
* **Render (Backend Deployment):** Create a new Web Service from this GitHub repository, set **Root Directory** to **`backend`**, and add your cloud database environment variables (`DB_USERNAME`, `DB_PASSWORD`, `MAIL_PASSWORD`).
