document.addEventListener('DOMContentLoaded', function() {
    initTabNavigation();
    initFormatter();
    initEditor();
    initToPython();
    initToSQL();
    initConverter();
});

function initTabNavigation() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            this.classList.add('active');
            document.getElementById(tabId).classList.add('active');
        });
    });
}

function initFormatter() {
    const jsonInput = document.getElementById('json-input');
    const jsonOutput = document.getElementById('json-output');
    const formatBtn = document.getElementById('format-btn');
    const minifyBtn = document.getElementById('minify-btn');
    const validateBtn = document.getElementById('validate-btn');
    const copyInputBtn = document.getElementById('copy-input-btn');
    const copyOutputBtn = document.getElementById('copy-output-btn');
    const clearInputBtn = document.getElementById('clear-input-btn');
    const downloadBtn = document.getElementById('download-btn');
    const errorMsg = document.getElementById('formatter-error');
    
    formatBtn.addEventListener('click', function() {
        try {
            const json = JSON.parse(jsonInput.value);
            jsonOutput.value = JSON.stringify(json, null, 4);
            hideError(errorMsg);
        } catch (e) {
            showError(errorMsg, 'JSON 格式错误: ' + e.message);
        }
    });
    
    minifyBtn.addEventListener('click', function() {
        try {
            const json = JSON.parse(jsonInput.value);
            jsonOutput.value = JSON.stringify(json);
            hideError(errorMsg);
        } catch (e) {
            showError(errorMsg, 'JSON 格式错误: ' + e.message);
        }
    });
    
    validateBtn.addEventListener('click', function() {
        try {
            JSON.parse(jsonInput.value);
            hideError(errorMsg);
            jsonOutput.value = '✓ JSON 格式有效！';
        } catch (e) {
            showError(errorMsg, '✗ JSON 格式无效: ' + e.message);
            jsonOutput.value = '';
        }
    });
    
    copyInputBtn.addEventListener('click', function() {
        copyToClipboard(jsonInput.value);
    });
    
    copyOutputBtn.addEventListener('click', function() {
        copyToClipboard(jsonOutput.value);
    });
    
    clearInputBtn.addEventListener('click', function() {
        jsonInput.value = '';
        jsonOutput.value = '';
        hideError(errorMsg);
    });
    
    downloadBtn.addEventListener('click', function() {
        downloadFile(jsonOutput.value, 'data.json', 'application/json');
    });
}

let currentJsonData = null;
let editingPath = null;

function initEditor() {
    const editorInput = document.getElementById('editor-input');
    const visualEditor = document.getElementById('visual-editor');
    const parseBtn = document.getElementById('editor-parse-btn');
    const saveBtn = document.getElementById('editor-save-btn');
    const expandBtn = document.getElementById('editor-expand-btn');
    const collapseBtn = document.getElementById('editor-collapse-btn');
    const copyBtn = document.getElementById('editor-copy-btn');
    const clearBtn = document.getElementById('editor-clear-btn');
    const errorMsg = document.getElementById('editor-error');
    
    parseBtn.addEventListener('click', function() {
        try {
            currentJsonData = JSON.parse(editorInput.value);
            renderJsonTree(currentJsonData, visualEditor);
            hideError(errorMsg);
        } catch (e) {
            showError(errorMsg, 'JSON 格式错误: ' + e.message);
        }
    });
    
    saveBtn.addEventListener('click', function() {
        if (currentJsonData !== null) {
            editorInput.value = JSON.stringify(currentJsonData, null, 4);
        }
    });
    
    expandBtn.addEventListener('click', function() {
        const items = visualEditor.querySelectorAll('.collapsed');
        items.forEach(item => item.classList.remove('collapsed'));
    });
    
    collapseBtn.addEventListener('click', function() {
        const items = visualEditor.querySelectorAll('li');
        items.forEach(item => {
            const ul = item.querySelector('ul');
            if (ul) {
                item.classList.add('collapsed');
            }
        });
    });
    
    copyBtn.addEventListener('click', function() {
        copyToClipboard(editorInput.value);
    });
    
    clearBtn.addEventListener('click', function() {
        editorInput.value = '';
        visualEditor.innerHTML = '<p class="placeholder-text">点击"解析并编辑"按钮开始可视化编辑</p>';
        currentJsonData = null;
        hideError(errorMsg);
    });
}

function renderJsonTree(data, container, path = '') {
    container.innerHTML = '';
    
    if (data === null) {
        container.innerHTML = '<span class="value null">null</span>';
        return;
    }
    
    const tree = document.createElement('ul');
    tree.className = 'json-tree';
    
    renderValue(data, tree, path);
    container.appendChild(tree);
    
    setupToggleListeners();
    setupEditListeners();
    setupDeleteListeners();
    setupAddListeners();
}

function renderValue(data, parentElement, path) {
    if (data === null) {
        parentElement.innerHTML = '<span class="value null">null</span>';
        return;
    }
    
    if (Array.isArray(data)) {
        renderArray(data, parentElement, path);
    } else if (typeof data === 'object') {
        renderObject(data, parentElement, path);
    } else {
        renderPrimitive(data, parentElement, path);
    }
}

