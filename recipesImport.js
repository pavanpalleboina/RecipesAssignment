const mysql = require('mysql2/promise');
const fs = require('fs');
const {cleanValue} = require('./helper.js')

let raw = fs.readFileSync('./US_recipes.json', 'utf8')

// Replace all NaN with null
raw = raw.replace(/\bNaN\b/g, 'null');

// Now safely parse it
const data = JSON.parse(raw);

// MySQL connection config
const config ={
    host: 'localhost',
    user: 'root',
    password: 'ironman@2023',
    database: 'recipedb'
}

async function insertData() {
    const connection = await mysql.createConnection(config);
    console.log("connected db :", connection)

    for (let key in data) {
        const recipe = data[key];

        // Insert into main recipes table
        const [recipeResult] = await connection.execute(
            `INSERT INTO recipes 
            (continent, country_state, cuisine, title, url, rating, total_time, prep_time, cook_time, description, serves) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
            cleanValue(recipe.Contient),
            cleanValue(recipe.Country_State),
            cleanValue(recipe.cuisine),
            cleanValue(recipe.title),
            cleanValue(recipe.URL),
            cleanValue(recipe.rating),
            cleanValue(recipe.total_time),
            cleanValue(recipe.prep_time),
            cleanValue(recipe.cook_time),
            cleanValue(recipe.description),
            cleanValue(recipe.serves)
            ]
        );

        const recipeId = recipeResult.insertId;

        // Insert ingredients
        for (let ing of recipe.ingredients) {
            await connection.execute(
                `INSERT INTO ingredients (recipe_id, ingredient) VALUES (?, ?)`,
                [recipeId, ing]
            );
        }

        // Insert instructions
        recipe.instructions.forEach(async (inst, index) => {
            await connection.execute(
                `INSERT INTO instructions (recipe_id, step_number, instruction) VALUES (?, ?, ?)`,
                [recipeId, index + 1, inst]
            );
        });

        // Insert nutrients
        const n = recipe.nutrients || {};
        await connection.execute(
            `INSERT INTO nutrients 
            (recipe_id, calories, carbohydrateContent, cholesterolContent, fiberContent, proteinContent, saturatedFatContent, sodiumContent, sugarContent, fatContent, unsaturatedFatContent)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                recipeId,
                cleanValue(n.calories),
        cleanValue(n.carbohydrateContent),
        cleanValue(n.cholesterolContent),
        cleanValue(n.fiberContent),
        cleanValue(n.proteinContent),
        cleanValue(n.saturatedFatContent),
        cleanValue(n.sodiumContent),
        cleanValue(n.sugarContent),
        cleanValue(n.fatContent),
        cleanValue(n.unsaturatedFatContent)
            ]
        );
    }

    console.log("Data inserted successfully.");
    await connection.end();
}

insertData().catch(console.error);
