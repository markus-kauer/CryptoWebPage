const { Model, DataTypes } = require("sequelize");
const sequelize = require("../config/database");

class QuizCategory extends Model { }
QuizCategory.init(
    {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        name: { type: DataTypes.STRING, allowNull: false },
    },
    {
        sequelize,
        timestamps: false,
        tableName: "quizcategories", // Name der Tabelle angepasst
    }
);

class Quiz extends Model { }
Quiz.init(
    {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        category_id: { type: DataTypes.INTEGER, allowNull: false },
        question_text: { type: DataTypes.STRING, allowNull: false },
    },
    {
        sequelize,
        timestamps: false,
        tableName: "questions",
    }
);

class Answer extends Model { }
Answer.init(
    {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        question_id: { type: DataTypes.INTEGER, allowNull: false },
        answer_text: { type: DataTypes.STRING, allowNull: false },
        is_correct: { type: DataTypes.BOOLEAN, allowNull: false },
    },
    {
        sequelize,
        timestamps: false,
        tableName: "answers",
    }
);

// Beziehungen setzen
QuizCategory.hasMany(Quiz, { foreignKey: "category_id", as: "questions" });
Quiz.belongsTo(QuizCategory, { foreignKey: "category_id" });
Quiz.hasMany(Answer, { foreignKey: "question_id", as: "answers" });
Answer.belongsTo(Quiz, { foreignKey: "question_id" });

module.exports = { QuizCategory, Quiz, Answer };
