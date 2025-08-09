
document.addEventListener('DOMContentLoaded', () => {

    const csrfTokenMatch = document.cookie.match(new RegExp('XSRF-TOKEN=([^;]+)'));
    if (!csrfTokenMatch) {
        document.getElementById('errorMessages').textContent = 'CSRF-Token nicht gefunden.';
        return;
    }
    const csrfToken = csrfTokenMatch[1];


    function addTableSearch(inputSelector, tableBodyId) {
        const inputField = document.querySelector(inputSelector);
        const tableBody = document.getElementById(tableBodyId);

        if (!inputField || !tableBody) {
            console.error(`Invalid selector or table ID: ${inputSelector}, ${tableBodyId}`);
            return;
        }

        inputField.addEventListener('input', () => {
            const searchValue = inputField.value.toLowerCase();

            Array.from(tableBody.getElementsByTagName('tr')).forEach((row) => {
                const cells = row.getElementsByTagName('td');
                let found = false;

                Array.from(cells).forEach((cell) => {
                    if (cell.textContent.toLowerCase().includes(searchValue)) {
                        found = true;
                    }
                });

                row.style.display = found ? '' : 'none';
            });
        });
    }

    addTableSearch('.project-search', 'project-table-body');
    addTableSearch('.project-category-search', 'project-category-table-body');
    addTableSearch('.project-subcategory-search', 'project-subcategory-table-body');

    addTableSearch('.learning-search', 'learning-table-body');
    addTableSearch('.learning-category-search', 'learning-category-table-body');
    addTableSearch('.learning-subcategory-search', 'learning-subcategory-table-body');
    addTableSearch('.crypto-event-search', 'crypto-event-table-body');
    addTableSearch('.newestProject-search', 'newestProject-table-body');


    async function sendRequest(url, method = 'GET', body = null) {
        try {

            const headers = {
                'X-CSRF-TOKEN': csrfToken,
            };

            if (body) {
                headers['Content-Type'] = 'application/json';
            }

            const response = await fetch("/dashboard" + `${url}`, {
                method,
                headers,
                body: body ? JSON.stringify(body) : null,
            });

            if (!response.ok) {
                const errorMessage = `Error ${response.status}: ${response.statusText}`;
                console.error(errorMessage);
                return null;
            }

            return response.status === 204 ? null : await response.json();
        } catch (error) {
            console.error('Request failed:', error);
            alert('An error occurred while processing your request.');
            return null;
        }
    }

    // Part of LoadData()
    function appendRow(tableBodyId, columns, actions = '') {
        const tableBody = document.getElementById(tableBodyId);
        const row = document.createElement('tr');
        row.innerHTML = columns.map((col) => `<td>${col || ''}</td>`).join('') + `<td>${actions}</td>`;
        tableBody.appendChild(row);
    }

    // Part of LoadData()
    function enableDragAndDrop(tableId, apiEndpoint) {
        const tbody = document.getElementById(tableId);
        if (!tbody) {
            console.error(`Table body with ID ${tableId} not found.`);
            return;
        }

        const rows = tbody.querySelectorAll('tr');
        let draggedRow = null;

        rows.forEach((row) => {
            row.setAttribute('draggable', true);

            row.addEventListener('dragstart', (event) => {
                draggedRow = row;
                event.dataTransfer.effectAllowed = 'move';
            });

            row.addEventListener('dragover', (event) => {
                event.preventDefault();
                const targetRow = event.target.closest('tr');

                if (draggedRow !== targetRow) {
                    const draggedIndex = Array.from(tbody.children).indexOf(draggedRow);
                    const targetIndex = Array.from(tbody.children).indexOf(targetRow);

                    if (draggedIndex > targetIndex) {
                        targetRow.before(draggedRow);
                    } else {
                        targetRow.after(draggedRow);
                    }
                }
            });

            row.addEventListener('drop', async () => {
                const updatedOrder = Array.from(tbody.children).map((row, index) => {
                    const categoryId = row.dataset.categoryId;

                    if (!categoryId || isNaN(categoryId)) {
                        console.error(` Ungültige Kategorie-ID in Zeile:`, row);
                        return null;
                    }

                    if (tableId === 'mapping-table-body') {
                        return {
                            categoryId,
                            learningId: row.dataset.learningId,
                            orderIndex: index + 1,
                        };
                    } else if (tableId === 'learning-category-table-body') {
                        return {
                            categoryId,
                            orderIndex: index + 1,
                        };
                    }
                    return null;
                }).filter(Boolean);

                try {
                    await sendRequest(apiEndpoint, 'PUT', { updatedOrder });
                } catch (error) {
                    console.error(` Fehler beim Aktualisieren der Reihenfolge für ${tableId}:`, error);
                }
            });
        });
    }

    async function loadData() {
        try {

            // --- Crypto Events ---
            const cryptoEvents = await sendRequest('/crypto-events');
            if (cryptoEvents && Array.isArray(cryptoEvents)) {
                const tableBody = document.getElementById('crypto-event-table-body');
                const container = document.getElementById('crypto-event-container');

                tableBody.innerHTML = '';

                cryptoEvents.forEach((event) => {
                    appendRow(
                        'crypto-event-table-body',
                        [
                            event.name,
                            event.date,
                            event.description,
                            `<a href="${event.url}" target="_blank">Visit</a>`,
                        ],
                        `
                    <button class="btn btn-sm btn-outline-primary edit-btn" 
                        data-id="${event.id}" 
                        data-type="cryptoEvent" 
                        data-action="edit">Edit</button>
                    <button class="btn btn-sm btn-outline-danger delete-btn" 
                        data-id="${event.id}" 
                        data-type="cryptoEvent" 
                        data-action="delete">Delete</button>
                    `
                    );
                });

                // Tabelle scrollbar machen
                const tableWrapper = container.querySelector('.table-responsive');
                if (tableBody.childElementCount > 10) {
                    tableWrapper.style.maxHeight = '400px';
                    tableWrapper.style.overflowY = 'auto';
                } else {
                    tableWrapper.style.maxHeight = 'none';
                    tableWrapper.style.overflowY = 'visible';
                }
            }

            // CategoryLearning_Learnings
            const mappings = await sendRequest('/get-category-learning-mappings');
            if (mappings && Array.isArray(mappings)) {
                const tableBody = document.getElementById('mapping-table-body');
                tableBody.innerHTML = '';

                mappings.forEach((mapping) => {
                    const categoryName = mapping.categoryLearning?.name || 'No Category Name';
                    const learningName = mapping.learning?.name || 'No Learning Name';

                    const row = document.createElement('tr');

                    row.dataset.categoryId = mapping.categoryLearningId;
                    row.dataset.learningId = mapping.learningId;

                    row.innerHTML = `
            <td>${mapping.categoryLearningId}</td>
            <td>${categoryName}</td>
            <td>${mapping.learningId}</td>
            <td>${learningName}</td>
            <td>${mapping.orderIndex}</td>
        `;
                    tableBody.appendChild(row);
                });

                enableDragAndDrop('mapping-table-body', '/update-category-learning-order');
            }

            // Load newestProject
            const newestProject = await sendRequest('/get-newest-projects');
            if (newestProject && Array.isArray(newestProject)) {
                const newestProjectTableBody = document.getElementById('newestProject-table-body');
                newestProjectTableBody.innerHTML = '';

                newestProject.forEach((project) => {
                    appendRow(
                        'newestProject-table-body',
                        [
                            project.id,
                            project.name,
                            project.description,
                            `<a href="${project.link}" target="_blank">Visit</a>`,
                            project.imagePath ? `<img src="/${project.imagePath}" width="50" alt="Image">` : 'No Image',
                            project.pdfPath ? `<a href="/${project.pdfPath}" target="_blank">View PDF</a>` : 'No PDF',
                        ],
                        `
                <button class="btn btn-sm btn-outline-primary edit-btn" 
                    data-id="${project.id}" 
                    data-type="newestProject" 
                    data-action="edit">Edit</button>
                <button class="btn btn-sm btn-outline-danger delete-btn" 
                    data-id="${project.id}" 
                    data-type="newestProject" 
                    data-action="delete">Delete</button>
                `
                    );
                });
            }

            // Load Project Categories
            const projectCategories = await sendRequest('/get-project-categories');
            if (projectCategories && Array.isArray(projectCategories)) {
                const projectCategoryDropdown = document.getElementById('project-category-id');
                const projectCategoryTableBody = document.getElementById('project-category-table-body');

                projectCategoryDropdown.innerHTML = '';
                projectCategoryTableBody.innerHTML = '';

                projectCategories.forEach((category) => {
                    projectCategoryDropdown.innerHTML += `<option value="${category.id}">${category.name}</option>`;
                    appendRow(
                        'project-category-table-body',
                        [category.name || '-'],
                        `
                    <button class="btn btn-sm btn-outline-primary edit-btn" 
                        data-id="${category.id}" 
                        data-type="projectCategory" 
                        data-action="edit">Edit</button>
                    <button class="btn btn-sm btn-outline-danger delete-btn" 
                        data-id="${category.id}" 
                        data-type="projectCategory" 
                        data-action="delete">Delete</button>
                    `
                    );
                });
            }

            // Load Project Subcategories
            const projectSubcategoriesResponse = await sendRequest('/get-subcategories/projectSubcategory');
            if (projectSubcategoriesResponse && Array.isArray(projectSubcategoriesResponse)) {
                const projectSubcategoryTableBody = document.getElementById('project-subcategory-table-body');
                const projectSubcategoryDropdown = document.getElementById('project-subcategory-id');

                projectSubcategoryTableBody.innerHTML = '';
                projectSubcategoryDropdown.innerHTML = '';

                projectSubcategoriesResponse.forEach((subcategory) => {
                    appendRow(
                        'project-subcategory-table-body',
                        [
                            subcategory.name,
                        ],
                        `
        <button class="btn btn-sm btn-outline-primary edit-btn" 
            data-id="${subcategory.id}" 
            data-type="projectSubcategory" 
            data-action="edit">Edit</button>
        <button class="btn btn-sm btn-outline-danger delete-btn" 
            data-id="${subcategory.id}" 
            data-type="projectSubcategory" 
            data-action="delete">Delete</button>
        `
                    );

                    projectSubcategoryDropdown.innerHTML += `<option value="${subcategory.id}">${subcategory.name}</option>`;
                });
            }

            // Load Projects
            const projects = await sendRequest('/get-projects');
            if (projects && Array.isArray(projects)) {
                const projectTableBody = document.getElementById('project-table-body');
                projectTableBody.innerHTML = '';

                projects.forEach((project) => {
                    appendRow(
                        'project-table-body',
                        [
                            project.id,
                            project.name,
                            project.categories?.map((cat) => cat.name).join(', ') || 'No Category',
                            project.subcategories?.map((sub) => sub.name).join(', ') || 'No Subcategories',
                            `<a href="${project.link}" target="_blank">Visit</a>`,
                            project.imagePath ? `<img src="/${project.imagePath}" width="50" alt="Image">` : 'No Image',
                            project.pdfPath ? `<a href="/${project.pdfPath}" target="_blank">View PDF</a>` : 'No PDF',
                        ],
                        `
                <button class="btn btn-sm btn-outline-primary edit-btn" 
                    data-id="${project.id}" 
                    data-type="project" 
                    data-action="edit">Edit</button>
                <button class="btn btn-sm btn-outline-danger delete-btn" 
                    data-id="${project.id}" 
                    data-type="project" 
                    data-action="delete">Delete</button>
                `
                    );
                });
            }

            const learningCategories = await sendRequest('/get-learning-categories');
            if (learningCategories && Array.isArray(learningCategories)) {
                const learningCategoryDropdown = document.getElementById('learning-category-id');
                const learningCategoryTableBody = document.getElementById('learning-category-table-body');

                learningCategoryDropdown.innerHTML = '';
                learningCategoryTableBody.innerHTML = '';

                learningCategories.forEach((category) => {
                    learningCategoryDropdown.innerHTML += `<option value="${category.id}">${category.name}</option>`;

                    const row = document.createElement('tr');

                    row.dataset.categoryId = category.id;

                    row.innerHTML = `
            <td>${category.name}</td>
            <td>${category.orderIndex}</td>
            <td>
                <button class="btn btn-sm btn-outline-primary edit-btn" 
                    data-id="${category.id}" 
                    data-type="learningCategory" 
                    data-action="edit">Edit</button>
                <button class="btn btn-sm btn-outline-danger delete-btn" 
                    data-id="${category.id}" 
                    data-type="learningCategory" 
                    data-action="delete">Delete</button>
            </td>
        `;

                    learningCategoryTableBody.appendChild(row);
                });

                enableDragAndDrop('learning-category-table-body', '/update-category-order');
            }

            // Load Learning Subcategories
            const learningSubcategoriesResponse = await sendRequest('/get-subcategories/learningSubcategory');
            if (learningSubcategoriesResponse && Array.isArray(learningSubcategoriesResponse)) {
                const learningSubcategoryTableBody = document.getElementById('learning-subcategory-table-body');
                const learningSubcategoryDropdown = document.getElementById('learning-subcategory-id');

                learningSubcategoryTableBody.innerHTML = '';
                learningSubcategoryDropdown.innerHTML = '';

                learningSubcategoriesResponse.forEach((subcategory) => {
                    appendRow(
                        'learning-subcategory-table-body',
                        [
                            subcategory.name,
                        ],
                        `
        <button class="btn btn-sm btn-outline-primary edit-btn" 
            data-id="${subcategory.id}" 
            data-type="learningSubcategory" 
            data-action="edit">Edit</button>
        <button class="btn btn-sm btn-outline-danger delete-btn" 
            data-id="${subcategory.id}" 
            data-type="learningSubcategory" 
            data-action="delete">Delete</button>
        `
                    );

                    learningSubcategoryDropdown.innerHTML += `<option value="${subcategory.id}">${subcategory.name}</option>`;
                });
            }

            // Load Learnings
            const learnings = await sendRequest('/get-learnings');
            if (learnings && Array.isArray(learnings)) {
                const learningTableBody = document.getElementById('learning-table-body');
                learningTableBody.innerHTML = '';

                learnings.forEach((learning) => {
                    appendRow(
                        'learning-table-body',
                        [
                            learning.name,
                            learning.categories?.map((cat) => cat.name).join(', ') || 'No Category',
                            learning.subcategories?.map((sub) => sub.name).join(', ') || 'No Subcategories',
                            learning.imagePath ? `<img src="/${learning.imagePath}" width="50" alt="Image">` : 'No Image',
                            learning.pdfPath ? `<a href="/${learning.pdfPath}" target="_blank">View PDF</a>` : 'No PDF',
                        ],
                        `
                <button class="btn btn-sm btn-outline-primary edit-btn" 
                    data-id="${learning.id}" 
                    data-type="learning" 
                    data-action="edit">Edit</button>
                <button class="btn btn-sm btn-outline-danger delete-btn" 
                    data-id="${learning.id}" 
                    data-type="learning" 
                    data-action="delete">Delete</button>
                `
                    );
                });
            }

            // Load Visitors 
            try {
                const secretKey = "topsecretvisitorcountkey";
                const response = await fetch(`/features/visitors/${secretKey}`);
                const data = await response.json();

                if (data.visitors) {
                    document.getElementById('visitor-count').textContent = data.visitors;
                } else {
                    document.getElementById('visitor-count').textContent = "N/A";
                }
            } catch (error) {
                console.error('Error loading visitor count:', error);
            }


        } catch (error) {
            console.error('Error loading data:', error);
        }
    }

    function initializeDropdown(dropdownId, options, selectedIds = []) {
        const dropdown = document.getElementById(dropdownId);
        if (!dropdown || !options) {
            console.error(`Dropdown with ID ${dropdownId} not found.`);
            return;
        }

        dropdown.innerHTML = '';

        options.forEach(option => {
            const optionElement = document.createElement('option');
            optionElement.value = option.id;
            optionElement.textContent = option.name;

            if (selectedIds.includes(option.id)) {
                optionElement.selected = true;
            }

            dropdown.appendChild(optionElement);
        });
    }

    // Inputs für Create, Fields für Edit
    // Multipart for File Uploads
    // Inputs for create fields
    // fields for edit fields
    const entityConfig = [
        {
            type: 'project',
            containerId: 'project-container',
            getUrl: (id) => `/get-project/${id}`,
            editUrl: (id) => `/edit-project/${id}`,
            deleteUrl: (id) => `/delete-project/${id}`,
            createUrl: '/dashboard/create-project',
            modalId: 'editProjectModal',
            formId: 'edit-project-form',
            buttonId: 'add-project-btn',
            inputs: {
                name: 'project-name',
                link: 'project-link',
                categoryId: 'project-category-id',
                subcategories: 'project-subcategory-id',
                image: 'project-image',
                pdf: 'project-pdf',
            },
            isMultipart: true,
            fields: [
                { id: 'edit-project-id', key: 'id' },
                { id: 'edit-project-name', key: 'name' },
                { id: 'edit-project-link', key: 'link' },
                { id: 'edit-project-category', key: 'categoryId' },
                { id: 'edit-project-subcategories', key: 'subcategories', isMultiSelect: true },
                { id: 'edit-project-image', key: 'image' },
                { id: 'edit-project-pdf', key: 'pdf' },
            ],
            successMessage: 'Project added successfully.',
            actions: ['create', 'edit', 'delete'],
        },
        {
            type: 'learning',
            containerId: 'learning-container',
            getUrl: (id) => `/get-learning/${id}`,
            editUrl: (id) => `/edit-learning/${id}`,
            deleteUrl: (id) => `/delete-learnings/${id}`,
            createUrl: '/dashboard/create-learning',
            modalId: 'editLearningModal',
            formId: 'edit-learning-form',
            buttonId: 'add-learning-btn',
            inputs: {
                name: 'learning-name',
                categoryId: 'learning-category-id',
                subcategories: 'learning-subcategory-id',
                image: 'learning-image',
                pdf: 'learning-pdf',
            },
            isMultipart: true,
            fields: [
                { id: 'edit-learning-id', key: 'id' },
                { id: 'edit-learning-name', key: 'name' },
                { id: 'edit-learning-category', key: 'categoryId' },
                { id: 'edit-learning-subcategories', key: 'subcategories', isMultiSelect: true },
                { id: 'edit-learning-image', key: 'image' },
                { id: 'edit-learning-pdf', key: 'pdf' },
            ],
            successMessage: 'Learning added successfully.',
            actions: ['create', 'edit', 'delete'],
        },
        {
            type: 'newestProject',
            containerId: 'newestProject-container',
            getUrl: (id) => `/get-newest-project/${id}`,
            editUrl: (id) => `/edit-newest-project/${id}`,
            deleteUrl: (id) => `/delete-newest-project/${id}`,
            createUrl: '/dashboard/create-newest-project',
            modalId: 'editProjectModal',
            formId: 'edit-project-form',
            buttonId: 'add-newestProject-btn',
            inputs: {
                name: 'newestProject-name',
                description: 'newestProject-description',
                link: 'newestProject-link',
                image: 'newestProject-image',
                pdf: 'newestProject-pdf',
            },
            isMultipart: true,
            fields: [
                { id: 'edit-project-id', key: 'id' },
                { id: 'edit-project-name', key: 'name' },
                { id: 'edit-project-description', key: 'description' },
                { id: 'edit-project-link', key: 'link' },
                { id: 'edit-project-image', key: 'image' },
                { id: 'edit-project-pdf', key: 'pdf' },
            ],
            successMessage: 'Project added successfully.',
            actions: ['create', 'edit', 'delete'],
        },
        {
            type: 'projectCategory',
            containerId: 'project-category-container',
            getUrl: (id) => `/get-projectCategory/${id}`,
            editUrl: (id) => `/edit-projectCategory/${id}`,
            deleteUrl: (id) => `/delete-projectCategory/${id}`,
            createUrl: '/create-projectCategory',
            modalId: 'editCategoryModal',
            formId: 'edit-category-form',
            buttonId: 'add-project-category-btn',
            inputs: {
                name: 'project-category-name',
            },
            fields: [
                { id: 'edit-category-id', key: 'id' },
                { id: 'edit-category-name', key: 'name' },
            ],
            successMessage: 'Project Category updated successfully.',
            actions: ['create', 'edit', 'delete'],
        },
        {
            type: 'learningCategory',
            containerId: 'learning-category-container',
            getUrl: (id) => `/get-learningCategory/${id}`,
            editUrl: (id) => `/edit-learningCategory/${id}`,
            deleteUrl: (id) => `/delete-learningCategory/${id}`,
            createUrl: '/create-learningCategory',
            modalId: 'editCategoryModal',
            formId: 'edit-category-form',
            buttonId: 'add-learning-category-btn',
            inputs: {
                name: 'learning-category-name',
            },
            fields: [
                { id: 'edit-category-id', key: 'id' },
                { id: 'edit-category-name', key: 'name' },
            ],
            successMessage: 'Learning Category updated successfully.',
            actions: ['create', 'edit', 'delete'],
        },
        {
            type: 'projectSubcategory',
            containerId: 'project-subcategory-container',
            getUrl: (id) => `/get-subcategory/projectSubcategory/${id}`,
            editUrl: (id) => `/edit-subcategory/projectSubcategory/${id}`,
            deleteUrl: (id) => `/delete-subcategory/${id}`,
            createUrl: '/create-subcategory/',
            modalId: 'editCategoryModal',
            formId: 'edit-category-form',
            buttonId: 'add-project-subcategory-btn',
            inputs: {
                name: 'project-subcategory-name',
            },
            fields: [
                { id: 'edit-category-id', key: 'id' },
                { id: 'edit-category-name', key: 'name' },
            ],
            successMessage: 'Project Subcategory updated successfully.',
            actions: ['create', 'edit', 'delete'],
        },
        {
            type: 'learningSubcategory',
            containerId: 'learning-subcategory-container',
            getUrl: (id) => `/get-subcategory/learningSubcategory/${id}`,
            editUrl: (id) => `/edit-subcategory/learningSubcategory/${id}`,
            deleteUrl: (id) => `/delete-subcategory/${id}`,
            createUrl: '/create-subcategory',
            modalId: 'editCategoryModal',
            formId: 'edit-category-form',
            buttonId: 'add-learning-subcategory-btn',
            inputs: {
                name: 'learning-subcategory-name',
            },
            fields: [
                { id: 'edit-category-id', key: 'id' },
                { id: 'edit-category-name', key: 'name' },
            ],
            successMessage: 'Learning Subcategory updated successfully.',
            actions: ['create', 'edit', 'delete'],
        },
        {
            type: 'cryptoEvent',
            containerId: 'crypto-event-container',
            getUrl: (id) => `/get-crypto-event/${id}`,
            editUrl: (id) => `/edit-crypto-event/${id}`,
            deleteUrl: (id) => `/delete-crypto-event/${id}`,
            createUrl: '/create-crypto-event',
            modalId: 'editCryptoEventModal',
            formId: 'edit-crypto-event-form',
            buttonId: 'add-crypto-event-btn',
            inputs: {
                name: 'crypto-news-name',
                month: 'crypto-news-month',
                date: 'crypto-news-date',
                description: 'crypto-news-description',
                url: 'crypto-news-url',
            },
            fields: [
                { id: 'edit-crypto-event-id', key: 'id' },
                { id: 'edit-crypto-event-name', key: 'name' },
                { id: 'edit-crypto-event-date', key: 'date' },
                { id: 'edit-crypto-event-description', key: 'description' },
                { id: 'edit-crypto-event-url', key: 'url' },
            ],
            successMessage: 'Crypto Event updated successfully.',
            actions: ['create', 'edit', 'delete'],
        },
    ];

    entityConfig.forEach((config) => {
        const container = document.getElementById(config.containerId);

        if (!container) {
            console.warn(`Container for ${config.type} not found.`);
            return;
        }

        container.addEventListener('click', async (e) => {
            const id = e.target.dataset.id;
            const type = e.target.dataset.type;
            const action = e.target.dataset.action; // `create`, `edit`, `delete`

            if (type !== config.type || !config.actions.includes(action)) return;

            switch (action) {
                case 'create':
                    if (config.isMultipart) {

                        const formData = new FormData();
                        Object.keys(config.inputs).forEach((key) => {
                            const element = document.getElementById(config.inputs[key]);
                            if (element) {
                                if (key === 'subcategories' && element.selectedOptions) {
                                    Array.from(element.selectedOptions).forEach((option) =>
                                        formData.append('subcategories[]', option.value)
                                    );
                                } else if (element.files && element.files[0]) {
                                    formData.append(key, element.files[0]);
                                } else {
                                    formData.append(key, element.value);
                                }
                            }
                        });

                        for (let [key, value] of formData.entries()) {
                            console.log(`${key}:`, value);
                        }

                        formData.append('type', type);
                        try {
                            const response = await fetch(config.createUrl, {
                                method: 'POST',
                                headers: { 'X-CSRF-TOKEN': csrfToken },
                                body: formData,
                            });

                            if (!response.ok) throw new Error('Failed to create entity.');

                            alert(config.successMessage);
                            loadData();
                        } catch (error) {
                            console.error(`Error creating ${type}:`, error);
                        }
                    } else {
                        const payload = { type: config.type };
                        Object.keys(config.inputs).forEach((key) => {
                            const element = document.getElementById(config.inputs[key]);
                            if (element) payload[key] = element.value;
                        });

                        try {
                            const response = await sendRequest(config.createUrl, 'POST', payload);
                            if (response) {
                                alert(config.successMessage);
                                loadData();
                            }
                        } catch (error) {
                            console.error(`Error creating ${type}:`, error);
                        }
                    }
                    break;

                case 'edit':
                    console.log(`Editing ${type} with ID: ${id}`);

                    try {
                        const data = await sendRequest(config.getUrl(id));

                        let all_categories = [];
                        let all_subcategories = [];

                        if (type === 'project') {
                            all_categories = await sendRequest('/get-project-categories');
                            all_subcategories = await sendRequest('/get-subcategories/projectSubcategory');
                        } else if (type === 'learning') {
                            all_categories = await sendRequest('/get-learning-categories');
                            all_subcategories = await sendRequest('/get-subcategories/learningSubcategory');
                        }

                        if (!data) {
                            console.warn(`No data returned for type ${type} with ID ${id}`);
                            return;
                        }

                        console.log('Loaded data for edit:', data);

                        if (type === 'project') {
                            initializeDropdown(
                                'edit-project-category',
                                all_categories,
                                data.categories.map(cat => cat.id)
                            );
                            initializeDropdown(
                                'edit-project-subcategories',
                                all_subcategories,
                                data.subcategories.map(sub => sub.id)
                            );
                        } else if (type === 'learning') {
                            initializeDropdown(
                                'edit-learning-category',
                                all_categories,
                                data.categories.map(cat => cat.id)
                            );
                            initializeDropdown(
                                'edit-learning-subcategories',
                                all_subcategories,
                                data.subcategories.map(sub => sub.id)
                            );
                        }

                        // Populate fields in the modal
                        config.fields.forEach(({ id, key }) => {
                            const element = document.getElementById(id);
                            if (element) {
                                element.value = data[key] || '';
                                if (key === 'description' && type === 'newestProject') {
                                    element.disabled = false;
                                }
                            }
                        });

                        if (type === 'newestProject') {
                            document.getElementById('edit-project-category').disabled = true;
                            document.getElementById('edit-project-subcategories').disabled = true;
                        }

                        showModal(config.modalId, type);
                    } catch (error) {
                        console.error(`Error loading ${type} for edit:`, error);
                    }
                    break;

                case 'delete':
                    console.log(`Deleting ${type} with ID: ${id}`);

                    if (confirm(`Are you sure you want to delete this ${type}?`)) {
                        try {
                            const response = await sendRequest(config.deleteUrl(id), 'DELETE');
                            if (response && response.success) {
                                alert(`${type} deleted successfully.`);
                            } else {
                                alert(`Failed to delete ${type}.`);
                            }

                            loadData();
                        } catch (error) {
                            console.error(`Error deleting ${type}:`, error);
                        }
                    }
                    break;

            }
        });
    });

    function showModal(modalId, type) {
        const modalElement = document.getElementById(modalId);
        const modalInstance = bootstrap.Modal.getOrCreateInstance(modalElement);

        modalElement.addEventListener(
            'submit',
            (e) => handleFormSubmit(e, type),
            { once: true }
        );

        modalInstance.show();
    }


    async function handleFormSubmit(event, type, isCreate = false) {
        event.preventDefault();

        const config = entityConfig.find((entity) => entity.type === type);
        if (!config) {
            console.error(`Configuration for type "${type}" not found.`);
            return;
        }

        const idField = document.getElementById(config.fields.find((field) => field.key === 'id')?.id);
        const id = idField ? idField.value : null;

        const isEdit = !isCreate && id;
        const url = isEdit ? "/dashboard" + config.editUrl(id) : config.createUrl;
        const method = isEdit ? 'PUT' : 'POST';

        let body;
        let headers = { 'X-CSRF-TOKEN': csrfToken };

        if (config.isMultipart) {
            const formData = new FormData(event.target);

            config.fields.forEach(({ id, key, isMultiSelect }) => {
                const element = document.getElementById(id);

                if (element) {
                    if (isMultiSelect) {
                        const selectedValues = Array.from(element.selectedOptions).map(opt => opt.value);
                        selectedValues.forEach(value => formData.append(`${key}[]`, value));
                    } else if (element.type === 'file' && element.files.length > 0) {
                        formData.append(key, element.files[0]);
                    } else {
                        const value = element.value;
                        if (value) formData.append(key, value);
                    }
                }
            });

            body = formData;

        } else {
            const jsonData = {};

            // Process all fields dynamically
            config.fields.forEach(({ id, key, isMultiSelect }) => {
                const element = document.getElementById(id);

                if (element) {
                    if (isMultiSelect) {
                        const selectedValues = Array.from(element.selectedOptions).map(opt => opt.value);
                        jsonData[key] = selectedValues;
                    } else {
                        const value = element.value;
                        if (value) jsonData[key] = value;
                    }
                }
            });

            body = JSON.stringify(jsonData);
            headers['Content-Type'] = 'application/json';
        }

        try {
            const response = await fetch(url, {
                method,
                headers,
                body,
            });

            if (!response.ok) {
                console.error(`Failed to ${isEdit ? 'update' : 'create'} ${type}`);
                return;
            }

            const modalElement = document.getElementById(config.formId);
            if (modalElement) {
                const modal = bootstrap.Modal.getOrCreateInstance(modalElement);
                modal.hide();
            }

            alert(`${type.charAt(0).toUpperCase() + type.slice(1)} ${isEdit ? 'updated' : 'created'} successfully.`);
            loadData();
        } catch (error) {
            console.error(`Error ${isEdit ? 'updating' : 'creating'} ${type}:`, error);
        }
    }

    loadData();
});
