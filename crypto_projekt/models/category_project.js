const { Model, DataTypes } = require('sequelize');
const sequelize = require('../config/database');

class CategoryProject extends Model { }

CategoryProject.init({
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, unique: true },
    name: { type: DataTypes.STRING, allowNull: false, unique: true },
}, {
    sequelize,
    timestamps: true,
    modelName: 'categoryProject',
});

module.exports = CategoryProject;