function renderArray(arr, parentElement, path) {
    const countSpan = document.createElement('span');
    countSpan.className = 'value array';
    countSpan.textContent = `Array [${arr.length}]`;
    parentElement.appendChild(countSpan);
    
    addEditButton(parentElement, path, 'array');
    addDeleteButton(parentElement, path);
    addAddButton(parentElement, path, 'array');
    
    const ul = document.createElement('ul');
    
    arr.forEach((item, index) => {
        const li = document.createElement('li');
        const keySpan = document.createElement('span');
        keySpan.className = 'key';
        keySpan.textContent = `${index}: `;
        li.appendChild(keySpan);
        
        const itemPath = path ? `${path}[${index}]` : `[${index}]`;
        renderValue(item, li, itemPath);
        
        if (Array.isArray(item) || typeof item === 'object') {
            const toggle = document.createElement('span');
            toggle.className = 'toggle';
            li.insertBefore(toggle, li.firstChild);
        }
        
        ul.appendChild(li);
    });
    
    parentElement.appendChild(ul);
}

function renderObject(obj, parentElement, path) {
    const keys = Object.keys(obj);
    const countSpan = document.createElement('span');
    countSpan.className = 'value object';
    countSpan.textContent = `Object {${keys.length}}`;
    parentElement.appendChild(countSpan);
    
    addEditButton(parentElement, path, 'object');
    addDeleteButton(parentElement, path);
    addAddButton(parentElement, path, 'object');
    
    const ul = document.createElement('ul');
    
    keys.forEach(key => {
        const li = document.createElement('li');
        const keySpan = document.createElement('span');
        keySpan.className = 'key';
        keySpan.textContent = `"${key}": `;
        li.appendChild(keySpan);
        
        const itemPath = path ? `${path}.${key}` : key;
        renderValue(obj[key], li, itemPath);
        
        if (Array.isArray(obj[key]) || typeof obj[key] === 'object') {
            const toggle = document.createElement('span');
            toggle.className = 'toggle';
            li.insertBefore(toggle, li.firstChild);
        }
        
        ul.appendChild(li);
    });
    
    parentElement.appendChild(ul);
}

function renderPrimitive(value, parentElement, path) {
    const valueSpan = document.createElement('span');
    
    if (typeof value === 'string') {
        valueSpan.className = 'value string';
        valueSpan.textContent = `"${value}"`;
    } else if (typeof value === 'number') {
        valueSpan.className = 'value number';
        valueSpan.textContent = value;
    } else if (typeof value === 'boolean') {
        valueSpan.className = 'value boolean';
        valueSpan.textContent = value;
    } else if (value === null) {
        valueSpan.className = 'value null';
        valueSpan.textContent = 'null';
    }
    
    parentElement.appendChild(valueSpan);
    addEditButton(parentElement, path, typeof value);
    addDeleteButton(parentElement, path);
}

function addEditButton(parent, path, type) {
    const btn = document.createElement('button');
    btn.className = 'edit-btn';
    btn.textContent = '编辑';
    btn.setAttribute('data-path', path);
    btn.setAttribute('data-type', type);
    parent.appendChild(btn);
}

function addDeleteButton(parent, path) {
    const btn = document.createElement('button');
    btn.className = 'delete-btn';
    btn.textContent = '删除';
    btn.setAttribute('data-path', path);
    parent.appendChild(btn);
}

function addAddButton(parent, path, type) {
    const btn = document.createElement('button');
    btn.className = 'add-btn';
    btn.textContent = '添加';
    btn.setAttribute('data-path', path);
    btn.setAttribute('data-type', type);
    parent.appendChild(btn);
}

function setupToggleListeners() {
    const toggles = document.querySelectorAll('.toggle');
    toggles.forEach(toggle => {
        toggle.addEventListener('click', function() {
            const li = this.closest('li');
            li.classList.toggle('collapsed');
        });
    });
}

function setupEditListeners() {
    const editBtns = document.querySelectorAll('.edit-btn');
    editBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const path = this.getAttribute('data-path');
            const type = this.getAttribute('data-type');
            
            showEditModal(path, type);
        });
    });
}

function setupDeleteListeners() {
    const deleteBtns = document.querySelectorAll('.delete-btn');
    deleteBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const path = this.getAttribute('data-path');
            
            if (confirm('确定要删除这个项吗？')) {
                deleteValueByPath(currentJsonData, path);
                renderJsonTree(currentJsonData, document.getElementById('visual-editor'));
            }
        });
    });
}

function setupAddListeners() {
    const addBtns = document.querySelectorAll('.add-btn');
    addBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const path = this.getAttribute('data-path');
            const type = this.getAttribute('data-type');
            
            showAddModal(path, type);
        });
    });
}

