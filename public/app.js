document.addEventListener('DOMContentLoaded', () => {
    loadCategories();
    loadAccessories();
    loadSummary();
});

async function loadCategories() {
    const res = await fetch('/api/categories');
    const categories = await res.json();
    const addSelect = document.getElementById('category_id');
    const filterSelect = document.getElementById('filterCategory');

    categories.forEach(cat => {
        addSelect.innerHTML += `<option value="${cat.category_id}">${cat.category_name} (${cat.aisle_no})</option>`;
        filterSelect.innerHTML += `<option value="${cat.category_id}">${cat.category_name}</option>`;
    });
}

async function loadAccessories() {
    const search = document.getElementById('searchInput').value;
    const category = document.getElementById('filterCategory').value;
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (category) params.append('category', category);

    const res = await fetch(`/api/accessories?${params.toString()}`);
    const items = await res.json();
    const tbody = document.getElementById('inventoryTable');
    tbody.innerHTML = '';

    items.forEach(item => {
        const statusBadge = item.stock_qty <= 5
            ? `<span class="badge-low">Low Stock</span>`
            : `<span class="badge-ok">In Stock</span>`;

        tbody.innerHTML += `
            <tr>
                <td>${item.item_id}</td>
                <td><strong>${item.item_name}</strong></td>
                <td>${item.compatible_model}</td>
                <td>${item.category_name} (${item.aisle_no})</td>
                <td>Rs. ${Number(item.unit_price).toFixed(2)}</td>
                <td>${item.stock_qty}</td>
                <td>${statusBadge}</td>
                <td>
                    <button class="btn-edit" onclick="editItem(${item.item_id}, ${item.unit_price}, ${item.stock_qty})">Edit</button>
                    <button class="btn-delete" onclick="deleteItem(${item.item_id})">Delete</button>
                </td>
            </tr>
        `;
    });
}

document.getElementById('addForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
        item_name: document.getElementById('item_name').value,
        compatible_model: document.getElementById('compatible_model').value,
        category_id: document.getElementById('category_id').value,
        unit_price: document.getElementById('unit_price').value,
        stock_qty: document.getElementById('stock_qty').value,
        supplier_name: document.getElementById('supplier_name').value
    };

    const res = await fetch('/api/accessories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });

    if (res.ok) {
        e.target.reset();
        loadAccessories();
        loadSummary();
    } else {
        const err = await res.json();
        alert('Error: ' + err.error);
    }
});

async function editItem(id, currentPrice, currentStock) {
    const newPrice = prompt('Enter new Unit Price (Rs.):', currentPrice);
    if (newPrice === null) return;
    const newStock = prompt('Enter new Stock Quantity:', currentStock);
    if (newStock === null) return;

    const res = await fetch(`/api/accessories/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ unit_price: Number(newPrice), stock_qty: Number(newStock) })
    });

    if (res.ok) {
        loadAccessories();
        loadSummary();
    }
}

async function deleteItem(id) {
    if (!confirm('Are you sure you want to delete this accessory?')) return;
    const res = await fetch(`/api/accessories/${id}`, { method: 'DELETE' });
    if (res.ok) {
        loadAccessories();
        loadSummary();
    }
}

async function loadSummary() {
    const res = await fetch('/api/report/summary');
    const rows = await res.json();
    const tbody = document.getElementById('summaryTable');
    tbody.innerHTML = '';

    rows.forEach(r => {
        tbody.innerHTML += `
            <tr>
                <td><strong>${r.category_name}</strong></td>
                <td>${r.aisle_no}</td>
                <td>${r.product_count}</td>
                <td>${r.total_units}</td>
                <td>Rs. ${Number(r.total_value).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
            </tr>
        `;
    });
}