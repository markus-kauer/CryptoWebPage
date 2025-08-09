const { Model, DataTypes } = require('sequelize');
const sequelize = require('../config/database');

class NewestProjects extends Model { }

NewestProjects.init({
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, unique: true },
    name: { type: DataTypes.STRING, allowNull: false, unique: true },
    description: { type: DataTypes.STRING, allowNull: false, unique: true },
    link: { type: DataTypes.STRING, allowNull: false },
    imagePath: { type: DataTypes.STRING, allowNull: true },
    pdfPath: { type: DataTypes.STRING, allowNull: true },

}, {
    sequelize,
    timestamps: true,
    modelName: 'newestProjects',
    tableName: 'newestProjects',
});

module.exports = NewestProjects;