function showEditModal(path, type) {
    const existingModal = document.querySelector('.edit-modal');
    if (existingModal) existingModal.remove();
    
    const value = getValueByPath(currentJsonData, path);
    
    const modal = document.createElement('div');
    modal.className = 'edit-modal';
    
    const modalContent = document.createElement('div');
    modalContent.className = 'edit-modal-content';
    
    const title = document.createElement('h3');
    title.textContent = '编辑值';
    modalContent.appendChild(title);
    
    const keyLabel = document.createElement('label');
    keyLabel.textContent = '路径: ' + (path || '(根)');
    modalContent.appendChild(keyLabel);
    
    const typeLabel = document.createElement('label');
    typeLabel.textContent = '类型:';
    modalContent.appendChild(typeLabel);
    
    const typeSelect = document.createElement('select');
    typeSelect.id = 'edit-type';
    const types = ['string', 'number', 'boolean', 'null'];
    types.forEach(t => {
        const option = document.createElement('option');
        option.value = t;
        option.textContent = t;
        if (t === type) option.selected = true;
        typeSelect.appendChild(option);
    });
    modalContent.appendChild(typeSelect);
    
    const valueLabel = document.createElement('label');
    valueLabel.textContent = '值:';
    modalContent.appendChild(valueLabel);
    
    const valueInput = document.createElement('input');
    valueInput.type = 'text';
    valueInput.id = 'edit-value';
    
    if (type === 'string') {
        valueInput.value = value;
    } else if (type === 'number') {
        valueInput.value = value;
    } else if (type === 'boolean') {
        valueInput.value = value;
    } else {
        valueInput.value = '';
    }
    
    modalContent.appendChild(valueInput);
    
    const buttonsDiv = document.createElement('div');
    buttonsDiv.className = 'edit-modal-buttons';
    
    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'btn secondary';
    cancelBtn.textContent = '取消';
    cancelBtn.addEventListener('click', function() {
        modal.remove();
    });
    buttonsDiv.appendChild(cancelBtn);
    
    const saveBtn = document.createElement('button');
    saveBtn.className = 'btn primary';
    saveBtn.textContent = '保存';
    saveBtn.addEventListener('click', function() {
        const newType = typeSelect.value;
        const newValue = valueInput.value;
        
        let parsedValue;
        if (newType === 'string') {
            parsedValue = newValue;
        } else if (newType === 'number') {
            parsedValue = parseFloat(newValue);
            if (isNaN(parsedValue)) {
                alert('请输入有效的数字');
                return;
            }
        } else if (newType === 'boolean') {
            parsedValue = newValue.toLowerCase() === 'true';
        } else if (newType === 'null') {
            parsedValue = null;
        }
        
        setValueByPath(currentJsonData, path, parsedValue);
        renderJsonTree(currentJsonData, document.getElementById('visual-editor'));
        modal.remove();
    });
    buttonsDiv.appendChild(saveBtn);
    
    modalContent.appendChild(buttonsDiv);
    modal.appendChild(modalContent);
    document.body.appendChild(modal);
}

function showAddModal(path, type) {
    const existingModal = document.querySelector('.edit-modal');
    if (existingModal) existingModal.remove();
    
    const modal = document.createElement('div');
    modal.className = 'edit-modal';
    
    const modalContent = document.createElement('div');
    modalContent.className = 'edit-modal-content';
    
    const title = document.createElement('h3');
    title.textContent = '添加新项';
    modalContent.appendChild(title);
    
    if (type === 'object') {
        const keyLabel = document.createElement('label');
        keyLabel.textContent = '键名:';
        modalContent.appendChild(keyLabel);
        
        const keyInput = document.createElement('input');
        keyInput.type = 'text';
        keyInput.id = 'add-key';
        keyInput.placeholder = '请输入键名';
        modalContent.appendChild(keyInput);
    }
    
    const typeLabel = document.createElement('label');
    typeLabel.textContent = '类型:';
    modalContent.appendChild(typeLabel);
    
    const typeSelect = document.createElement('select');
    typeSelect.id = 'add-type';
    const types = ['string', 'number', 'boolean', 'null', 'object', 'array'];
    types.forEach(t => {
        const option = document.createElement('option');
        option.value = t;
        option.textContent = t;
        if (t === 'string') option.selected = true;
        typeSelect.appendChild(option);
    });
    modalContent.appendChild(typeSelect);
    
    const valueLabel = document.createElement('label');
    valueLabel.textContent = '值:';
    modalContent.appendChild(valueLabel);
    
    const valueInput = document.createElement('input');
    valueInput.type = 'text';
    valueInput.id = 'add-value';
    valueInput.placeholder = '请输入值';
    modalContent.appendChild(valueInput);
    
    const buttonsDiv = document.createElement('div');
    buttonsDiv.className = 'edit-modal-buttons';
    
    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'btn secondary';
    cancelBtn.textContent = '取消';
    cancelBtn.addEventListener('click', function() {
        modal.remove();
    });
    buttonsDiv.appendChild(cancelBtn);
    
    const addBtn = document.createElement('button');
    addBtn.className = 'btn primary';
    addBtn.textContent = '添加';
    addBtn.addEventListener('click', function() {
        const keyInput = document.getElementById('add-key');
        const newType = typeSelect.value;
        const newValue = valueInput.value;
        
        let parsedValue;
        if (newType === 'string') {
            parsedValue = newValue;
        } else if (newType === 'number') {
            parsedValue = parseFloat(newValue);
            if (isNaN(parsedValue)) {
                alert('请输入有效的数字');
                return;
            }
        } else if (newType === 'boolean') {
            parsedValue = newValue.toLowerCase() === 'true';
        } else if (newType === 'null') {
            parsedValue = null;
        } else if (newType === 'object') {
            parsedValue = {};
        } else if (newType === 'array') {
            parsedValue = [];
        }
        
        const target = getValueByPath(currentJsonData, path);
        
        if (Array.isArray(target)) {
            target.push(parsedValue);
        } else if (typeof target === 'object') {
            const keyName = keyInput ? keyInput.value.trim() : '';
            if (!keyName) {
                alert('请输入键名');
                return;
            }
            target[keyName] = parsedValue;
        }
        
        renderJsonTree(currentJsonData, document.getElementById('visual-editor'));
        modal.remove();
    });
    buttonsDiv.appendChild(addBtn);
    
    modalContent.appendChild(buttonsDiv);
    modal.appendChild(modalContent);
    document.body.appendChild(modal);
}

function getValueByPath(obj, path) {
    if (!path) return obj;
    
    const parts = path.split(/[.\[\]]+/).filter(Boolean);
    let current = obj;
    
    for (const part of parts) {
        if (current === null || current === undefined) return undefined;
        
        if (Array.isArray(current) && !isNaN(part)) {
            current = current[parseInt(part)];
        } else {
            current = current[part];
        }
    }
    
    return current;
}

