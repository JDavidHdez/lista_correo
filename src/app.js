    let emailBlocks = [];
        
    // Configurar drag & drop
    const uploadZone = document.querySelector('.upload-zone');
    const fileInput = document.getElementById('fileInput');
    
    uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadZone.classList.add('dragover');
    });
    
    uploadZone.addEventListener('dragleave', () => {
        uploadZone.classList.remove('dragover');
    });
    
    uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadZone.classList.remove('dragover');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            processFile(files[0]);
        }
    });
    
    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            processFile(e.target.files[0]);
        }
    });
    
    function showError(message) {
        const errorDiv = document.getElementById('errorDiv');
        const errorMessage = document.getElementById('errorMessage');
        errorMessage.textContent = message;
        errorDiv.style.display = 'block';
    }
    
    function hideError() {
        document.getElementById('errorDiv').style.display = 'none';
    }
    
    function showLoading() {
        document.getElementById('loadingDiv').style.display = 'block';
    }
    
    function hideLoading() {
        document.getElementById('loadingDiv').style.display = 'none';
    }
    
    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email.trim());
    }
    
    function processFile(file) {
        hideError();
        
        if (!file.name.toLowerCase().endsWith('.csv')) {
            showError('Por favor, selecciona un archivo CSV válido.');
            return;
        }
        
        showLoading();
        
        Papa.parse(file, {
            header: false,
            skipEmptyLines: true,
            dynamicTyping: false,
            complete: function(results) {
                hideLoading();
                
                try {
                    // Extraer todos los correos de todas las columnas y filas
                    let allEmails = [];
                    
                    results.data.forEach(row => {
                        if (Array.isArray(row)) {
                            row.forEach(cell => {
                                if (cell && typeof cell === 'string') {
                                    const cleanEmail = cell.trim();
                                    if (cleanEmail && isValidEmail(cleanEmail)) {
                                        allEmails.push(cleanEmail);
                                    }
                                }
                            });
                        }
                    });
                    
                    if (allEmails.length === 0) {
                        showError('No se encontraron correos electrónicos válidos en el archivo.');
                        return;
                    }
                    
                    // Eliminar duplicados
                    const originalCount = allEmails.length;
                    const uniqueEmails = [...new Set(allEmails)];
                    const duplicatesCount = originalCount - uniqueEmails.length;
                    
                    // Crear bloques de 50 correos
                    emailBlocks = [];
                    for (let i = 0; i < uniqueEmails.length; i += 50) {
                        emailBlocks.push(uniqueEmails.slice(i, i + 50));
                    }
                    
                    // Mostrar estadísticas
                    document.getElementById('totalEmails').textContent = originalCount;
                    document.getElementById('totalBlocks').textContent = emailBlocks.length;
                    document.getElementById('validEmails').textContent = uniqueEmails.length;
                    document.getElementById('duplicates').textContent = duplicatesCount;
                    document.getElementById('statsDiv').style.display = 'block';
                    
                    // Mostrar resultados
                    displayResults();
                    
                } catch (error) {
                    console.error('Error procesando archivo:', error);
                    showError('Error al procesar el archivo. Verifica que sea un CSV válido.');
                }
            },
            error: function(error) {
                hideLoading();
                console.error('Error parsing CSV:', error);
                showError('Error al leer el archivo CSV. Verifica que el formato sea correcto.');
            }
        });
    }
    
    function displayResults() {
        const resultsDiv = document.getElementById('resultsDiv');
        resultsDiv.innerHTML = '';
        
        emailBlocks.forEach((block, index) => {
            const blockDiv = document.createElement('div');
            blockDiv.className = 'email-block';
            
            const emailsText = block.join(', ');
            
            blockDiv.innerHTML = `
                <div class="block-header">
                    <span>Bloque ${index + 1} (${block.length} correos)</span>
                    <button class="copy-btn" onclick="copyToClipboard('${emailsText}', this)">
                        📋 Copiar
                    </button>
                </div>
                <div class="block-content">
                    <div class="email-list">${emailsText}</div>
                </div>
            `;
            
            resultsDiv.appendChild(blockDiv);
        });
        
        resultsDiv.style.display = 'block';
    }
    
    function copyToClipboard(text, buttonElement) {
        navigator.clipboard.writeText(text).then(() => {
            const originalText = buttonElement.textContent;
            buttonElement.textContent = '✅ ¡Copiado!';
            buttonElement.classList.add('copied');
            
            setTimeout(() => {
                buttonElement.textContent = originalText;
                buttonElement.classList.remove('copied');
            }, 2000);
        }).catch(err => {
            console.error('Error al copiar:', err);
            // Fallback para navegadores que no soportan clipboard API
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            
            buttonElement.textContent = '✅ ¡Copiado!';
            buttonElement.classList.add('copied');
            
            setTimeout(() => {
                buttonElement.textContent = '📋 Copiar';
                buttonElement.classList.remove('copied');
            }, 2000);
        });
    }