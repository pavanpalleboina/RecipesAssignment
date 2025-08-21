const express = require("express")
const bodyParser = require("body-parser")
const mysql = require('mysql2/promise');

const app = express()
app.use(bodyParser.json())

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'ironman@2023',
  database: 'recipedb',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

app.get('/api/recipesFromDB', async (req, res) => {
  try {
    // Get query params with defaults
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const [recipes] = await pool.query(
      `SELECT * FROM recipes ORDER BY rating DESC LIMIT ? OFFSET ?`,
      [limit, offset]
    );

    res.json({
      page,
      limit,
      results: recipes
    });
  } catch (err) {
    console.error('Error fetching recipes:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.get('/api/recipes', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    // Total count for pagination
    const [[{ count }]] = await pool.query(`SELECT COUNT(*) AS count FROM recipes`);

    // Get paginated recipes
    const [recipes] = await pool.query(
      `SELECT id, title, cuisine, rating, prep_time, cook_time, total_time, description, serves 
       FROM recipes 
       ORDER BY rating DESC 
       LIMIT ? OFFSET ?`,
      [limit, offset]
    );

    // Get nutrients for all fetched recipes
    const recipeIds = recipes.map(r => r.id);
    let nutrientsMap = {};

    if (recipeIds.length > 0) {
      const [nutrientsRows] = await pool.query(
        `SELECT recipe_id, calories, carbohydrateContent, cholesterolContent, fiberContent, 
                proteinContent, saturatedFatContent, sodiumContent, sugarContent, fatContent
         FROM nutrients 
         WHERE recipe_id IN (?)`,
        [recipeIds]
      );

      // Map nutrients by recipe_id
      nutrientsRows.forEach(row => {
        nutrientsMap[row.recipe_id] = {
          calories: row.calories,
          carbohydrateContent: row.carbohydrateContent,
          cholesterolContent: row.cholesterolContent,
          fiberContent: row.fiberContent,
          proteinContent: row.proteinContent,
          saturatedFatContent: row.saturatedFatContent,
          sodiumContent: row.sodiumContent,
          sugarContent: row.sugarContent,
          fatContent: row.fatContent
        };
      });
    }

    // Combine recipes with nutrients
    const result = recipes.map(recipe => ({
      ...recipe,
      nutrients: nutrientsMap[recipe.id] || {}
    }));

    // Final response
    res.json({
      page,
      limit,
      total: count,
      data: result
    });

  } catch (err) {
    console.error('Error fetching recipes:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.get('/api/recipes/search', async (req, res) => {
  try {
    const { title, cuisine, rating, total_time, calories } = req.query;

    // Start query
    let baseQuery = `
      SELECT r.id, r.title, r.cuisine, r.rating, r.prep_time, r.cook_time, r.total_time,
             r.description, r.serves,
             n.calories, n.carbohydrateContent, n.cholesterolContent, n.fiberContent,
             n.proteinContent, n.saturatedFatContent, n.sodiumContent, n.sugarContent, n.fatContent
      FROM recipes r
      LEFT JOIN nutrients n ON r.id = n.recipe_id
      WHERE 1=1
    `;

    const params = [];

    // Parse operator-value filters (like >=4.5)
    const parseCondition = (field, rawValue, isNumeric = true) => {
      const match = rawValue.match(/(<=|>=|=|<|>)(.+)/);
      if (!match) return;
      const [, operator, value] = match;
      baseQuery += ` AND ${field} ${operator} ? `;
      params.push(isNumeric ? Number(value.trim()) : value.trim());
    };

    // Apply filters
    if (title) {
      baseQuery += ` AND r.title LIKE ? `;
      params.push(`%${title}%`);
    }

    if (cuisine) {
      baseQuery += ` AND r.cuisine = ? `;
      params.push(cuisine);
    }

    if (rating) parseCondition('r.rating', rating);
    if (total_time) parseCondition('r.total_time', total_time);
    if (calories) parseCondition('n.calories + 0', calories, true); // Convert calories to numeric

    // Execute query
    const [rows] = await pool.query(baseQuery, params);

    const data = rows.map(row => ({
      id: row.id,
      title: row.title,
      cuisine: row.cuisine,
      rating: row.rating,
      prep_time: row.prep_time,
      cook_time: row.cook_time,
      total_time: row.total_time,
      description: row.description,
      serves: row.serves,
      nutrients: {
        calories: row.calories,
        carbohydrateContent: row.carbohydrateContent,
        cholesterolContent: row.cholesterolContent,
        fiberContent: row.fiberContent,
        proteinContent: row.proteinContent,
        saturatedFatContent: row.saturatedFatContent,
        sodiumContent: row.sodiumContent,
        sugarContent: row.sugarContent,
        fatContent: row.fatContent
      }
    }));

    res.json({ data });

  } catch (err) {
    console.error('Search API Error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});


app.listen(3000, () => {
    console.log("server is running at 3000 port")
})