function setValueByPath(obj, path, value) {
    if (!path) {
        currentJsonData = value;
        return;
    }
    
    const parts = path.split(/[.\[\]]+/).filter(Boolean);
    let current = obj;
    
    for (let i = 0; i < parts.length - 1; i++) {
        const part = parts[i];
        
        if (Array.isArray(current) && !isNaN(part)) {
            current = current[parseInt(part)];
        } else {
            current = current[part];
        }
    }
    
    const lastPart = parts[parts.length - 1];
    if (Array.isArray(current) && !isNaN(lastPart)) {
        current[parseInt(lastPart)] = value;
    } else {
        current[lastPart] = value;
    }
}

function deleteValueByPath(obj, path) {
    if (!path) return;
    
    const parts = path.split(/[.\[\]]+/).filter(Boolean);
    let current = obj;
    
    for (let i = 0; i < parts.length - 1; i++) {
        const part = parts[i];
        
        if (Array.isArray(current) && !isNaN(part)) {
            current = current[parseInt(part)];
        } else {
            current = current[part];
        }
    }
    
    const lastPart = parts[parts.length - 1];
    if (Array.isArray(current) && !isNaN(lastPart)) {
        current.splice(parseInt(lastPart), 1);
    } else {
        delete current[lastPart];
    }
}

function initToPython() {
    const pythonInput = document.getElementById('python-input');
    const pythonOutput = document.getElementById('python-output');
    const toPythonBtn = document.getElementById('to-python-btn');
    const copyInputBtn = document.getElementById('python-copy-input-btn');
    const copyOutputBtn = document.getElementById('python-copy-output-btn');
    const clearInputBtn = document.getElementById('python-clear-input-btn');
    const downloadBtn = document.getElementById('python-download-btn');
    const errorMsg = document.getElementById('python-error');
    
    toPythonBtn.addEventListener('click', function() {
        try {
            const json = JSON.parse(pythonInput.value);
            pythonOutput.value = convertJsonToPython(json);
            hideError(errorMsg);
        } catch (e) {
            showError(errorMsg, 'JSON 格式错误: ' + e.message);
        }
    });
    
    copyInputBtn.addEventListener('click', function() {
        copyToClipboard(pythonInput.value);
    });
    
    copyOutputBtn.addEventListener('click', function() {
        copyToClipboard(pythonOutput.value);
    });
    
    clearInputBtn.addEventListener('click', function() {
        pythonInput.value = '';
        pythonOutput.value = '';
        hideError(errorMsg);
    });
    
    downloadBtn.addEventListener('click', function() {
        downloadFile(pythonOutput.value, 'data.py', 'text/x-python');
    });
}

function convertJsonToPython(obj, indent = 0) {
    const indentStr = '    '.repeat(indent);
    
    if (obj === null) {
        return 'None';
    }
    
    if (typeof obj === 'boolean') {
        return obj ? 'True' : 'False';
    }
    
    if (typeof obj === 'string') {
        return `'${obj.replace(/'/g, "\\'")}'`;
    }
    
    if (typeof obj === 'number') {
        return obj.toString();
    }
    
    if (Array.isArray(obj)) {
        if (obj.length === 0) {
            return '[]';
        }
        
        let result = '[\n';
        const nextIndent = indent + 1;
        
        obj.forEach((item, index) => {
            result += indentStr + '    ' + convertJsonToPython(item, nextIndent);
            if (index < obj.length - 1) {
                result += ',';
            }
            result += '\n';
        });
        
        result += indentStr + ']';
        return result;
    }
    
    if (typeof obj === 'object') {
        const keys = Object.keys(obj);
        if (keys.length === 0) {
            return '{}';
        }
        
        let result = '{\n';
        const nextIndent = indent + 1;
        
        keys.forEach((key, index) => {
            result += indentStr + '    ' + `'${key}': ` + convertJsonToPython(obj[key], nextIndent);
            if (index < keys.length - 1) {
                result += ',';
            }
            result += '\n';
        });
        
        result += indentStr + '}';
        return result;
    }
    
    return str(obj);
}

function initToSQL() {
    const sqlInput = document.getElementById('sql-input');
    const sqlOutput = document.getElementById('sql-output');
    const toSqlBtn = document.getElementById('to-sql-btn');
    const tableName = document.getElementById('table-name');
    const sqlType = document.getElementById('sql-type');
    const copyInputBtn = document.getElementById('sql-copy-input-btn');
    const copyOutputBtn = document.getElementById('sql-copy-output-btn');
    const clearInputBtn = document.getElementById('sql-clear-input-btn');
    const downloadBtn = document.getElementById('sql-download-btn');
    const errorMsg = document.getElementById('sql-error');
    
    toSqlBtn.addEventListener('click', function() {
        try {
            const json = JSON.parse(sqlInput.value);
            const table = tableName.value.trim() || 'table_name';
            const dbType = sqlType.value;
            
            sqlOutput.value = convertJsonToSQL(json, table, dbType);
            hideError(errorMsg);
        } catch (e) {
            showError(errorMsg, 'JSON 格式错误: ' + e.message);
        }
    });
    
    copyInputBtn.addEventListener('click', function() {
        copyToClipboard(sqlInput.value);
    });
    
    copyOutputBtn.addEventListener('click', function() {
        copyToClipboard(sqlOutput.value);
    });
    
    clearInputBtn.addEventListener('click', function() {
        sqlInput.value = '';
        sqlOutput.value = '';
        hideError(errorMsg);
    });
    
    downloadBtn.addEventListener('click', function() {
        downloadFile(sqlOutput.value, 'data.sql', 'text/plain');
    });
}

