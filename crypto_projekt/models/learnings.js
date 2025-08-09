const { Model, DataTypes } = require('sequelize');
const sequelize = require('../config/database');

class Learnings extends Model { }

Learnings.init({
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false, unique: true },
    imagePath: { type: DataTypes.STRING, allowNull: true },
    pdfPath: { type: DataTypes.STRING, allowNull: true },
    thumbsUp: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    thumbsDown: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
}, {
    sequelize,
    timestamps: true,
    modelName: 'learnings',
    tableName: 'learnings',
});

module.exports = Learnings;
