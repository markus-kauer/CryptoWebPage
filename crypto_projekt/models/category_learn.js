const { Model, DataTypes } = require('sequelize');
const sequelize = require('../config/database');

class CategoryLearning extends Model { }

CategoryLearning.init({
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, unique: true },
    name: { type: DataTypes.STRING, allowNull: false, unique: true },
    orderIndex: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
    },
}, {
    sequelize,
    timestamps: true,
    modelName: 'categoryLearning',
});

module.exports = CategoryLearning;

