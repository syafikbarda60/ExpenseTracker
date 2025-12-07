# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

# ExpenseTracker API Backend 💰

This is a RESTful API project built with [Express.js](https://expressjs.com) and [Supabase](https://supabase.com) for managing financial transactions and categories.

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Setup environment variables

   Create a `.env` file in the root directory:

   ```env
   SUPABASE_URL=your_supabase_url
   SUPABASE_KEY=your_supabase_anon_key
   PORT=3000
   ```

3. Start the server

   ```bash
   npm start
   ```

   For development with auto-reload:

   ```bash
   npm run dev
   ```

The API will be running at `http://localhost:3000`. You can test the endpoints using tools like:

- [Postman](https://www.postman.com/)
- [Insomnia](https://insomnia.rest/)
- [Thunder Client](https://www.thunderclient.com/) (VS Code extension)
- cURL commands

You can start developing by editing the files inside the **routes**, **controllers**, and **models** directories. This project follows the MVC (Model-View-Controller) pattern.

## Project structure

```
├── config/
│   └── supabaseClient.js           # Supabase configuration
├── controllers/
│   ├── transactionController.js    # Transaction business logic
│   └── categoryController.js       # Category business logic
├── models/
│   ├── transactionModel.js         # Transaction database operations
│   └── categoryModel.js            # Category database operations
├── routes/
│   ├── transactionRoutes.js        # Transaction API endpoints
│   └── categoryRoutes.js           # Category API endpoints
├── .env                             # Environment variables
├── server.js                        # Application entry point
└── package.json
```

## API Endpoints

### Transaction Endpoints

Base URL: `http://localhost:3000/api/transactions`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Get all transactions |
| GET | `/:id` | Get transaction by ID |
| GET | `/type/:type` | Get transactions by type (income/expense) |
| GET | `/statistics` | Get financial statistics |
| POST | `/` | Create new transaction |
| PUT | `/:id` | Update transaction |
| DELETE | `/:id` | Delete transaction |

### Category Endpoints

Base URL: `http://localhost:3000/api/categories`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Get all categories |
| GET | `/:id` | Get category by ID |
| GET | `/type/:type` | Get categories by type (income/expense) |
| POST | `/` | Create new category |
| PUT | `/:id` | Update category |
| DELETE | `/:id` | Delete category |

## Example usage

### Transaction Examples

**Get all transactions:**

```bash
curl http://localhost:3000/api/transactions
```

**Create a transaction:**

```bash
curl -X POST http://localhost:3000/api/transactions \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 50000,
    "type": "expense",
    "description": "Lunch",
    "date": "2024-12-07",
    "category_id": "your-category-uuid"
  }'
```

**Get statistics:**

```bash
curl http://localhost:3000/api/transactions/statistics
```

Response:

```json
{
  "income": 5000000,
  "expense": 3000000,
  "balance": 2000000,
  "total_transactions": 45
}
```

### Category Examples

**Get all categories:**

```bash
curl http://localhost:3000/api/categories
```

Response:

```json
[
  {
    "id": "uuid",
    "name": "Food & Dining",
    "icon": "🍔",
    "color": "#FF6B6B",
    "type": "expense",
    "created_at": "2024-12-07T10:00:00Z"
  },
  {
    "id": "uuid",
    "name": "Salary",
    "icon": "💰",
    "color": "#51CF66",
    "type": "income",
    "created_at": "2024-12-07T10:00:00Z"
  }
]
```

**Create a category:**

```bash
curl -X POST http://localhost:3000/api/categories \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Transportation",
    "icon": "🚗",
    "color": "#339AF0",
    "type": "expense"
  }'
```

## Database setup

This API uses Supabase as the database. You need to create two tables:

### Table: `categories`

```sql
CREATE TABLE categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  icon TEXT,
  color TEXT,
  type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Table: `transactions`

```sql
CREATE TABLE transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  amount NUMERIC NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
  description TEXT,
  date DATE NOT NULL,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Sample categories data

```sql
INSERT INTO categories (name, icon, color, type) VALUES
  ('Salary', '💰', '#51CF66', 'income'),
  ('Freelance', '💼', '#94D82D', 'income'),
  ('Investment', '📈', '#FFD43B', 'income'),
  ('Food & Dining', '🍔', '#FF6B6B', 'expense'),
  ('Transportation', '🚗', '#339AF0', 'expense'),
  ('Shopping', '🛍️', '#F783AC', 'expense'),
  ('Entertainment', '🎬', '#A78BFA', 'expense'),
  ('Bills & Utilities', '📝', '#FFA94D', 'expense'),
  ('Healthcare', '⚕️', '#FF8787', 'expense'),
  ('Education', '📚', '#4DABF7', 'expense');
```

## Request & Response Details

### Transaction Request Body

**Create Transaction:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| amount | number | Yes | Transaction amount |
| type | string | Yes | Transaction type: 'income' or 'expense' |
| description | string | No | Transaction description |
| date | string | Yes | Transaction date (YYYY-MM-DD) |
| category_id | string | Yes | Category UUID |

**Update Transaction:**

All fields are optional. Only include fields you want to update.

### Category Request Body

**Create Category:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| name | string | Yes | Category name |
| icon | string | No | Emoji icon for category |
| color | string | No | Hex color code (e.g., #FF6B6B) |
| type | string | Yes | Category type: 'income' or 'expense' |

**Update Category:**

All fields are optional. Only include fields you want to update.

## Learn more

To learn more about the technologies used in this project:

- [Express.js documentation](https://expressjs.com/): Fast, unopinionated web framework for Node.js
- [Supabase documentation](https://supabase.com/docs): Open source Firebase alternative
- [REST API best practices](https://restfulapi.net/): Learn about RESTful API design principles

## Error handling

The API uses standard HTTP status codes:

| Status Code | Description |
|------------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request - Invalid input data |
| 404 | Not Found - Resource doesn't exist |
| 500 | Internal Server Error |

Error response format:

```json
{
  "error": "Error message description"
}
```

### Common errors

**Invalid type value:**

```json
{
  "error": "type must be either 'income' or 'expense'"
}
```

**Resource not found:**

```json
{
  "error": "Transaction not found"
}
```

**Missing required fields:**

```json
{
  "error": "amount, type, and date are required fields"
}
```

## Security considerations

Before deploying to production:

- ✅ Use environment variables for sensitive data
- ✅ Implement authentication middleware (JWT, OAuth)
- ✅ Add input validation and sanitization
- ✅ Validate color codes and type values
- ✅ Enable CORS with proper configuration
- ✅ Use HTTPS in production
- ✅ Implement rate limiting
- ✅ Add request logging and monitoring
- ✅ Use prepared statements (Supabase handles this)
- ✅ Implement proper error handling

## Deployment

### Deploy to Railway

1. Install Railway CLI

   ```bash
   npm install -g @railway/cli
   ```

2. Login and deploy

   ```bash
   railway login
   railway init
   railway up
   ```

### Deploy to Render

1. Create `render.yaml` in root directory:

   ```yaml
   services:
     - type: web
       name: expensetracker-api
       env: node
       buildCommand: npm install
       startCommand: npm start
   ```

2. Connect your GitHub repository to Render

### Deploy to Vercel

1. Install Vercel CLI

   ```bash
   npm install -g vercel
   ```

2. Deploy

   ```bash
   vercel
   ```

## Join the community

- [Express.js Community](https://expressjs.com/en/resources/community.html)
- [Supabase Discord](https://discord.supabase.com/)
- [Node.js Community](https://nodejs.org/en/about/community/)

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Support

If you encounter any issues or have questions:

- Open an issue on GitHub
- Check existing issues for solutions
- Contact the maintainers

---

**Happy coding! 🚀**