function convertJsonToSQL(json, tableName, dbType) {
    let data = json;
    
    if (!Array.isArray(data)) {
        data = [data];
    }
    
    if (data.length === 0) {
        return '-- 没有数据可以转换';
    }
    
    const keys = Object.keys(data[0]);
    let result = '';
    
    if (dbType === 'postgres') {
        result += `DROP TABLE IF EXISTS "${tableName}" CASCADE;\n\n`;
    } else if (dbType === 'sqlserver') {
        result += `DROP TABLE IF EXISTS [${tableName}];\n\n`;
    } else {
        result += `DROP TABLE IF EXISTS \`${tableName}\`;\n\n`;
    }
    
    result += generateCreateTable(tableName, keys, data, dbType);
    result += '\n\n';
    
    result += generateInsertStatements(tableName, keys, data, dbType);
    
    return result;
}

function generateCreateTable(tableName, keys, data, dbType) {
    let result = '';
    
    if (dbType === 'postgres') {
        result += `CREATE TABLE "${tableName}" (\n`;
        result += `    "id" SERIAL PRIMARY KEY,\n`;
    } else if (dbType === 'sqlserver') {
        result += `CREATE TABLE [${tableName}] (\n`;
        result += `    [id] INT IDENTITY(1,1) PRIMARY KEY,\n`;
    } else if (dbType === 'sqlite') {
        result += `CREATE TABLE "${tableName}" (\n`;
        result += `    "id" INTEGER PRIMARY KEY AUTOINCREMENT,\n`;
    } else {
        result += `CREATE TABLE \`${tableName}\` (\n`;
        result += `    \`id\` INT AUTO_INCREMENT PRIMARY KEY,\n`;
    }
    
    keys.forEach((key, index) => {
        const columnType = detectColumnType(data, key);
        const formattedKey = formatIdentifier(key, dbType);
        
        if (dbType === 'postgres') {
            result += `    ${formattedKey} ${columnType}`;
        } else if (dbType === 'sqlserver') {
            result += `    ${formattedKey} ${columnType}`;
        } else {
            result += `    ${formattedKey} ${columnType}`;
        }
        
        if (index < keys.length - 1) {
            result += ',';
        }
        result += '\n';
    });
    
    result += `);`;
    return result;
}

function generateInsertStatements(tableName, keys, data, dbType) {
    let result = '';
    const formattedKeys = keys.map(key => formatIdentifier(key, dbType)).join(', ');
    
    data.forEach((row, rowIndex) => {
        const values = keys.map(key => formatValue(row[key], dbType));
        
        if (dbType === 'postgres') {
            result += `INSERT INTO "${tableName}" (${formattedKeys})\n`;
        } else if (dbType === 'sqlserver') {
            result += `INSERT INTO [${tableName}] (${formattedKeys})\n`;
        } else if (dbType === 'sqlite') {
            result += `INSERT INTO "${tableName}" (${formattedKeys})\n`;
        } else {
            result += `INSERT INTO \`${tableName}\` (${formattedKeys})\n`;
        }
        
        result += `VALUES (${values.join(', ')});\n`;
        
        if (rowIndex < data.length - 1) {
            result += '\n';
        }
    });
    
    return result;
}

function detectColumnType(data, key) {
    let hasNull = false;
    let hasString = false;
    let hasInteger = false;
    let hasFloat = false;
    let hasBoolean = false;
    
    for (const row of data) {
        const value = row[key];
        
        if (value === null) {
            hasNull = true;
        } else if (typeof value === 'string') {
            hasString = true;
        } else if (typeof value === 'number') {
            if (Number.isInteger(value)) {
                hasInteger = true;
            } else {
                hasFloat = true;
            }
        } else if (typeof value === 'boolean') {
            hasBoolean = true;
        }
    }
    
    if (hasString) {
        return 'TEXT';
    }
    
    if (hasFloat) {
        return 'DECIMAL(10, 2)';
    }
    
    if (hasInteger) {
        return 'INT';
    }
    
    if (hasBoolean) {
        return 'BOOLEAN';
    }
    
    return 'TEXT';
}

function formatIdentifier(identifier, dbType) {
    if (dbType === 'postgres' || dbType === 'sqlite') {
        return `"${identifier}"`;
    } else if (dbType === 'sqlserver') {
        return `[${identifier}]`;
    } else {
        return `\`${identifier}\``;
    }
}

