const { Model, DataTypes } = require('sequelize');
const argon2 = require('argon2');
const sequelize = require('../config/database');

class NPCUser extends Model {
    // Passwort hashen mit Argon2
    static async hashPassword(password) {
        return argon2.hash(password);
    }

    // Passwort validieren
    async validatePassword(password) {
        return argon2.verify(this.password, password);
    }
}

NPCUser.init({
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, unique: true },
    name: { type: DataTypes.STRING, allowNull: false, unique: true },
    password: { type: DataTypes.STRING, allowNull: false },
    role: { type: DataTypes.STRING, allowNull: false, defaultValue: 'user' },
}, {
    sequelize,
    timestamps: true,
    modelName: 'NPCUser'
});

module.exports = NPCUser;
