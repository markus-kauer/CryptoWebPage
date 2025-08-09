const { Model, DataTypes } = require('sequelize');
const sequelize = require('../config/database');

class ProjectResearch extends Model { }

ProjectResearch.init({
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false, unique: true },
    link: { type: DataTypes.STRING, allowNull: false },
    imagePath: { type: DataTypes.STRING, allowNull: true },
    pdfPath: { type: DataTypes.STRING, allowNull: true },
    thumbsUp: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    thumbsDown: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
}, {
    sequelize,
    timestamps: true,
    modelName: 'projectResearch',
    tableName: 'projectresearches',
});

module.exports = ProjectResearch;