function formatValue(value, dbType) {
    if (value === null) {
        return 'NULL';
    }
    
    if (typeof value === 'string') {
        const escaped = value.replace(/'/g, "''");
        return `'${escaped}'`;
    }
    
    if (typeof value === 'boolean') {
        if (dbType === 'postgres') {
            return value ? 'TRUE' : 'FALSE';
        } else if (dbType === 'sqlserver') {
            return value ? '1' : '0';
        } else {
            return value ? '1' : '0';
        }
    }
    
    return value;
}

function initConverter() {
    const inputFormat = document.getElementById('input-format');
    const outputFormat = document.getElementById('output-format');
    const inputFormatLabel = document.getElementById('input-format-label');
    const outputFormatLabel = document.getElementById('output-format-label');
    const converterInput = document.getElementById('converter-input');
    const converterOutput = document.getElementById('converter-output');
    const convertBtn = document.getElementById('convert-btn');
    const copyInputBtn = document.getElementById('converter-copy-input-btn');
    const copyOutputBtn = document.getElementById('converter-copy-output-btn');
    const clearInputBtn = document.getElementById('converter-clear-input-btn');
    const downloadBtn = document.getElementById('converter-download-btn');
    const errorMsg = document.getElementById('converter-error');
    
    function updateLabels() {
        inputFormatLabel.textContent = `输入数据 (${inputFormat.value.toUpperCase()})`;
        outputFormatLabel.textContent = `输出数据 (${outputFormat.value.toUpperCase()})`;
    }
    
    inputFormat.addEventListener('change', updateLabels);
    outputFormat.addEventListener('change', updateLabels);
    
    convertBtn.addEventListener('click', function() {
        try {
            const inputType = inputFormat.value;
            const outputType = outputFormat.value;
            const inputData = converterInput.value;
            
            if (!inputData.trim()) {
                showError(errorMsg, '请输入要转换的数据');
                return;
            }
            
            let jsonData;
            
            switch (inputType) {
                case 'json':
                    jsonData = JSON.parse(inputData);
                    break;
                case 'xml':
                    jsonData = xmlToJson(inputData);
                    break;
                case 'csv':
                    jsonData = csvToJson(inputData);
                    break;
                case 'yaml':
                    jsonData = yamlToJson(inputData);
                    break;
                default:
                    jsonData = JSON.parse(inputData);
            }
            
            let result;
            
            switch (outputType) {
                case 'json':
                    result = JSON.stringify(jsonData, null, 4);
                    break;
                case 'xml':
                    result = jsonToXml(jsonData);
                    break;
                case 'csv':
                    result = jsonToCsv(jsonData);
                    break;
                case 'yaml':
                    result = jsonToYaml(jsonData);
                    break;
                default:
                    result = JSON.stringify(jsonData, null, 4);
            }
            
            converterOutput.value = result;
            hideError(errorMsg);
        } catch (e) {
            showError(errorMsg, '转换错误: ' + e.message);
        }
    });
    
    copyInputBtn.addEventListener('click', function() {
        copyToClipboard(converterInput.value);
    });
    
    copyOutputBtn.addEventListener('click', function() {
        copyToClipboard(converterOutput.value);
    });
    
    clearInputBtn.addEventListener('click', function() {
        converterInput.value = '';
        converterOutput.value = '';
        hideError(errorMsg);
    });
    
    downloadBtn.addEventListener('click', function() {
        const outputType = outputFormat.value;
        const extensions = {
            json: 'json',
            xml: 'xml',
            csv: 'csv',
            yaml: 'yaml'
        };
        const mimeTypes = {
            json: 'application/json',
            xml: 'application/xml',
            csv: 'text/csv',
            yaml: 'text/yaml'
        };
        
        downloadFile(
            converterOutput.value, 
            `data.${extensions[outputType]}`, 
            mimeTypes[outputType]
        );
    });
}

function xmlToJson(xml) {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xml, 'text/xml');
    
    const parseError = xmlDoc.querySelector('parsererror');
    if (parseError) {
        throw new Error('XML 解析错误');
    }
    
    function xmlToObject(node) {
        const result = {};
        
        if (node.nodeType === Node.TEXT_NODE) {
            const text = node.textContent.trim();
            return text ? text : null;
        }
        
        if (node.nodeType === Node.ELEMENT_NODE) {
            if (node.attributes.length > 0) {
                result['@attributes'] = {};
                for (const attr of node.attributes) {
                    result['@attributes'][attr.name] = attr.value;
                }
            }
            
            if (node.childNodes.length === 1 && node.firstChild.nodeType === Node.TEXT_NODE) {
                const text = node.textContent.trim();
                if (text) {
                    if (node.attributes.length > 0) {
                        result['#text'] = text;
                    } else {
                        return parseXmlValue(text);
                    }
                }
                return result;
            }
            
            const children = Array.from(node.childNodes).filter(
                n => n.nodeType === Node.ELEMENT_NODE || (n.nodeType === Node.TEXT_NODE && n.textContent.trim())
            );
            
            if (children.length === 1 && children[0].nodeType === Node.TEXT_NODE) {
                const text = children[0].textContent.trim();
                if (node.attributes.length > 0) {
                    result['#text'] = parseXmlValue(text);
                } else {
                    return parseXmlValue(text);
                }
            } else {
                const childGroups = {};
                
                for (const child of children) {
                    if (child.nodeType === Node.ELEMENT_NODE) {
                        const childName = child.nodeName;
                        const childValue = xmlToObject(child);
                        
                        if (childGroups[childName]) {
                            if (!Array.isArray(childGroups[childName])) {
                                childGroups[childName] = [childGroups[childName]];
                            }
                            childGroups[childName].push(childValue);
                        } else {
                            childGroups[childName] = childValue;
                        }
                    } else if (child.nodeType === Node.TEXT_NODE) {
                        const text = child.textContent.trim();
                        if (text) {
                            result['#text'] = parseXmlValue(text);
                        }
                    }
                }
                
                for (const [key, value] of Object.entries(childGroups)) {
                    result[key] = value;
                }
            }
        }
        
        return Object.keys(result).length > 0 ? result : null;
    }
    
    function parseXmlValue(value) {
        const trimmed = value.trim();
        
        if (trimmed === 'true') return true;
        if (trimmed === 'false') return false;
        if (trimmed === 'null') return null;
        if (trimmed === '') return '';
        
        const num = Number(trimmed);
        if (!isNaN(num) && trimmed === String(num)) {
            return num;
        }
        
        return trimmed;
    }
    
    const root = xmlDoc.documentElement;
    if (!root) {
        throw new Error('XML 文档没有根元素');
    }
    
    const result = {};
    result[root.nodeName] = xmlToObject(root);
    return result;
}

