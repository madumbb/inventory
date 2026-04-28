const formMsg    = document.getElementById("formMsg");
const tableBody  = document.getElementById("tableBody");
const submitBtn  = document.getElementById("submitBtn");
const cancelBtn  = document.getElementById("cancelBtn");
const editIdInput = document.getElementById("editId");

function showMsg(text, type) {
    formMsg.textContent = text;
    formMsg.className   = "msg " + type;
    setTimeout(() => {
        formMsg.textContent = "";
        formMsg.className   = "msg";
    }, 3000);
}

// Load all products
async function loadProducts() {
    try {
        const res      = await fetch("/products");
        const products = await res.json();

        if (!products.length) {
            tableBody.innerHTML = `<tr><td colspan="5" class="empty">No products yet. Add one above.</td></tr>`;
            return;
        }

        tableBody.innerHTML = products.map((p, i) => `
            <tr>
                <td>${i + 1}</td>
                <td>${p.productName}</td>
                <td>${p.quantity}</td>
                <td>&#8369;${parseFloat(p.price).toFixed(2)}</td>
                <td>
                    <button class="edit-btn" onclick="editProduct('${p._id}', \`${p.productName}\`, ${p.quantity}, ${p.price})">Edit</button>
                    <button class="delete-btn" onclick="deleteProduct('${p._id}')">Delete</button>
                </td>
            </tr>
        `).join("");
    } catch (err) {
        console.error(err);
        tableBody.innerHTML = `<tr><td colspan="5" class="empty">Failed to load products. Make sure the server is running.</td></tr>`;
    }
}

// Add or Update product
document.getElementById("productForm").addEventListener("submit", async function(e) {
    e.preventDefault();

    const productName = document.getElementById("productName").value.trim();
    const quantity    = document.getElementById("quantity").value.trim();
    const price       = document.getElementById("price").value.trim();
    const editId      = editIdInput.value;

    if (!productName || !quantity || !price) {
        showMsg("Please fill in all fields.", "error");
        return;
    }

    try {
        const isEdit = editId !== "";
        const url    = isEdit ? `/products/${editId}` : "/products";
        const method = isEdit ? "PUT" : "POST";

        const res = await fetch(url, {
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                productName,
                quantity: Number(quantity),
                price:    Number(price)
            })
        });

        const data = await res.json();
        const ok   = data.message.toLowerCase().includes("success");

        showMsg(data.message, ok ? "success" : "error");

        if (ok) {
            resetForm();
            loadProducts();
        }
    } catch (err) {
        console.error(err);
        showMsg("Cannot connect to server. Make sure node server.js is running.", "error");
    }
});

// Populate form for editing
function editProduct(id, productName, quantity, price) {
    document.getElementById("productName").value = productName;
    document.getElementById("quantity").value    = quantity;
    document.getElementById("price").value       = price;
    editIdInput.value       = id;
    submitBtn.textContent   = "Update Product";
    cancelBtn.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
}

// Delete product
async function deleteProduct(id) {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
        const res  = await fetch(`/products/${id}`, { method: "DELETE" });
        const data = await res.json();
        const ok   = data.message.toLowerCase().includes("success");
        showMsg(data.message, ok ? "success" : "error");
        if (ok) loadProducts();
    } catch (err) {
        console.error(err);
        showMsg("Failed to delete product.", "error");
    }
}

// Cancel edit
cancelBtn.addEventListener("click", resetForm);

function resetForm() {
    document.getElementById("productForm").reset();
    editIdInput.value     = "";
    submitBtn.textContent = "Add Product";
    cancelBtn.classList.add("hidden");
}

// Initial load
loadProducts();