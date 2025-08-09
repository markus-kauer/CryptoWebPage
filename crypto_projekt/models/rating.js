const { Model, DataTypes } = require('sequelize');
const sequelize = require('../config/database');

class Rating extends Model { }

Rating.init({
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    visitor_id: { type: DataTypes.STRING, allowNull: false },
    entityId: { type: DataTypes.INTEGER, allowNull: false },
    type: {
        type: DataTypes.ENUM('project', 'learning'),
        allowNull: false
    },
    rating: { type: DataTypes.ENUM('up', 'down'), allowNull: false },
}, {
    sequelize,
    timestamps: true,
    modelName: 'rating',
    tableName: 'ratings',
});

module.exports = Rating;