function jsonToXml(json, rootName = 'root') {
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    
    function objectToXml(obj, indent = 0) {
        let result = '';
        const indentStr = '  '.repeat(indent);
        
        for (const [key, value] of Object.entries(obj)) {
            if (key === '@attributes') continue;
            if (key === '#text') continue;
            
            if (Array.isArray(value)) {
                for (const item of value) {
                    result += `${indentStr}<${key}`;
                    
                    if (item && typeof item === 'object' && item['@attributes']) {
                        for (const [attrKey, attrValue] of Object.entries(item['@attributes'])) {
                            result += ` ${attrKey}="${escapeXml(String(attrValue))}"`;
                        }
                    }
                    
                    result += '>';
                    
                    if (item === null || item === undefined) {
                        result += '</' + key + '>\n';
                    } else if (typeof item === 'object') {
                        if (item['#text'] !== undefined) {
                            result += escapeXml(String(item['#text']));
                            result += '</' + key + '>\n';
                        } else {
                            const hasOtherKeys = Object.keys(item).some(k => k !== '@attributes');
                            if (hasOtherKeys) {
                                result += '\n' + objectToXml(item, indent + 1) + indentStr;
                            }
                            result += '</' + key + '>\n';
                        }
                    } else {
                        result += escapeXml(String(item));
                        result += '</' + key + '>\n';
                    }
                }
            } else if (value === null || value === undefined) {
                result += `${indentStr}<${key}></${key}>\n`;
            } else if (typeof value === 'object') {
                result += `${indentStr}<${key}`;
                
                if (value['@attributes']) {
                    for (const [attrKey, attrValue] of Object.entries(value['@attributes'])) {
                        result += ` ${attrKey}="${escapeXml(String(attrValue))}"`;
                    }
                }
                
                result += '>';
                
                if (value['#text'] !== undefined) {
                    result += escapeXml(String(value['#text']));
                    result += '</' + key + '>\n';
                } else {
                    const hasOtherKeys = Object.keys(value).some(k => k !== '@attributes');
                    if (hasOtherKeys) {
                        result += '\n' + objectToXml(value, indent + 1) + indentStr;
                    }
                    result += '</' + key + '>\n';
                }
            } else {
                result += `${indentStr}<${key}>${escapeXml(String(value))}</${key}>\n`;
            }
        }
        
        return result;
    }
    
    function escapeXml(text) {
        if (text === null || text === undefined) return '';
        return String(text)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&apos;');
    }
    
    const keys = Object.keys(json);
    if (keys.length === 1 && typeof json[keys[0]] === 'object' && json[keys[0]] !== null) {
        const rootKey = keys[0];
        xml += `<${rootKey}`;
        
        const rootValue = json[rootKey];
        if (rootValue['@attributes']) {
            for (const [attrKey, attrValue] of Object.entries(rootValue['@attributes'])) {
                xml += ` ${attrKey}="${escapeXml(String(attrValue))}"`;
            }
        }
        
        xml += '>\n';
        
        if (rootValue['#text'] !== undefined) {
            xml += '  ' + escapeXml(String(rootValue['#text'])) + '\n';
        }
        
        xml += objectToXml(rootValue, 1);
        xml += `</${rootKey}>\n`;
    } else {
        xml += `<${rootName}>\n`;
        xml += objectToXml(json, 1);
        xml += `</${rootName}>\n`;
    }
    
    return xml;
}

function csvToJson(csv) {
    const lines = csv.trim().split(/\r?\n/);
    if (lines.length === 0) return [];
    
    const headers = parseCsvLine(lines[0]);
    const result = [];
    
    for (let i = 1; i < lines.length; i++) {
        if (lines[i].trim() === '') continue;
        
        const values = parseCsvLine(lines[i]);
        const obj = {};
        
        headers.forEach((header, index) => {
            let value = values[index] !== undefined ? values[index] : '';
            
            if (value === 'null' || value === 'NULL') {
                value = null;
            } else if (value === 'true' || value === 'TRUE') {
                value = true;
            } else if (value === 'false' || value === 'FALSE') {
                value = false;
            } else if (value !== '' && !isNaN(Number(value))) {
                value = Number(value);
            }
            
            obj[header] = value;
        });
        
        result.push(obj);
    }
    
    return result;
}

function parseCsvLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        const nextChar = line[i + 1];
        
        if (inQuotes) {
            if (char === '"' && nextChar === '"') {
                current += '"';
                i++;
            } else if (char === '"') {
                inQuotes = false;
            } else {
                current += char;
            }
        } else {
            if (char === '"') {
                inQuotes = true;
            } else if (char === ',') {
                result.push(current);
                current = '';
            } else {
                current += char;
            }
        }
    }
    
    result.push(current);
    return result;
}

function jsonToCsv(json) {
    if (!Array.isArray(json)) {
        json = [json];
    }
    
    if (json.length === 0) {
        return '';
    }
    
    const allKeys = new Set();
    json.forEach(item => {
        if (typeof item === 'object' && item !== null) {
            Object.keys(item).forEach(key => allKeys.add(key));
        }
    });
    
    const headers = Array.from(allKeys);
    let csv = headers.map(h => escapeCsvValue(h)).join(',') + '\n';
    
    json.forEach(item => {
        const row = headers.map(header => {
            const value = item !== null && item !== undefined ? item[header] : '';
            return escapeCsvValue(formatCsvValue(value));
        });
        csv += row.join(',') + '\n';
    });
    
    return csv;
}

