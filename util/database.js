const Sequelize = require("sequelize");

const sequelize = new Sequelize("shop_app", "root", "", {
    dialect: "mysql",
    host: "localhost"
})

module.exports = sequelize;


// const mysql = require('mysql2');

// const pool = mysql.createPool({
//     host: "localhost",
//     user: "root",
//     database: "shop_app",
//     password: ""
// })

// module.exports = pool.promise();