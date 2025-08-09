const Joi = require('joi');

const idSchema = Joi.object({
    id: Joi.number().integer().positive().required().messages({
        "number.base": "ID muss eine Zahl sein.",
        "number.integer": "ID muss eine Ganzzahl sein.",
        "number.positive": "ID muss eine positive Zahl sein.",
        "any.required": "ID ist erforderlich."
    })
});

const sessionSchema = Joi.object({
    user: Joi.object({
        id: Joi.number().integer().positive().required(),
        role: Joi.string().valid('admin', 'user').required(),
        name: Joi.string().max(100).optional()
    }).required(),
    cookie: Joi.any().optional()
});


const loginSchemas = {
    login: Joi.object({
        username: Joi.string().min(3).max(30).required().messages({
            "string.base": "Benutzername muss eine Zeichenkette sein.",
            "string.empty": "Benutzername darf nicht leer sein.",
            "string.min": "Benutzername muss mindestens {#limit} Zeichen lang sein.",
            "string.max": "Benutzername darf maximal {#limit} Zeichen lang sein.",
            "any.required": "Benutzername ist erforderlich."
        }),
        password: Joi.string()
            .min(8)
            .max(50)
            .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/)
            .required()
            .messages({
                "string.pattern.base": "Das Passwort muss mindestens einen Großbuchstaben, eine Zahl und ein Sonderzeichen enthalten.",
                "string.empty": "Passwort darf nicht leer sein.",
                "any.required": "Passwort ist erforderlich."
            }),
    }),
};

const projectSchemas = {
    getProject: Joi.object({
        id: Joi.number().integer().required(),
    }),
    createProject: Joi.object({
        name: Joi.string().max(255).required(),
        link: Joi.string().uri().required(),
        categoryId: Joi.number().integer().required(),
        description: Joi.string().max(500).allow(''),
        subcategories: Joi.array().items(Joi.number().integer()).required(),
    }),
    editProject: Joi.object({
        id: Joi.number().integer().required(),
        name: Joi.string().max(255).required(),
        link: Joi.string().uri().required(),
        categoryId: Joi.number().integer().required(),
        description: Joi.string().max(500).allow(''),
        subcategories: Joi.array().items(Joi.number().integer()).required(),
    }),
    deleteProject: Joi.object({
        id: Joi.number().integer().required(),
    }),
};

const learningSchemas = {
    getLearning: Joi.object({
        id: Joi.number().integer().required(),
    }),
    createLearning: Joi.object({
        name: Joi.string().max(255).required(),
        categoryId: Joi.number().integer().required(),
        description: Joi.string().max(500).allow(''),
        subcategories: Joi.array().items(Joi.number().integer()).allow(''),
    }),
    editLearning: Joi.object({
        id: Joi.number().integer().required(),
        name: Joi.string().max(255).required(),
        categoryId: Joi.number().integer().required(),
        subcategories: Joi.array().items(Joi.number().integer()).allow(''),
    }),
    deleteLearning: Joi.object({
        id: Joi.number().integer().required(),
    }),
};

// Kategorie-Validierungen
const categorySchemas = {
    getCategory: Joi.object({
        id: Joi.number().integer().required(), // ID aus URL-Parametern validieren
    }),
    createCategory: Joi.object({
        name: Joi.string().max(100).required(),
        description: Joi.string().max(255).allow(''),
    }),
    editCategory: Joi.object({
        id: Joi.number().integer().required(),
        name: Joi.string().max(100).required(),
        description: Joi.string().max(255).allow(''),
    }),
    deleteCategory: Joi.object({
        id: Joi.number().integer().required(),
    }),
};

const subCategorySchemas = {
    createSubCategory: Joi.object({
        name: Joi.string().max(100).required().messages({
            'string.base': 'Name muss eine Zeichenkette sein.',
            'string.empty': 'Name darf nicht leer sein.',
            'any.required': 'Name ist erforderlich.',
        }),
        type: Joi.string().valid('learningSubcategory', 'projectSubcategory').required().messages({
            'string.base': 'Typ muss eine Zeichenkette sein.',
            'any.only': 'Typ muss entweder "learning" oder "project" sein.',
            'any.required': 'Typ ist erforderlich.',
        }),
    }),
    editSubCategory: Joi.object({
        id: Joi.number().integer().required(),
        name: Joi.string().max(100).required(),
        type: Joi.string().valid('project', 'learning').allow(null),
    }),
    getSubCategory: Joi.object({
        type: Joi.string().valid('learningSubcategory', 'projectSubcategory').required().messages({
            'string.base': 'Typ muss eine Zeichenkette sein.',
            'any.only': 'Typ muss entweder "learning" oder "project" sein.',
            'any.required': 'Typ ist erforderlich.',
        }),
        id: Joi.number().integer(),
    }),
    deleteSubCategory: Joi.object({
        id: Joi.number().integer().required(),
    }),
};

