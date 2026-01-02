# Quick Start Guide

Get the Book Recommendation API up and running in 5 minutes!

## Prerequisites Check

Before starting, ensure you have:
- [ ] Node.js (v18+) installed: `node --version`
- [ ] Neo4j Database installed and running
- [ ] npm installed: `npm --version`

## Step-by-Step Setup

### 1. Install Dependencies (1 minute)

```bash
cd backend
npm install
```

### 2. Start Neo4j (if not already running)

**Desktop:** Open Neo4j Desktop and start your database

**Docker:**
```bash
docker run -d \
  --name neo4j \
  -p 7474:7474 -p 7687:7687 \
  -e NEO4J_AUTH=neo4j/password \
  neo4j:latest
```

**Verify Neo4j is running:** Visit http://localhost:7474

### 3. Configure Environment Variables (30 seconds)

The `.env` file is already created. Update if needed:

```env
NEO4J_URI=neo4j://localhost:7687
NEO4J_USERNAME=neo4j
NEO4J_PASSWORD=password  # Change this if different

JWT_SECRET=supersecretkey123456789
```

### 4. Start the Application (30 seconds)

```bash
npm run start:dev
```

You should see:
```
Application is running on: http://localhost:3000
Swagger documentation available at: http://localhost:3000/api
Neo4j connection established successfully
Database constraints created successfully
```

### 5. Seed Sample Data (Optional, 30 seconds)

Open a new terminal and run:

```bash
npm run seed
```

This creates:
- 1 admin user
- 3 regular users
- 7 categories
- 8 books
- Sample interactions

### 6. Test the API (1 minute)

#### Option A: Use Swagger UI (Recommended)
1. Open browser: http://localhost:3000/api
2. Click "Authorize" button
3. Login to get token (see below)
4. Paste token and click "Authorize"
5. Try any endpoint!

#### Option B: Use cURL

**Login:**
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"alice","password":"password123"}'
```

Copy the `accessToken` from response.

**Get Books:**
```bash
curl http://localhost:3000/books
```

**Get Recommendations:**
```bash
curl -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  http://localhost:3000/recommendations/for-me
```

## Verify Everything Works

Run these quick tests:

### Test 1: Public Endpoint
```bash
curl http://localhost:3000/books
```
✅ Should return paginated books list

### Test 2: Authentication
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"alice","password":"password123"}'
```
✅ Should return user object and accessToken

### Test 3: Protected Endpoint
```bash
# Replace TOKEN with actual token from Test 2
curl -H "Authorization: Bearer TOKEN" \
  http://localhost:3000/users/profile
```
✅ Should return user profile with stats

### Test 4: Recommendations
```bash
curl -H "Authorization: Bearer TOKEN" \
  http://localhost:3000/recommendations/for-me
```
✅ Should return personalized book recommendations

## Test Credentials (After Seeding)

### Admin User
- **Username:** `admin`
- **Password:** `admin123`
- **Permissions:** Can create/update/delete books and categories

### Regular Users
- **Username:** `alice`, `bob`, or `charlie`
- **Password:** `password123` (all users)
- **Permissions:** Can interact with books, get recommendations

## Common Issues & Solutions

### Issue: "Failed to connect to Neo4j"
**Solution:** 
- Check Neo4j is running: http://localhost:7474
- Verify credentials in `.env` match your Neo4j setup
- Check port 7687 is not blocked

### Issue: "EADDRINUSE: address already in use :::3000"
**Solution:** 
- Change PORT in `.env` to another port (e.g., 3001)
- Or kill the process using port 3000

### Issue: "401 Unauthorized"
**Solution:**
- Make sure you're including the JWT token in the Authorization header
- Token format: `Authorization: Bearer <token>`
- Check token hasn't expired (default: 24h)

### Issue: No recommendations returned
**Solution:**
- Need interactions first! React to some books (LIKES/LOVES)
- Or use seed data which includes sample interactions
- Recommendations based on collaborative filtering need user data

## Next Steps

Now that everything is running:

1. **Explore the API:** Visit http://localhost:3000/api for interactive docs
2. **Read the Guides:**
   - [README.md](README.md) - Complete feature documentation
   - [API_TESTING_GUIDE.md](API_TESTING_GUIDE.md) - Detailed API examples
   - [IMPLEMENTATION_SUMMARY.md](IMPLEMENTATION_SUMMARY.md) - Technical details

3. **Try the features:**
   - Register a new user
   - Browse and search books
   - React to books (LIKES/LOVES/HATES)
   - Add favorites
   - Get personalized recommendations
   - View book analytics

4. **Admin features** (login as admin):
   - Create new books
   - Create categories
   - Assign books to categories
   - Manage users

## Development Tips

### Watch Mode
The app runs in watch mode by default with `npm run start:dev`. Any code changes will trigger automatic reload.

### View Logs
All console logs appear in the terminal where you ran `npm run start:dev`

### Neo4j Browser
Access Neo4j Browser at http://localhost:7474 to:
- Run Cypher queries
- Visualize graph relationships
- Monitor database performance

### Useful Cypher Queries

**View all nodes:**
```cypher
MATCH (n) RETURN n LIMIT 25
```

**View user interactions:**
```cypher
MATCH (u:User)-[r]->(b:Book)
RETURN u.username, type(r), b.title
```

**See recommendation graph:**
```cypher
MATCH path = (u:User {username: 'alice'})-[r:LOVES|LIKES]->(b:Book)<-[r2:LOVES|LIKES]-(u2:User)-[r3:LOVES|LIKES]->(b2:Book)
WHERE NOT EXISTS((u)-[:LOVES|LIKES]->(b2))
RETURN path
LIMIT 50
```

## Support

- **Swagger UI:** http://localhost:3000/api (interactive docs)
- **Neo4j Browser:** http://localhost:7474
- **Documentation:** See README.md and API_TESTING_GUIDE.md

Happy coding! 🚀📚
