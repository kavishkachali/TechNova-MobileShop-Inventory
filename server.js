require('dotenv').config();
const express = require('express');
const sql = require('mssql');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const dbConfig = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_SERVER,
    database: process.env.DB_NAME,
    port: 1433,
    options: {
        encrypt: true,
        trustServerCertificate: true
    }
};

let pool;

app.get('/api/categories', async (req, res) => {
    try {
        const result = await pool.request().query('SELECT * FROM Categories ORDER BY category_name');
        res.json(result.recordset);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/accessories', async (req, res) => {
    try {
        const { search, category } = req.query;
        const request = pool.request();
        let query = `
            SELECT a.item_id, a.item_name, a.compatible_model, a.unit_price, 
                   a.stock_qty, a.supplier_name, a.category_id, c.category_name, c.aisle_no
            FROM Accessories a
            INNER JOIN Categories c ON a.category_id = c.category_id
            WHERE 1=1
        `;
        if (search) {
            query += ' AND (a.item_name LIKE @search OR a.compatible_model LIKE @search)';
            request.input('search', sql.VarChar, `%${search}%`);
        }
        if (category) {
            query += ' AND a.category_id = @category';
            request.input('category', sql.Int, category);
        }
        query += ' ORDER BY a.item_id DESC';
        const result = await request.query(query);
        res.json(result.recordset);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/accessories', async (req, res) => {
    try {
        const { item_name, compatible_model, unit_price, stock_qty, category_id, supplier_name } = req.body;
        const request = pool.request();
        request.input('item_name', sql.VarChar, item_name);
        request.input('compatible_model', sql.VarChar, compatible_model);
        request.input('unit_price', sql.Decimal(10, 2), unit_price);
        request.input('stock_qty', sql.Int, stock_qty);
        request.input('category_id', sql.Int, category_id);
        request.input('supplier_name', sql.VarChar, supplier_name || 'Local Supplier');

        await request.query(`
            INSERT INTO Accessories (item_name, compatible_model, unit_price, stock_qty, category_id, supplier_name)
            VALUES (@item_name, @compatible_model, @unit_price, @stock_qty, @category_id, @supplier_name)
        `);
        res.status(201).json({ message: 'Accessory added successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/accessories/:id', async (req, res) => {
    try {
        const { unit_price, stock_qty } = req.body;
        const request = pool.request();
        request.input('id', sql.Int, req.params.id);
        request.input('unit_price', sql.Decimal(10, 2), unit_price);
        request.input('stock_qty', sql.Int, stock_qty);

        await request.query(`
            UPDATE Accessories 
            SET unit_price = @unit_price, stock_qty = @stock_qty 
            WHERE item_id = @id
        `);
        res.json({ message: 'Accessory updated successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/accessories/:id', async (req, res) => {
    try {
        const request = pool.request();
        request.input('id', sql.Int, req.params.id);
        await request.query('DELETE FROM Accessories WHERE item_id = @id');
        res.json({ message: 'Accessory deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/report/summary', async (req, res) => {
    try {
        const result = await pool.request().query(`
            SELECT 
                c.category_name,
                c.aisle_no,
                COUNT(a.item_id) AS product_count,
                ISNULL(SUM(a.stock_qty), 0) AS total_units,
                ISNULL(SUM(a.unit_price * a.stock_qty), 0) AS total_value
            FROM Categories c
            LEFT JOIN Accessories a ON c.category_id = a.category_id
            GROUP BY c.category_name, c.aisle_no
            ORDER BY total_value DESC
        `);
        res.json(result.recordset);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

const PORT = process.env.PORT || 3000;

sql.connect(dbConfig)
    .then(p => {
        pool = p;
        console.log('Connected to SQL Server (TechNova_MobileShop)');
        app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
    })
    .catch(err => {
        console.error('SQL Connection Error:', err.message);
    });