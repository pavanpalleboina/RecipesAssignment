CREATE database recipedb;
USE recipedb;

CREATE TABLE recipes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    continent VARCHAR(100),
    country_state VARCHAR(100),
    cuisine VARCHAR(100),
    title VARCHAR(255),
    url TEXT,
    rating FLOAT,
    total_time INT,
    prep_time INT,
    cook_time INT,
    description TEXT,
    serves VARCHAR(50)
);


CREATE TABLE ingredients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    recipe_id INT,
    ingredient TEXT,
    FOREIGN KEY (recipe_id) REFERENCES recipes(id)
);

CREATE TABLE instructions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    recipe_id INT,
    step_number INT,
    instruction TEXT,
    FOREIGN KEY (recipe_id) REFERENCES recipes(id)
);

CREATE TABLE nutrients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    recipe_id INT,
    calories VARCHAR(50),
    carbohydrateContent VARCHAR(50),
    cholesterolContent VARCHAR(50),
    fiberContent VARCHAR(50),
    proteinContent VARCHAR(50),
    saturatedFatContent VARCHAR(50),
    sodiumContent VARCHAR(50),
    sugarContent VARCHAR(50),
    fatContent VARCHAR(50),
    unsaturatedFatContent VARCHAR(50),
    FOREIGN KEY (recipe_id) REFERENCES recipes(id)
);
