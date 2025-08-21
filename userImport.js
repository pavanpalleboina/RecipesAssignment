const fs = require('fs')

const mySql = require('mysql2')


const db = mySql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'ironman@2023',
    database: 'myappdb'
})

const data = JSON.parse(fs.readFileSync('./data.json', 'utf-8'))

db.connect((err) => {
    if (err) {
        throw err
    }
    console.log("connected to mySql")

    data.forEach(user => {
        db.query(
            'INSERT INTO users(name,email) VALUE (?, ?)',
            [user.name,user.email],
            (err) => {
                if (err) throw err
            }
        )
    });

    console.log("inserted users data from json into MySQL DB")
})