function formatCsvValue(value) {
    if (value === null) return 'null';
    if (value === undefined) return '';
    if (typeof value === 'boolean') return value ? 'true' : 'false';
    return String(value);
}

function escapeCsvValue(value) {
    const strValue = String(value);
    if (strValue.includes(',') || strValue.includes('"') || strValue.includes('\n') || strValue.includes('\r')) {
        return '"' + strValue.replace(/"/g, '""') + '"';
    }
    return strValue;
}

function yamlToJson(yaml) {
    const lines = yaml.split(/\r?\n/);
    const result = {};
    const stack = [{ obj: result, indent: -1 }];
    let currentKey = null;
    let currentValue = '';
    let inMultiline = false;
    
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const indent = line.search(/\S/);
        const content = indent === -1 ? '' : line.slice(indent);
        
        if (indent === -1 || content.startsWith('#')) {
            continue;
        }
        
        while (stack.length > 1 && stack[stack.length - 1].indent >= indent) {
            const popped = stack.pop();
            if (popped.isArray && popped.items.length > 0) {
                const parent = stack[stack.length - 1].obj;
                if (popped.parentKey) {
                    parent[popped.parentKey] = popped.items;
                }
            }
        }
        
        const currentParent = stack[stack.length - 1].obj;
        
        if (content.startsWith('- ')) {
            const value = content.slice(2).trim();
            let parsedValue = parseYamlValue(value);
            
            if (stack.length > 1 && stack[stack.length - 1].isArray) {
                stack[stack.length - 1].items.push(parsedValue);
            } else if (currentKey !== null) {
                if (!Array.isArray(currentParent[currentKey])) {
                    currentParent[currentKey] = [];
                }
                currentParent[currentKey].push(parsedValue);
            }
        } else {
            const colonIndex = content.indexOf(':');
            if (colonIndex !== -1) {
                const key = content.slice(0, colonIndex).trim();
                const value = content.slice(colonIndex + 1).trim();
                
                if (value === '' || value === '|' || value === '>') {
                    currentParent[key] = {};
                    stack.push({ obj: currentParent[key], indent: indent });
                    currentKey = key;
                } else {
                    currentParent[key] = parseYamlValue(value);
                    currentKey = key;
                }
            }
        }
    }
    
    return result;
}

function parseYamlValue(value) {
    if (value === 'null' || value === '~' || value === '') {
        return null;
    }
    if (value === 'true' || value === 'yes' || value === 'on') {
        return true;
    }
    if (value === 'false' || value === 'no' || value === 'off') {
        return false;
    }
    if (!isNaN(Number(value)) && value.trim() !== '') {
        return Number(value);
    }
    
    if ((value.startsWith('"') && value.endsWith('"')) || 
        (value.startsWith("'") && value.endsWith("'"))) {
        return value.slice(1, -1);
    }
    
    return value;
}

function jsonToYaml(json, indent = 0) {
    const indentStr = '  '.repeat(indent);
    let yaml = '';
    
    if (json === null) {
        return 'null';
    }
    
    if (typeof json === 'boolean') {
        return json ? 'true' : 'false';
    }
    
    if (typeof json === 'number') {
        return String(json);
    }
    
    if (typeof json === 'string') {
        if (json.includes('\n') || json.includes(':') || 
            json.startsWith(' ') || json.endsWith(' ') ||
            json.startsWith('"') || json.startsWith("'")) {
            return `'${json.replace(/'/g, "''")}'`;
        }
        return json;
    }
    
    if (Array.isArray(json)) {
        if (json.length === 0) {
            return '[]';
        }
        
        json.forEach(item => {
            if (typeof item === 'object' && item !== null && !Array.isArray(item)) {
                yaml += `${indentStr}-\n`;
                const keys = Object.keys(item);
                keys.forEach((key, idx) => {
                    const value = item[key];
                    if (typeof value === 'object' && value !== null) {
                        yaml += `${indentStr}  ${key}:\n`;
                        yaml += jsonToYaml(value, indent + 2);
                    } else {
                        yaml += `${indentStr}  ${key}: ${jsonToYaml(value)}\n`;
                    }
                });
            } else if (Array.isArray(item)) {
                yaml += `${indentStr}-\n`;
                yaml += jsonToYaml(item, indent + 1);
            } else {
                yaml += `${indentStr}- ${jsonToYaml(item)}\n`;
            }
        });
        
        return yaml;
    }
    
    if (typeof json === 'object') {
        const keys = Object.keys(json);
        if (keys.length === 0) {
            return '{}';
        }
        
        keys.forEach(key => {
            const value = json[key];
            
            if (typeof value === 'object' && value !== null) {
                yaml += `${indentStr}${key}:\n`;
                yaml += jsonToYaml(value, indent + 1);
            } else {
                yaml += `${indentStr}${key}: ${jsonToYaml(value)}\n`;
            }
        });
        
        return yaml;
    }
    
    return String(json);
}

function copyToClipboard(text) {
    if (!text) {
        alert('没有可复制的内容');
        return;
    }
    
    navigator.clipboard.writeText(text).then(function() {
        alert('已复制到剪贴板');
    }).catch(function() {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        alert('已复制到剪贴板');
    });
}

function downloadFile(content, filename, mimeType) {
    if (!content) {
        alert('没有可下载的内容');
        return;
    }
    
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function showError(element, message) {
    element.textContent = message;
    element.classList.add('visible');
}

function hideError(element) {
    element.textContent = '';
    element.classList.remove('visible');
}
