const { Model, DataTypes } = require('sequelize');
const sequelize = require('../config/database');

class Subcategory extends Model { }

Subcategory.init({
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false, unique: true },
    type: {
        type: DataTypes.ENUM('learningSubcategory', 'projectSubcategory'),
        allowNull: false,
    },
}, {
    sequelize,
    timestamps: true,
    modelName: 'subcategory',
});

module.exports = Subcategory;