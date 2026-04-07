const express =require('express');

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const feedback = [];

app.get('/', (req, res)=>{
    res.send('Congratulationl Vour Express server is running successfull');
});
app.get('/form',(req, res)=>{
    res.send(`
     <!DOCTYPE html>
<html>
<head>
    <title>Feedback Form</title>
    <style>
        body { font-family: Arial; background-color: #f4f4f4; }
        .container {
            width: 400px;
            margin: 50px auto;
            padding: 20px;
            background: white;
            border-radius: 5px;
            box-shadow: 0 0 10px gray;
        }
        input, textarea, select {
            width: 100%;
            padding: 8px;
            margin: 8px 0;
        }
        button {
            background: #28a745;
            color: white;
            padding: 10px;
            border: none;
            cursor: pointer;
        }
        button:hover { background: #218838; }
    </style>
</head>
<body>
    <div class="container">
        <h2>Feedback Form</h2>
        <form action="/submit" method="POST">
            <label>Name:</label>
            <input type="text" name="name" required>

            <label>Email:</label>
            <input type="email" name="email" required>

            <label>Rating:</label>
            <select name="rating" required>
                <option value="">Select</option>
                <option value="5">⭐⭐⭐⭐⭐ - Excellent</option>
                <option value="4">⭐⭐⭐⭐ - Good</option>
                <option value="3">⭐⭐⭐ - Average</option>
                <option value="2">⭐⭐ - Poor</option>
                <option value="1">⭐ - Very Poor</option>
            </select>

            <label>Message:</label>
            <textarea name="message" rows="4" required></textarea>

            <button type="submit">Submit Feedback</button>
        </form>
    </div>
</body>
</html>
        
        `);
});

// Admin credentials (in production, use proper authentication)
const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'admin123'
};

// Admin login page
app.get('/admin', (req, res) => {
    res.send(`
    <!DOCTYPE html>
<html>
<head>
    <title>Admin Login</title>
    <style>
        body { font-family: Arial; background-color: #f4f4f4; }
        .container {
            width: 400px;
            margin: 50px auto;
            padding: 20px;
            background: white;
            border-radius: 5px;
            box-shadow: 0 0 10px gray;
        }
        input {
            width: 100%;
            padding: 8px;
            margin: 8px 0;
        }
        button {
            background: #007bff;
            color: white;
            padding: 10px;
            border: none;
            cursor: pointer;
            width: 100%;
        }
        button:hover { background: #0056b3; }
    </style>
</head>
<body>
    <div class="container">
        <h2>Admin Login</h2>
        <form action="/admin/login" method="POST">
            <label>Username:</label>
            <input type="text" name="username" required>
            <label>Password:</label>
            <input type="password" name="password" required>
            <button type="submit">Login</button>
        </form>
    </div>
</body>
</html>
    `);
});

// Admin login handler
app.post('/admin/login', (req, res) => {
    const { username, password } = req.body;
    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
        res.send(`
            <!DOCTYPE html>
<html>
<head>
    <title>Admin Dashboard</title>
    <style>
        body { font-family: Arial; background-color: #f4f4f4; }
        .container { width: 90%; margin: 20px auto; }
        table { width: 100%; border-collapse: collapse; background: white; }
        th, td { padding: 12px; border: 1px solid #ddd; text-align: left; }
        th { background: #007bff; color: white; }
        .delete-btn { background: #dc3545; color: white; padding: 5px 10px; border: none; cursor: pointer; }
        .delete-btn:hover { background: #c82333; }
        .rating-5 { color: #28a745; }
        .rating-4 { color: #20c997; }
        .rating-3 { color: #ffc107; }
        .rating-2 { color: #fd7e14; }
        .rating-1 { color: #dc3545; }
    </style>
</head>
<body>
    <div class="container">
        <h2>Admin Dashboard - Feedback Submissions</h2>
        <p><a href="/admin">Refresh</a> | <a href="/">Back to Home</a></p>
        <table>
            <thead>
                <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Rating</th>
                    <th>Message</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody id="feedbackTable">
                Loading...
            </tbody>
        </table>
        <script>
            async function loadFeedback() {
                const response = await fetch('/admin/feedback');
                const data = await response.json();
                const tbody = document.getElementById('feedbackTable');
                if (data.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="5">No feedback submissions yet.</td></tr>';
                } else {
                    tbody.innerHTML = data.map((item, index) => 
                        '<tr>' +
                        '<td>' + item.name + '</td>' +
                        '<td>' + item.email + '</td>' +
                        '<td class="rating-' + item.rating + '">' + '⭐'.repeat(item.rating) + ' (' + item.rating + ')</td>' +
                        '<td>' + item.message + '</td>' +
                        '<td><button class="delete-btn" onclick="deleteFeedback(' + index + ')">Delete</button></td>' +
                        '</tr>'
                    ).join('');
                }
            }
            async function deleteFeedback(index) {
                if (confirm('Are you sure you want to delete this feedback?')) {
                    await fetch('/admin/feedback/' + index, { method: 'DELETE' });
                    loadFeedback();
                }
            }
            loadFeedback();
        </script>
    </div>
</body>
</html>
        `);
    } else {
        res.send('Invalid credentials. <a href="/admin">Try again</a>');
    }
});

// Get all feedback (admin only - simple protection)
app.get('/admin/feedback', (req, res) => {
    res.json(feedback);
});

// Delete feedback (admin only)
app.delete('/admin/feedback/:index', (req, res) => {
    const index = parseInt(req.params.index);
    if (index >= 0 && index < feedback.length) {
        feedback.splice(index, 1);
        res.json({ success: true });
    } else {
        res.status(404).json({ error: 'Feedback not found' });
    }
});

// Update submit handler to store feedback
app.post('/submit', (req, res) =>{
    feedback.push(req.body);
    res.send('Form submitted by ' + req.body.name + '. <a href="/form">Submit another</a>');
});

app.listen(3000, () =>{
    console.log('Server is running on port 3000');
});
