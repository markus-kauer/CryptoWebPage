const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CategoryLearning = require('./category_learn');
const Learnings = require('./learnings');
const ProjectResearch = require('./project_research');
const CategoryProject = require('./category_project');
const Subcategory = require('./category_subs');

const CategoryLearning_Learnings = sequelize.define('CategoryLearning_Learnings', {
    categoryLearningId: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    learningId: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    orderIndex: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
    },
}, { timestamps: true });


const Learnings_Subcategories = sequelize.define('Learnings_Subcategories', {
    learningId: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    subcategoryId: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
}, { timestamps: true });

const CategoryProject_Projects = sequelize.define('CategoryProject_Projects', {
    categoryProjectId: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    projectId: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
}, { timestamps: true });

const ProjectResearch_Subcategories = sequelize.define('ProjectResearch_Subcategories', {
    projectId: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    subcategoryId: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
}, { timestamps: true });

CategoryLearning.belongsToMany(Learnings, {
    through: CategoryLearning_Learnings,
    as: 'learnings',
    foreignKey: 'categoryLearningId',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
});
Learnings.belongsToMany(CategoryLearning, {
    through: CategoryLearning_Learnings,
    as: 'categories',
    foreignKey: 'learningId',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
});

Learnings.belongsToMany(Subcategory, {
    through: Learnings_Subcategories,
    as: 'subcategories',
    foreignKey: 'learningId',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
});
Subcategory.belongsToMany(Learnings, {
    through: Learnings_Subcategories,
    as: 'learnings',
    foreignKey: 'subcategoryId',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
});

CategoryProject.belongsToMany(ProjectResearch, {
    through: CategoryProject_Projects,
    as: 'projects',
    foreignKey: 'categoryProjectId',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
});
ProjectResearch.belongsToMany(CategoryProject, {
    through: CategoryProject_Projects,
    as: 'categories',
    foreignKey: 'projectId',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
});

ProjectResearch.belongsToMany(Subcategory, {
    through: ProjectResearch_Subcategories,
    as: 'subcategories',
    foreignKey: 'projectId',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
});
Subcategory.belongsToMany(ProjectResearch, {
    through: ProjectResearch_Subcategories,
    as: 'projects',
    foreignKey: 'subcategoryId',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
});

CategoryLearning_Learnings.belongsTo(CategoryLearning, { as: 'categoryLearning', foreignKey: 'categoryLearningId' });
CategoryLearning_Learnings.belongsTo(Learnings, { as: 'learning', foreignKey: 'learningId' });


const Rating = require('./rating');

ProjectResearch.hasMany(Rating, {
    foreignKey: 'entityId',
    as: 'ratings',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
});

Learnings.hasMany(Rating, {
    foreignKey: 'entityId',
    as: 'ratings',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
});

Rating.belongsTo(ProjectResearch, {
    foreignKey: 'entityId',
    as: 'project',
    constraints: false,
});

Rating.belongsTo(Learnings, {
    foreignKey: 'entityId',
    as: 'learning',
    constraints: false,
});

module.exports = {
    ProjectResearch,
    Learnings,
    Rating
};

module.exports = {
    CategoryLearning,
    Learnings,
    ProjectResearch,
    CategoryProject,
    Subcategory,
    CategoryLearning_Learnings,
    Learnings_Subcategories,
    CategoryProject_Projects,
    ProjectResearch_Subcategories,
    Rating,
    sequelize,
};
