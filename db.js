const mySql = require('mysql2')
const db = {
    host: 'localhost',
    user: 'root',
    password: 'ironman@2023',
    database: 'myappdb'
}

db.getConnection((err, connection) => {
    if (err) {
        console.log("MySQL connection failed")
    } else {
        console.log("connected to MySQL database")
        connection.release()
    }
})

module.exports = db