const { Model, DataTypes } = require('sequelize');
const sequelize = require('../config/database');

class CryptoEvent extends Model { }

CryptoEvent.init({
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, unique: true },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    name: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false },
    url: { type: DataTypes.STRING, allowNull: false },
}, {
    sequelize,
    timestamps: true,
    modelName: "cryptoEvent"
});

module.exports = CryptoEvent;
