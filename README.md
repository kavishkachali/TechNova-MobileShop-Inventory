# TechNova Mobile Accessories Inventory Management System

Group Assignment 2 — IT304061 Database Implementation  
Department of Software Technology, Faculty of Information Technology  
University of Vocational Technology (UOVT)

## Group Members (TechNova)

| Name | Index No. | Contribution |
| :--- | :--- | :--- |
| W.A.K.C.B. Kulathilaka | SIS/24/B1/20 | Team coordination, SQL Server setup, full-stack integration, testing, and guide compilation |
| A.B.J. Jayan | SIS/24/B1/40 | Database architecture, SQL Server vs. Oracle comparison, and normalization |
| R.M.P. Sandeepa | SIS/24/B1/35 | Node.js and Express REST API (`server.js`) and `mssql` connection |
| L.P.L. Sadamina | SIS/24/B1/24 | T-SQL DDL/DML scripts, views, stored procedures, triggers, and queries |
| A.M.G. Prasanna | SIS/24/B1/25 | Frontend interface (`index.html`, `style.css`, `app.js`) and API testing |
| K.K.T.A. Kaveesha | SIS/24/B1/23 | A2 poster design, database backup verification, and demo video |

## About the Project

This is a web-based inventory management system built for a mobile phone accessories shop using Microsoft SQL Server 2022, Node.js (Express), and HTML/CSS/JavaScript. It tracks product categories and accessory stock items, supports full CRUD operations, filters items by name or phone model, flags low-stock items (5 units or fewer), and calculates total inventory value per category.

## Project Files

- `public/index.html` — Dashboard layout and input forms
- `public/style.css` — Page styling
- `public/app.js` — Frontend JavaScript using Fetch API
- `server.js` — Express backend and SQL Server REST endpoints
- `TechNova_Database.sql` — Database schema, sample data, view, stored procedure, and audit trigger
- `package.json` — Node.js project dependencies
- `.env.example` — Sample environment configuration

## Prerequisites

- Microsoft SQL Server 2022 (Developer or Evaluation Edition)
- SQL Server Management Studio (SSMS)
- Node.js (v18 or later)

## Setup and Installation

### 1. Database Setup
1. Start the `SQL Server (MSSQLSERVER)` service on Windows and ensure Mixed Mode Authentication (SQL Server and Windows Authentication) is enabled.
2. Open SSMS and connect to `localhost`.
3. Create a SQL login named `technova_user` (or use `sa`) with access to the database.
4. Open `TechNova_Database.sql` and execute the script to create the `TechNova_MobileShop` database, tables (`Categories`, `Accessories`, `Stock_Audit_Log`), sample records, `vw_LowStockAlerts` view, `sp_RestockAccessory` procedure, and `trg_AccessoryStockAudit` trigger.

### 2. Backend Setup
1. Open a terminal inside the project directory and install the dependencies:
   ```bash
   npm install