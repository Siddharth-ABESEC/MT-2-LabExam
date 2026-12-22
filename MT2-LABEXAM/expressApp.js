
import express from "express";

const app = express();
app.use(express.json());

let items = [
    { id: 1, name: "Basmati Rice", category: "Grains", unit: "1 kg", price: 120, stock: 50 },
    { id: 2, name: "Toor Dal", category: "Pulses", unit: "1 kg", price: 160, stock: 5 },
    { id: 3, name: "Butter", category: "Dairy", unit: "100 g", price: 56, stock: 30 }
];

// Q1: HTML Routes
app.get("/", (req, res) => {
    res.send("<h1>Welcome to Neighbourhood Grocery Store</h1>");
});

app.get("/timings", (req, res) => {
    res.send("<h1>Grocery Store</h1><h2>Opening Hours: 8 AM to 10 PM</h2>");
});

// Q2: GET Routes
app.get("/items", (req, res) => {
    res.json(items);
});

app.get("/items/low-stock", (req, res) => {
    res.json(items.filter(i => i.stock < 10));
});

app.get("/items/:id", (req, res) => {
    const item = items.find(i => i.id === Number(req.params.id));

    if (!item) return res.status(404).json({ message: "Item not found" });

    res.json(item);
});

// Q3: POST
app.post("/items", (req, res) => {
    const { id, name, category, unit, price, stock } = req.body;

    if (id == null || !name || !category || !unit ||
        price == null || stock == null) {
        return res.status(400).json({ message: "All fields required" });
    }

    if (typeof price !== "number" || price <= 0) {
        return res.status(400).json({ message: "Invalid price" });
    }

    if (items.some(i => i.id === Number(id))) {
        return res.status(409).json({ message: "ID already exists" });
    }

    const newItem = { id: Number(id), name, category, unit, price, stock };
    items.push(newItem);

    res.status(201).json({
        message: "Item added successfully",
        item: newItem
    });
});

// PUT
app.put("/items/:id", (req, res) => {
    const item = items.find(i => i.id === Number(req.params.id));

    if (!item) return res.status(404).json({ message: "Item not found" });

    const { id, ...updates } = req.body;
    Object.assign(item, updates);

    res.json({ message: "Item updated successfully", item });
});

// DELETE
app.delete("/items/:id", (req, res) => {
    const index = items.findIndex(i => i.id === Number(req.params.id));

    if (index === -1) {
        return res.status(404).json({ message: "Item not found" });
    }

    items.splice(index, 1);
    res.json({ message: "Item deleted successfully" });
});

// Browser testing page (No Postman needed)
app.get("/test", (req, res) => {
    res.send(`
    <!DOCTYPE html>
    <html>
    <head>
        <title>Grocery API Tester</title>
        <style>
            body { font-family: Arial; padding: 25px; }
            input, select, textarea, button {
                padding: 10px; margin: 6px 0; width: 100%;
                box-sizing: border-box;
            }
            button { background: #1677d2; color: white; border: 0; cursor: pointer; }
            pre { background: #eee; padding: 15px; white-space: pre-wrap; }
        </style>
    </head>
    <body>
        <h1>Grocery Store API Tester</h1>

        <label>Method</label>
        <select id="method">
            <option>GET</option>
            <option>POST</option>
            <option>PUT</option>
            <option>DELETE</option>
        </select>

        <label>Route</label>
        <input id="route" value="/items">

        <label>JSON Body (POST/PUT)</label>
        <textarea id="body" rows="8">{
    "id": 4,
    "name": "Mustard Oil",
    "category": "Staples",
    "unit": "1 litre",
    "price": 150,
    "stock": 20
}</textarea>

        <button onclick="sendRequest()">Send Request</button>

        <h3>Response</h3>
        <pre id="result">Response will appear here</pre>

        <script>
            async function sendRequest() {
                const method = document.getElementById("method").value;
                const route = document.getElementById("route").value;
                const body = document.getElementById("body").value;

                const options = { method };

                if (method === "POST" || method === "PUT") {
                    options.headers = { "Content-Type": "application/json" };
                    options.body = body;
                }

                try {
                    const response = await fetch(route, options);
                    const data = await response.json();

                    document.getElementById("result").textContent =
                        "Status: " + response.status + "\\n" +
                        JSON.stringify(data, null, 2);
                } catch (error) {
                    document.getElementById("result").textContent =
                        error.message;
                }
            }
        </script>
    </body>
    </html>
    `);
});

// Q4: Unknown route
app.use((req, res) => {
    res.status(404).json({ message: "Route not found" });
});

// Error handling
app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400) {
        return res.status(400).json({ message: "Invalid JSON" });
    }

    res.status(500).json({ message: "Internal Server Error" });
});

app.listen(4000, () => {
    console.log("Express Server running at http://localhost:4000");
});