const dateCheck = Joi.alternatives().try(
    Joi.date().iso(),
    Joi.string().pattern(/^(\d{2})\.(\d{2})\.(\d{4})$/)
).required().messages({
    'alternatives.types': 'Datum muss im Format YYYY-MM-DD (ISO) oder DD.MM.YYYY (deutsch) sein.',
    'any.required': 'Datum ist erforderlich.',
});

const cryptoEventSchemas = {
    createCryptoEvent: Joi.object({
        name: Joi.string().max(100).required(),
        date: dateCheck,
        description: Joi.string().max(1000).allow(''),
        url: Joi.string().uri().required(),
    }),

    editCryptoEvent: Joi.object({
        id: Joi.number().integer().positive().required(),
        name: Joi.string().max(100).optional(),
        date: Joi.date().iso().optional(),
        description: Joi.string().max(1000).allow('').optional(),
        url: Joi.string().uri().optional(),
    }),

    deleteCryptoEvent: Joi.object({
        id: Joi.number().integer().positive().required(),
    }),

    getCryptoEvent: Joi.object({
        id: Joi.number().integer().positive().required(),
    }),
};
const updateOrderSchema = Joi.object({
    updatedOrder: Joi.array().items(
        Joi.object({
            categoryLearningId: Joi.number().integer().positive().optional(),
            categoryId: Joi.number().integer().positive().optional(),
            learningId: Joi.number().integer().positive().optional(),
            orderIndex: Joi.number().integer().required(),
        })
    ).min(1).required(),
});

const newestProjectSchemas = {
    getNewestProject: Joi.object({
        id: Joi.number().integer().positive().required().messages({
            "number.base": "ID muss eine Zahl sein.",
            "number.integer": "ID muss eine Ganzzahl sein.",
            "number.positive": "ID muss eine positive Zahl sein.",
            "any.required": "ID ist erforderlich."
        })
    }),

    createNewestProject: Joi.object({
        name: Joi.string().max(255).required().messages({
            "string.base": "Name muss eine Zeichenkette sein.",
            "string.empty": "Name darf nicht leer sein.",
            "any.required": "Name ist erforderlich."
        }),
        description: Joi.string().max(1000).allow('').messages({
            "string.base": "Beschreibung muss eine Zeichenkette sein.",
            "string.max": "Beschreibung darf maximal {#limit} Zeichen lang sein."
        }),
        link: Joi.string().uri().required().messages({
            "string.uri": "Link muss eine gültige URL sein.",
            "any.required": "Link ist erforderlich."
        }),
        image: Joi.any().optional(),
        pdf: Joi.any().optional(),
    }),

    editNewestProject: Joi.object({
        id: Joi.number().integer().positive().required(),
        name: Joi.string().max(255).optional(),
        description: Joi.string().max(1000).allow('').optional(),
        link: Joi.string().uri().optional(),
        image: Joi.any().optional(),
        pdf: Joi.any().optional(),
    }),

    deleteNewestProject: Joi.object({
        id: Joi.number().integer().positive().required(),
    }),
};

const schemas = {
    ...loginSchemas,
    ...projectSchemas,
    ...learningSchemas,
    ...categorySchemas,
    ...subCategorySchemas,
    ...cryptoEventSchemas,
    ...newestProjectSchemas,
    id: idSchema,
    session: sessionSchema,
    updateOrder: updateOrderSchema,
};


function validate(type, data) {
    const schema = schemas[type];
    if (!schema) {
        throw new Error(`Validation schema for type "${type}" not found.`);
    }

    const { error, value } = schema.validate(data, { abortEarly: false });
    if (error) {
        return { success: false, errors: error.details.map(err => err.message) };
    }
    return { success: true, value };
}


module.exports = { validate };
