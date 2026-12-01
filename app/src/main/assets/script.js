document.addEventListener('DOMContentLoaded', () => {
    // ============================================================
    // Constants & Categories
    // ============================================================
    const MONTH_NAMES = [
        'Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno',
        'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'
    ];
    const MONTH_SHORT = [
        'Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu',
        'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic'
    ];

    const CATEGORIES = {
        casa: { label: 'Casa', icon: '🏠', color: '#38bdf8' },
        bollette: { label: 'Bollette', icon: '⚡', color: '#f59e0b' },
        abbonamenti: { label: 'Abbonamenti', icon: '📱', color: '#a855f7' },
        trasporti: { label: 'Trasporti', icon: '🚗', color: '#10b981' },
        spesa: { label: 'Spesa', icon: '🛒', color: '#ec4899' },
        altro: { label: 'Altro', icon: '🎯', color: '#94a3b8' }
    };

    // ============================================================
    // DOM References
    // ============================================================
    const expenseForm = document.getElementById('expense-form');
    const expenseNameInput = document.getElementById('expense-name');
    const expenseCostInput = document.getElementById('expense-cost');
    const expenseDueDayInput = document.getElementById('expense-due-day');
    const expenseCategoryInput = document.getElementById('expense-category');
    const expenseNoteInput = document.getElementById('expense-note');
    const isRecurringToggle = document.getElementById('is-recurring');
    const recurringOptions = document.getElementById('recurring-options');
    const startMonthInput = document.getElementById('start-month');
    const endMonthInput = document.getElementById('end-month');
    const noEndDateToggle = document.getElementById('no-end-date');
    const monthsGrid = document.getElementById('months-grid');

    const expenseListEl = document.getElementById('expense-list');
    const emptyState = document.getElementById('empty-state');

    const totalExpensesEl = document.getElementById('total-expenses');
    const totalPaidEl = document.getElementById('total-paid');
    const totalUnpaidEl = document.getElementById('total-unpaid');
    const progressBar = document.getElementById('payment-progress');
    const progressPct = document.getElementById('progress-pct');

    const budgetValueEl = document.getElementById('budget-value');
    const budgetRemainingEl = document.getElementById('budget-remaining');
    const editBudgetBtn = document.getElementById('edit-budget-btn');
    const categoryChartSection = document.getElementById('category-chart-section');
    const categoryBarEl = document.getElementById('category-bar');
    const categoryLegendEl = document.getElementById('category-legend');

    const prevMonthBtn = document.getElementById('prev-month');
    const nextMonthBtn = document.getElementById('next-month');
    const currentMonthLabel = document.getElementById('current-month-label');
    const todayBtn = document.getElementById('today-btn');

    const searchInput = document.getElementById('search-input');
    const sortSelect = document.getElementById('sort-select');
    const filterBtns = document.querySelectorAll('.filter-btn');

    const toastEl = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');
    const toastUndo = document.getElementById('toast-undo');

    // Edit Modal
    const editModal = document.getElementById('edit-modal');
    const editForm = document.getElementById('edit-form');
    const editIdInput = document.getElementById('edit-id');
    const editNameInput = document.getElementById('edit-name');
    const editCostInput = document.getElementById('edit-cost');
    const editDueDayInput = document.getElementById('edit-due-day');
    const editCategoryInput = document.getElementById('edit-category');
    const editNoteInput = document.getElementById('edit-note');
    const editIsRecurring = document.getElementById('edit-is-recurring');
    const editRecurringOptions = document.getElementById('edit-recurring-options');
    const editStartMonth = document.getElementById('edit-start-month');
    const editEndMonth = document.getElementById('edit-end-month');
    const editNoEndDate = document.getElementById('edit-no-end-date');
    const editMonthsGrid = document.getElementById('edit-months-grid');
    const cancelEditBtn = document.getElementById('cancel-edit');

    // Scope Modal
    const scopeModal = document.getElementById('scope-modal');
    const scopeModalTitle = document.getElementById('scope-modal-title');
    const scopeModalDesc = document.getElementById('scope-modal-desc');
    const scopeFutureBtn = document.getElementById('scope-future-btn');
    const scopeAllBtn = document.getElementById('scope-all-btn');
    const scopeCancelBtn = document.getElementById('scope-cancel-btn');

    // Budget Modal
    const budgetModal = document.getElementById('budget-modal');
    const budgetForm = document.getElementById('budget-form');
    const budgetInput = document.getElementById('budget-input');
    const cancelBudgetBtn = document.getElementById('cancel-budget');

    // Backup & Settings Modal
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    const openBackupBtn = document.getElementById('open-backup-btn');
    const backupModal = document.getElementById('backup-modal');
    const closeBackupBtn = document.getElementById('close-backup-btn');
    const exportJsonBtn = document.getElementById('export-json-btn');
    const exportCsvBtn = document.getElementById('export-csv-btn');
    const importJsonInput = document.getElementById('import-json-input');
    const reminderEnabledToggle = document.getElementById('reminder-enabled');
    const reminderTimeInput = document.getElementById('reminder-time');
    const testReminderBtn = document.getElementById('test-reminder-btn');
    const reminderWebNote = document.getElementById('reminder-web-note');

    // ============================================================
    // State
    // ============================================================
    const now = new Date();
    const todayYear = now.getFullYear();
    const todayMonth = now.getMonth();
    let currentYear = todayYear;
    let currentMonth = todayMonth;
    let activeFilter = 'all';
    let searchQuery = '';
    let sortMode = 'manual';
    let toastTimeout = null;
    let undoAction = null;
    let pendingScopeHandlers = null;

    let expenses = safeJsonParse(localStorage.getItem('spendsmart_expenses'), []);
    let paymentHistory = safeJsonParse(localStorage.getItem('spendsmart_payments'), {});
    let monthlyBudget = parseBudget(localStorage.getItem('spendsmart_budget'));

    // Drag state
    let draggedItem = null;
    let draggedExpenseId = null;

    // ============================================================
    // Init
    // ============================================================
    initMonthsGrid(monthsGrid);
    updateMonthLabel();
    renderCurrentMonth();
    startMonthInput.value = getMonthKey(currentYear, currentMonth);

    // Expose Android back handler & export callback
    window.handleAndroidBack = () => {
        if (isModalOpen(scopeModal)) {
            closeModal(scopeModal);
            pendingScopeHandlers = null;
            return true;
        }
        if (isModalOpen(budgetModal)) {
            closeModal(budgetModal);
            return true;
        }
        if (isModalOpen(backupModal)) {
            closeModal(backupModal);
            return true;
        }
        if (isModalOpen(editModal)) {
            closeModal(editModal);
            return true;
        }
        return false;
    };

    window.onAndroidExportResult = (ok) => {
        showToast(ok ? '💾 File salvato con successo!' : '❌ Errore nel salvataggio del file', false);
    };

    window.onAndroidReminderStatus = (enabled, hour, minute, denied) => {
        if (reminderEnabledToggle) reminderEnabledToggle.checked = !!enabled;
        if (reminderTimeInput) {
            reminderTimeInput.value = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
        }
        if (denied) {
            showToast('⚠️ Permesso notifiche negato su Android', false);
        } else if (enabled) {
            showToast(`🔔 Promemoria attivo alle ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`, false);
        } else {
            showToast('🔕 Promemoria disattivato', false);
        }
    };

    window.onAndroidTestNotification = (sent) => {
        showToast(sent ? '🔔 Notifica di test inviata!' : '⚠️ Permesso notifiche non concesso', false);
    };

    initTheme();
    initReminderSettingsUI();
    syncToAndroidBridge();

    // ============================================================
    // Month Navigation
    // ============================================================
    prevMonthBtn.addEventListener('click', () => {
        currentMonth--;
        if (currentMonth < 0) {
            currentMonth = 11;
            currentYear--;
        }
        updateMonthLabel();
        renderCurrentMonth();
    });

    nextMonthBtn.addEventListener('click', () => {
        currentMonth++;
        if (currentMonth > 11) {
            currentMonth = 0;
            currentYear++;
        }
        updateMonthLabel();
        renderCurrentMonth();
    });

    todayBtn.addEventListener('click', () => {
        currentYear = todayYear;
        currentMonth = todayMonth;
        updateMonthLabel();
        renderCurrentMonth();
    });

    function updateMonthLabel() {
        currentMonthLabel.textContent = `${MONTH_NAMES[currentMonth]} ${currentYear}`;
        const isToday = currentYear === todayYear && currentMonth === todayMonth;
        todayBtn.classList.toggle('hidden', isToday);
    }

    function getMonthKey(year, month) {
        return `${year}-${String(month + 1).padStart(2, '0')}`;
    }

    function getPrevMonthKey(year, month) {
        let y = year;
        let m = month - 1;
        if (m < 0) {
            m = 11;
            y--;
        }
        return getMonthKey(y, m);
    }

    // ============================================================
    // Recurring Toggle & Tabs
    // ============================================================
    isRecurringToggle.addEventListener('change', () => {
        toggleRecurringOptions(recurringOptions, isRecurringToggle.checked);
    });

    noEndDateToggle.addEventListener('change', () => {
        endMonthInput.disabled = noEndDateToggle.checked;
        if (noEndDateToggle.checked) endMonthInput.value = '';
    });

    setupModeTabs(
        document.querySelector('.input-section .recurring-mode-tabs'),
        document.getElementById('range-mode'),
        document.getElementById('custom-mode')
    );

    setupModeTabs(
        document.querySelector('#edit-recurring-options .recurring-mode-tabs'),
        document.getElementById('edit-range-mode'),
        document.getElementById('edit-custom-mode')
    );

    function setupModeTabs(tabContainer, rangeEl, customEl) {
        if (!tabContainer) return;
        tabContainer.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                tabContainer.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                if (btn.dataset.mode === 'range') {
                    rangeEl.classList.remove('hidden');
                    customEl.classList.add('hidden');
                } else {
                    rangeEl.classList.add('hidden');
                    customEl.classList.remove('hidden');
                }
            });
        });
    }

    function toggleRecurringOptions(container, show) {
        if (show) {
            container.classList.remove('hidden');
            container.classList.add('visible');
        } else {
            container.classList.remove('visible');
            container.classList.add('hidden');
        }
    }

    function initMonthsGrid(container, selectedMonths = []) {
        container.innerHTML = '';
        MONTH_SHORT.forEach((name, idx) => {
            const chip = document.createElement('div');
            chip.className = 'month-chip';
            chip.textContent = name;
            chip.dataset.month = idx;
            if (selectedMonths.includes(idx)) chip.classList.add('selected');
            chip.addEventListener('click', () => chip.classList.toggle('selected'));
            container.appendChild(chip);
        });
    }

    function getSelectedMonths(container) {
        return Array.from(container.querySelectorAll('.month-chip.selected'))
            .map(c => parseInt(c.dataset.month, 10));
    }

    // ============================================================
    // Filters, Search & Sort
    // ============================================================
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeFilter = btn.dataset.filter;
            renderCurrentMonth();
        });
    });

    searchInput.addEventListener('input', () => {
        searchQuery = searchInput.value.trim().toLowerCase();
        renderCurrentMonth();
    });

    sortSelect.addEventListener('change', () => {
        sortMode = sortSelect.value;
        renderCurrentMonth();
    });

    // ============================================================
    // Add Expense
    // ============================================================
    expenseForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = expenseNameInput.value.trim();
        const cost = parseFloat(expenseCostInput.value);
        const dueDayVal = expenseDueDayInput.value ? parseInt(expenseDueDayInput.value, 10) : null;
        const dueDay = (dueDayVal && dueDayVal >= 1 && dueDayVal <= 31) ? dueDayVal : null;
        const category = expenseCategoryInput ? expenseCategoryInput.value : 'altro';
        const note = expenseNoteInput ? expenseNoteInput.value.trim() : '';

        if (!name || isNaN(cost) || cost <= 0) return;

        const isRecurring = isRecurringToggle.checked;
        const activeTab = document.querySelector('.input-section .recurring-mode-tabs .tab-btn.active');
        const recurringMode = activeTab ? activeTab.dataset.mode : 'range';

        const expense = {
            id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            name,
            cost,
            dueDay,
            category,
            note,
            isRecurring,
            recurringMode: isRecurring ? recurringMode : null,
            startMonth: isRecurring && recurringMode === 'range' ? (startMonthInput.value || getMonthKey(currentYear, currentMonth)) : null,
            endMonth: isRecurring && recurringMode === 'range' && !noEndDateToggle.checked ? (endMonthInput.value || null) : null,
            noEndDate: isRecurring && recurringMode === 'range' ? noEndDateToggle.checked : false,
            customMonths: isRecurring && recurringMode === 'custom' ? getSelectedMonths(monthsGrid) : [],
            position: expenses.length,
            createdMonth: getMonthKey(currentYear, currentMonth)
        };

        expenses.push(expense);
        saveData();

        // Reset form
        expenseNameInput.value = '';
        expenseCostInput.value = '';
        if (expenseDueDayInput) expenseDueDayInput.value = '';
        if (expenseNoteInput) expenseNoteInput.value = '';
        if (expenseCategoryInput) expenseCategoryInput.value = 'altro';
        isRecurringToggle.checked = false;
        toggleRecurringOptions(recurringOptions, false);
        noEndDateToggle.checked = false;
        endMonthInput.disabled = false;
        initMonthsGrid(monthsGrid);

        renderCurrentMonth();
        showToast('✅ Spesa aggiunta!', false);
    });

    // ============================================================
    // Active / Payment / Due Helpers
    // ============================================================
    function isExpenseActiveForMonth(expense, year, month) {
        const monthKey = getMonthKey(year, month);

        if (!expense.isRecurring) {
            return expense.createdMonth === monthKey;
        }

        if (expense.recurringMode === 'range') {
            const start = expense.startMonth || expense.createdMonth;
            const end = expense.noEndDate ? null : expense.endMonth;
            if (start && monthKey < start) return false;
            if (end && monthKey > end) return false;
            return true;
        }

        if (expense.recurringMode === 'custom') {
            if (expense.startMonth && monthKey < expense.startMonth) return false;
            if (expense.endMonth && monthKey > expense.endMonth) return false;
            return expense.customMonths && expense.customMonths.includes(month);
        }

        return expense.createdMonth === monthKey;
    }

    function hasPastOccurrences(expense, year, month) {
        if (!expense.isRecurring) return false;
        const currentKey = getMonthKey(year, month);
        const start = expense.startMonth || expense.createdMonth;
        if (start && start < currentKey) return true;
        // Also check if any earlier month has a payment recorded for this expense
        return Object.keys(paymentHistory).some(k => k < currentKey && paymentHistory[k] && paymentHistory[k][expense.id]);
    }

    function getPaymentStatus(expenseId, year, month) {
        const key = getMonthKey(year, month);
        return !!(paymentHistory[key] && paymentHistory[key][expenseId] === true);
    }

    function setPaymentStatus(expenseId, year, month, isPaid) {
        const key = getMonthKey(year, month);
        if (!paymentHistory[key]) paymentHistory[key] = {};
        paymentHistory[key][expenseId] = isPaid;
        saveData();
    }

    function isExpenseOverdue(expense, year, month) {
        if (getPaymentStatus(expense.id, year, month) || !expense.dueDay) return false;
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const effectiveDay = Math.min(expense.dueDay, daysInMonth);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const dueDate = new Date(year, month, effectiveDay);
        dueDate.setHours(0, 0, 0, 0);
        return today > dueDate;
    }

    function isExpenseDueToday(expense, year, month) {
        if (getPaymentStatus(expense.id, year, month) || !expense.dueDay) return false;
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const effectiveDay = Math.min(expense.dueDay, daysInMonth);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const dueDate = new Date(year, month, effectiveDay);
        dueDate.setHours(0, 0, 0, 0);
        return today.getTime() === dueDate.getTime();
    }

    // ============================================================
    // Render Current Month
    // ============================================================
    function renderCurrentMonth() {
        expenseListEl.innerHTML = '';

        const activeExpenses = expenses.filter(exp => isExpenseActiveForMonth(exp, currentYear, currentMonth));

        // Sort
        const sorted = [...activeExpenses].sort((a, b) => {
            if (sortMode === 'due') {
                return (a.dueDay || 99) - (b.dueDay || 99);
            }
            if (sortMode === 'cost-desc') {
                return b.cost - a.cost;
            }
            if (sortMode === 'unpaid-first') {
                const aPaid = getPaymentStatus(a.id, currentYear, currentMonth) ? 1 : 0;
                const bPaid = getPaymentStatus(b.id, currentYear, currentMonth) ? 1 : 0;
                if (aPaid !== bPaid) return aPaid - bPaid;
                const aOver = isExpenseOverdue(a, currentYear, currentMonth) ? 0 : 1;
                const bOver = isExpenseOverdue(b, currentYear, currentMonth) ? 0 : 1;
                if (aOver !== bOver) return aOver - bOver;
                return (a.dueDay || 99) - (b.dueDay || 99);
            }
            return (a.position || 0) - (b.position || 0);
        });

        // Apply filter & search
        const filtered = sorted.filter(exp => {
            const isPaid = getPaymentStatus(exp.id, currentYear, currentMonth);
            const isOverdue = isExpenseOverdue(exp, currentYear, currentMonth);
            if (activeFilter === 'paid' && !isPaid) return false;
            if (activeFilter === 'unpaid' && isPaid) return false;
            if (activeFilter === 'overdue' && !isOverdue) return false;

            if (searchQuery) {
                const haystack = `${exp.name} ${exp.note || ''} ${(CATEGORIES[exp.category]?.label || '')}`.toLowerCase();
                if (!haystack.includes(searchQuery)) return false;
            }
            return true;
        });

        if (filtered.length === 0) {
            emptyState.classList.remove('hidden');
        } else {
            emptyState.classList.add('hidden');
            filtered.forEach(exp => renderExpenseItem(exp));
        }

        updateSummary(activeExpenses);
    }

    // ============================================================
    // Render Single Expense Item
    // ============================================================
    function renderExpenseItem(expense) {
        const isPaid = getPaymentStatus(expense.id, currentYear, currentMonth);
        const isOverdue = isExpenseOverdue(expense, currentYear, currentMonth);
        const isDueToday = isExpenseDueToday(expense, currentYear, currentMonth);
        const cat = CATEGORIES[expense.category] || CATEGORIES.altro;

        const li = document.createElement('li');
        let classNames = 'expense-item';
        if (isPaid) classNames += ' paid';
        else if (isOverdue) classNames += ' overdue';
        else if (isDueToday) classNames += ' due-today';

        li.className = classNames;
        li.dataset.id = expense.id;
        li.draggable = sortMode === 'manual';

        const catBadgeHtml = `<span class="expense-cat-badge" style="border-color:${cat.color}55;color:${cat.color};background:${cat.color}18">${cat.icon} ${cat.label}</span>`;
        const recurringBadgeHtml = expense.isRecurring
            ? `<span class="expense-badge">🔄 Ricorrente</span>`
            : '';

        let dueBadgeHtml = '';
        if (expense.dueDay) {
            const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
            const effectiveDay = Math.min(expense.dueDay, daysInMonth);
            const monthShort = MONTH_SHORT[currentMonth];

            if (isPaid) {
                dueBadgeHtml = `<span class="expense-due-badge paid">📅 Scadeva il ${effectiveDay} ${monthShort}</span>`;
            } else if (isOverdue) {
                dueBadgeHtml = `<span class="expense-due-badge overdue">⚠️ Scaduta il ${effectiveDay} ${monthShort}</span>`;
            } else if (isDueToday) {
                dueBadgeHtml = `<span class="expense-due-badge due-today">⏰ Scade oggi (${effectiveDay} ${monthShort})</span>`;
            } else {
                dueBadgeHtml = `<span class="expense-due-badge upcoming">📅 Scadenza: ${effectiveDay} ${monthShort}</span>`;
            }
        }

        const noteHtml = expense.note
            ? `<span class="expense-note">📝 ${escapeHtml(expense.note)}</span>`
            : '';

        const handleStyle = sortMode === 'manual' ? '' : 'style="opacity:0.18;pointer-events:none;"';

        li.innerHTML = `
            <span class="drag-handle" ${handleStyle} title="Trascina per riordinare">⠿</span>
            <div class="expense-info">
                <span class="expense-name">${escapeHtml(expense.name)}</span>
                <span class="expense-cost">${expense.cost.toFixed(2)} €</span>
                ${noteHtml}
                <div class="expense-badges-row">${catBadgeHtml}${recurringBadgeHtml}${dueBadgeHtml}</div>
            </div>
            <div class="expense-actions">
                <button class="pay-btn" title="${isPaid ? 'Segna come Da Pagare' : 'Segna come Pagato'}">${isPaid ? '↩' : '✓'}</button>
                <button class="edit-btn" title="Modifica">✎</button>
                <button class="delete-btn" title="Elimina">&times;</button>
            </div>
        `;

        // Pay / Unpay button
        li.querySelector('.pay-btn').addEventListener('click', () => {
            const wasPaid = getPaymentStatus(expense.id, currentYear, currentMonth);
            setPaymentStatus(expense.id, currentYear, currentMonth, !wasPaid);

            if (!wasPaid) {
                showToast(`"${expense.name}" segnata come pagata`, true, () => {
                    setPaymentStatus(expense.id, currentYear, currentMonth, false);
                    renderCurrentMonth();
                });
            } else {
                showToast(`"${expense.name}" riportata a Da Pagare`, false);
            }
            renderCurrentMonth();
        });

        // Edit button
        li.querySelector('.edit-btn').addEventListener('click', () => openEditModal(expense));

        // Delete button
        li.querySelector('.delete-btn').addEventListener('click', () => {
            if (expense.isRecurring && hasPastOccurrences(expense, currentYear, currentMonth)) {
                openScopeModal(
                    'Elimina Spesa Ricorrente',
                    `Vuoi rimuovere "${expense.name}" solo da ${MONTH_NAMES[currentMonth]} ${currentYear} in poi (mantenendo lo storico passato) oppure da tutti i mesi?`,
                    () => {
                        const prevEnd = expense.endMonth;
                        const prevNoEnd = expense.noEndDate;
                        const target = expenses.find(e => e.id === expense.id);
                        if (!target) return;
                        target.endMonth = getPrevMonthKey(currentYear, currentMonth);
                        target.noEndDate = false;
                        saveData();
                        renderCurrentMonth();
                        showToast(`"${expense.name}" terminata da ${MONTH_SHORT[currentMonth]}`, true, () => {
                            target.endMonth = prevEnd;
                            target.noEndDate = prevNoEnd;
                            saveData();
                            renderCurrentMonth();
                        });
                    },
                    () => deleteExpenseCompletely(expense, li)
                );
            } else {
                deleteExpenseCompletely(expense, li);
            }
        });

        // Desktop Drag & Drop
        if (sortMode === 'manual') {
            li.addEventListener('dragstart', (e) => {
                draggedItem = li;
                draggedExpenseId = expense.id;
                li.classList.add('dragging');
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', expense.id);
            });

            li.addEventListener('dragend', () => {
                li.classList.remove('dragging');
                draggedItem = null;
                draggedExpenseId = null;
                document.querySelectorAll('.expense-item').forEach(item => item.classList.remove('drag-over'));
            });

            li.addEventListener('dragover', (e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                if (draggedItem && draggedItem !== li) li.classList.add('drag-over');
            });

            li.addEventListener('dragleave', () => li.classList.remove('drag-over'));

            li.addEventListener('drop', (e) => {
                e.preventDefault();
                li.classList.remove('drag-over');
                if (draggedItem && draggedItem !== li) {
                    const targetId = li.dataset.id;
                    const fromIndex = expenses.findIndex(exp => exp.id === draggedExpenseId);
                    const toIndex = expenses.findIndex(exp => exp.id === targetId);
                    if (fromIndex !== -1 && toIndex !== -1) {
                        const [movedExpense] = expenses.splice(fromIndex, 1);
                        expenses.splice(toIndex, 0, movedExpense);
                        expenses.forEach((exp, i) => { exp.position = i; });
                        saveData();
                        renderCurrentMonth();
                    }
                }
            });

            // Mobile Touch Drag & Drop on drag handle
            const handle = li.querySelector('.drag-handle');
            handle.addEventListener('touchstart', (e) => {
                e.preventDefault();
                li.classList.add('touch-dragging');
            }, { passive: false });

            handle.addEventListener('touchmove', (e) => {
                e.preventDefault();
                const touch = e.touches[0];
                const target = document.elementFromPoint(touch.clientX, touch.clientY)?.closest('.expense-item');
                if (target && target !== li && target.parentNode === expenseListEl) {
                    const rect = target.getBoundingClientRect();
                    const insertAfter = touch.clientY > rect.top + rect.height / 2;
                    expenseListEl.insertBefore(li, insertAfter ? target.nextSibling : target);
                }
            }, { passive: false });

            const finishTouchDrag = () => {
                if (!li.classList.contains('touch-dragging')) return;
                li.classList.remove('touch-dragging');
                syncPositionsFromDom();
            };

            handle.addEventListener('touchend', finishTouchDrag);
            handle.addEventListener('touchcancel', finishTouchDrag);
        }

        expenseListEl.appendChild(li);
    }

    function syncPositionsFromDom() {
        const orderedIds = Array.from(expenseListEl.querySelectorAll('.expense-item')).map(el => el.dataset.id);
        const visibleSet = new Set(orderedIds);
        const visibleOrdered = orderedIds.map(id => expenses.find(e => e.id === id)).filter(Boolean);
        const others = expenses.filter(e => !visibleSet.has(e.id));
        expenses = [...visibleOrdered, ...others];
        expenses.forEach((exp, i) => { exp.position = i; });
        saveData();
    }

    function deleteExpenseCompletely(expense, li) {
        const removedExpense = { ...expense };
        const idx = expenses.findIndex(e => e.id === expense.id);

        expenses = expenses.filter(e => e.id !== expense.id);
        saveData();

        li.style.transform = 'translateX(100%)';
        li.style.opacity = '0';
        li.style.transition = 'all 0.3s ease';
        setTimeout(() => renderCurrentMonth(), 300);

        showToast(`"${expense.name}" eliminata`, true, () => {
            expenses.splice(idx, 0, removedExpense);
            saveData();
            renderCurrentMonth();
        });
    }

    // ============================================================
    // Update Summary, Budget & Category Chart
    // ============================================================
    function updateSummary(activeExpenses) {
        let total = 0;
        let paid = 0;
        let unpaid = 0;
        const catTotals = {};

        activeExpenses.forEach(exp => {
            total += exp.cost;
            if (getPaymentStatus(exp.id, currentYear, currentMonth)) {
                paid += exp.cost;
            } else {
                unpaid += exp.cost;
            }
            const catKey = CATEGORIES[exp.category] ? exp.category : 'altro';
            catTotals[catKey] = (catTotals[catKey] || 0) + exp.cost;
        });

        totalExpensesEl.textContent = `${total.toFixed(2)} €`;
        totalPaidEl.textContent = `${paid.toFixed(2)} €`;
        totalUnpaidEl.textContent = `${unpaid.toFixed(2)} €`;

        const pct = total > 0 ? Math.round((paid / total) * 100) : 0;
        progressBar.style.width = `${pct}%`;
        progressPct.textContent = pct;

        // Budget display
        if (monthlyBudget !== null && monthlyBudget > 0) {
            budgetValueEl.textContent = `${monthlyBudget.toFixed(2)} €`;
            const remaining = monthlyBudget - total;
            budgetRemainingEl.classList.remove('hidden', 'positive', 'negative');
            if (remaining >= 0) {
                budgetRemainingEl.classList.add('positive');
                budgetRemainingEl.textContent = `Rimanente: +${remaining.toFixed(2)} €`;
            } else {
                budgetRemainingEl.classList.add('negative');
                budgetRemainingEl.textContent = `Superato di ${Math.abs(remaining).toFixed(2)} €`;
            }
            editBudgetBtn.textContent = 'Modifica';
        } else {
            budgetValueEl.textContent = 'Non impostato';
            budgetRemainingEl.classList.add('hidden');
            editBudgetBtn.textContent = 'Imposta';
        }

        // Category chart
        const entries = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);
        if (entries.length > 0 && total > 0) {
            categoryChartSection.classList.remove('hidden');
            categoryBarEl.innerHTML = '';
            categoryLegendEl.innerHTML = '';
            entries.forEach(([key, amt]) => {
                const cat = CATEGORIES[key];
                const share = (amt / total) * 100;

                const seg = document.createElement('div');
                seg.className = 'category-bar-segment';
                seg.style.width = `${share}%`;
                seg.style.backgroundColor = cat.color;
                seg.title = `${cat.label}: ${amt.toFixed(2)} € (${Math.round(share)}%)`;
                categoryBarEl.appendChild(seg);

                const leg = document.createElement('span');
                leg.className = 'category-legend-item';
                leg.innerHTML = `<span class="category-dot" style="background:${cat.color}"></span>${cat.icon} ${cat.label} ${Math.round(share)}%`;
                categoryLegendEl.appendChild(leg);
            });
        } else {
            categoryChartSection.classList.add('hidden');
        }
    }

    // ============================================================
    // Modal Helpers
    // ============================================================
    function openModal(modal) {
        modal.classList.remove('hidden');
        requestAnimationFrame(() => modal.classList.add('visible'));
    }

    function closeModal(modal) {
        modal.classList.remove('visible');
        setTimeout(() => modal.classList.add('hidden'), 260);
    }

    function isModalOpen(modal) {
        return !modal.classList.contains('hidden');
    }

    // ============================================================
    // Scope Modal (Recurring Edit/Delete)
    // ============================================================
    function openScopeModal(title, desc, onFuture, onAll) {
        scopeModalTitle.textContent = title;
        scopeModalDesc.textContent = desc;
        scopeFutureBtn.textContent = `Solo da ${MONTH_NAMES[currentMonth]} ${currentYear} in poi`;
        pendingScopeHandlers = { onFuture, onAll };
        openModal(scopeModal);
    }

    scopeFutureBtn.addEventListener('click', () => {
        const handlers = pendingScopeHandlers;
        pendingScopeHandlers = null;
        closeModal(scopeModal);
        if (handlers?.onFuture) handlers.onFuture();
    });

    scopeAllBtn.addEventListener('click', () => {
        const handlers = pendingScopeHandlers;
        pendingScopeHandlers = null;
        closeModal(scopeModal);
        if (handlers?.onAll) handlers.onAll();
    });

    scopeCancelBtn.addEventListener('click', () => {
        pendingScopeHandlers = null;
        closeModal(scopeModal);
    });

    scopeModal.addEventListener('click', (e) => {
        if (e.target === scopeModal) {
            pendingScopeHandlers = null;
            closeModal(scopeModal);
        }
    });

    // ============================================================
    // Edit Modal
    // ============================================================
    function openEditModal(expense) {
        editIdInput.value = expense.id;
        editNameInput.value = expense.name;
        editCostInput.value = expense.cost;
        if (editDueDayInput) editDueDayInput.value = expense.dueDay || '';
        if (editCategoryInput) editCategoryInput.value = CATEGORIES[expense.category] ? expense.category : 'altro';
        if (editNoteInput) editNoteInput.value = expense.note || '';
        editIsRecurring.checked = expense.isRecurring;

        toggleRecurringOptions(editRecurringOptions, expense.isRecurring);

        if (expense.isRecurring) {
            const tabs = editModal.querySelectorAll('.recurring-mode-tabs .tab-btn');
            tabs.forEach(t => {
                t.classList.toggle('active', t.dataset.mode === (expense.recurringMode || 'range'));
            });

            const editRangeMode = document.getElementById('edit-range-mode');
            const editCustomMode = document.getElementById('edit-custom-mode');
            if (expense.recurringMode === 'custom') {
                editRangeMode.classList.add('hidden');
                editCustomMode.classList.remove('hidden');
            } else {
                editRangeMode.classList.remove('hidden');
                editCustomMode.classList.add('hidden');
            }

            editStartMonth.value = expense.startMonth || '';
            editEndMonth.value = expense.endMonth || '';
            editNoEndDate.checked = expense.noEndDate || false;
            editEndMonth.disabled = editNoEndDate.checked;
            initMonthsGrid(editMonthsGrid, expense.customMonths || []);
        } else {
            initMonthsGrid(editMonthsGrid, []);
        }

        openModal(editModal);
    }

    cancelEditBtn.addEventListener('click', () => closeModal(editModal));
    editModal.addEventListener('click', (e) => {
        if (e.target === editModal) closeModal(editModal);
    });

    editIsRecurring.addEventListener('change', () => {
        toggleRecurringOptions(editRecurringOptions, editIsRecurring.checked);
    });

    editNoEndDate.addEventListener('change', () => {
        editEndMonth.disabled = editNoEndDate.checked;
        if (editNoEndDate.checked) editEndMonth.value = '';
    });

    editForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const id = editIdInput.value;
        const name = editNameInput.value.trim();
        const cost = parseFloat(editCostInput.value);
        const dueDayVal = editDueDayInput && editDueDayInput.value ? parseInt(editDueDayInput.value, 10) : null;
        const dueDay = (dueDayVal && dueDayVal >= 1 && dueDayVal <= 31) ? dueDayVal : null;
        const category = editCategoryInput ? editCategoryInput.value : 'altro';
        const note = editNoteInput ? editNoteInput.value.trim() : '';

        if (!name || isNaN(cost) || cost <= 0) return;

        const idx = expenses.findIndex(exp => exp.id === id);
        if (idx === -1) return;

        const original = expenses[idx];
        const isRecurring = editIsRecurring.checked;
        const activeTab = editModal.querySelector('.recurring-mode-tabs .tab-btn.active');
        const recurringMode = activeTab ? activeTab.dataset.mode : 'range';

        const updatedFields = {
            name,
            cost,
            dueDay,
            category,
            note,
            isRecurring,
            recurringMode: isRecurring ? recurringMode : null,
            startMonth: isRecurring && recurringMode === 'range' ? (editStartMonth.value || original.startMonth || getMonthKey(currentYear, currentMonth)) : null,
            endMonth: isRecurring && recurringMode === 'range' && !editNoEndDate.checked ? (editEndMonth.value || null) : null,
            noEndDate: isRecurring && recurringMode === 'range' ? editNoEndDate.checked : false,
            customMonths: isRecurring && recurringMode === 'custom' ? getSelectedMonths(editMonthsGrid) : []
        };

        closeModal(editModal);

        if (original.isRecurring && isRecurring && hasPastOccurrences(original, currentYear, currentMonth)) {
            openScopeModal(
                'Modifica Spesa Ricorrente',
                `Vuoi applicare la modifica a "${name}" solo da ${MONTH_NAMES[currentMonth]} ${currentYear} in poi (mantenendo invariati i mesi passati) oppure a tutti i mesi?`,
                () => {
                    const currentKey = getMonthKey(currentYear, currentMonth);
                    const prevKey = getPrevMonthKey(currentYear, currentMonth);
                    // Close old series at previous month
                    expenses[idx] = {
                        ...original,
                        endMonth: prevKey,
                        noEndDate: false
                    };
                    // Start new series from current month
                    const newId = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
                    const newExpense = {
                        ...original,
                        ...updatedFields,
                        id: newId,
                        startMonth: currentKey,
                        createdMonth: currentKey,
                        position: original.position
                    };
                    expenses.splice(idx + 1, 0, newExpense);
                    // Preserve current month payment state on the new id
                    if (paymentHistory[currentKey] && paymentHistory[currentKey][original.id]) {
                        paymentHistory[currentKey][newId] = true;
                        delete paymentHistory[currentKey][original.id];
                    }
                    saveData();
                    renderCurrentMonth();
                    showToast('✅ Modifica applicata da questo mese!', false);
                },
                () => {
                    expenses[idx] = { ...original, ...updatedFields };
                    saveData();
                    renderCurrentMonth();
                    showToast('✅ Spesa modificata su tutti i mesi!', false);
                }
            );
        } else {
            expenses[idx] = { ...original, ...updatedFields };
            saveData();
            renderCurrentMonth();
            showToast('✅ Spesa modificata!', false);
        }
    });

    // ============================================================
    // Budget Modal
    // ============================================================
    editBudgetBtn.addEventListener('click', () => {
        budgetInput.value = monthlyBudget !== null ? monthlyBudget : '';
        openModal(budgetModal);
        setTimeout(() => budgetInput.focus(), 100);
    });

    cancelBudgetBtn.addEventListener('click', () => closeModal(budgetModal));
    budgetModal.addEventListener('click', (e) => {
        if (e.target === budgetModal) closeModal(budgetModal);
    });

    budgetForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const raw = budgetInput.value.trim();
        if (!raw) {
            monthlyBudget = null;
            localStorage.removeItem('spendsmart_budget');
            showToast('Budget mensile rimosso', false);
        } else {
            const val = parseFloat(raw);
            if (isNaN(val) || val <= 0) return;
            monthlyBudget = val;
            localStorage.setItem('spendsmart_budget', String(val));
            showToast('✅ Budget mensile aggiornato!', false);
        }
        closeModal(budgetModal);
        renderCurrentMonth();
    });

    // ============================================================
    // Backup & Export / Import
    // ============================================================
    openBackupBtn.addEventListener('click', () => openModal(backupModal));
    closeBackupBtn.addEventListener('click', () => closeModal(backupModal));
    backupModal.addEventListener('click', (e) => {
        if (e.target === backupModal) closeModal(backupModal);
    });

    exportJsonBtn.addEventListener('click', () => {
        const payload = {
            app: 'SpendSmart',
            version: 2,
            exportedAt: new Date().toISOString(),
            expenses,
            paymentHistory,
            monthlyBudget
        };
        const dateStamp = new Date().toISOString().slice(0, 10);
        exportFile(`spendsmart_backup_${dateStamp}.json`, JSON.stringify(payload, null, 2), 'application/json');
        closeModal(backupModal);
    });

    exportCsvBtn.addEventListener('click', () => {
        const activeExpenses = expenses
            .filter(exp => isExpenseActiveForMonth(exp, currentYear, currentMonth))
            .sort((a, b) => (a.position || 0) - (b.position || 0));

        const header = ['Nome', 'Categoria', 'Costo (€)', 'Giorno Scadenza', 'Stato', 'Ricorrente', 'Note'];
        const rows = activeExpenses.map(exp => {
            const paid = getPaymentStatus(exp.id, currentYear, currentMonth) ? 'Pagata' : 'Da Pagare';
            const catLabel = (CATEGORIES[exp.category] || CATEGORIES.altro).label;
            return [
                csvEscape(exp.name),
                csvEscape(catLabel),
                exp.cost.toFixed(2).replace('.', ','),
                exp.dueDay || '',
                paid,
                exp.isRecurring ? 'Si' : 'No',
                csvEscape(exp.note || '')
            ].join(';');
        });

        const csvContent = '\uFEFF' + [header.join(';'), ...rows].join('\n');
        const monthKey = getMonthKey(currentYear, currentMonth);
        exportFile(`spendsmart_${monthKey}.csv`, csvContent, 'text/csv;charset=utf-8;');
        closeModal(backupModal);
    });

    importJsonInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            try {
                const parsed = JSON.parse(String(reader.result));
                if (!parsed || !Array.isArray(parsed.expenses)) {
                    showToast('❌ File di backup non valido', false);
                    return;
                }
                expenses = parsed.expenses;
                paymentHistory = parsed.paymentHistory && typeof parsed.paymentHistory === 'object' ? parsed.paymentHistory : {};
                if (typeof parsed.monthlyBudget === 'number' && parsed.monthlyBudget > 0) {
                    monthlyBudget = parsed.monthlyBudget;
                    localStorage.setItem('spendsmart_budget', String(monthlyBudget));
                } else {
                    monthlyBudget = null;
                    localStorage.removeItem('spendsmart_budget');
                }
                saveData();
                renderCurrentMonth();
                closeModal(backupModal);
                showToast(`✅ Importate ${expenses.length} spese!`, false);
            } catch {
                showToast('❌ Errore nella lettura del backup', false);
            } finally {
                importJsonInput.value = '';
            }
        };
        reader.readAsText(file);
    });

    function exportFile(filename, content, mimeType) {
        if (window.AndroidBridge && typeof window.AndroidBridge.saveFile === 'function') {
            window.AndroidBridge.saveFile(filename, content);
            return;
        }
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast(`💾 Scaricato ${filename}`, false);
    }

    // ============================================================
    // Toast Notifications
    // ============================================================
    function showToast(message, showUndo = false, undoCallback = null) {
        if (toastTimeout) {
            clearTimeout(toastTimeout);
            toastTimeout = null;
        }

        toastMessage.textContent = message;
        toastUndo.style.display = showUndo ? 'inline-block' : 'none';
        undoAction = undoCallback;

        toastEl.classList.remove('hidden');
        requestAnimationFrame(() => toastEl.classList.add('visible'));

        toastTimeout = setTimeout(() => hideToast(), showUndo ? 5000 : 2500);
    }

    function hideToast() {
        toastEl.classList.remove('visible');
        setTimeout(() => toastEl.classList.add('hidden'), 350);
        undoAction = null;
    }

    toastUndo.addEventListener('click', () => {
        if (undoAction) {
            undoAction();
            undoAction = null;
        }
        hideToast();
    });

    // ============================================================
    // Persistence & Utilities
    // ============================================================
    function saveData() {
        localStorage.setItem('spendsmart_expenses', JSON.stringify(expenses));
        localStorage.setItem('spendsmart_payments', JSON.stringify(paymentHistory));
        syncToAndroidBridge();
    }

    function syncToAndroidBridge() {
        if (window.AndroidBridge && typeof window.AndroidBridge.syncExpenses === 'function') {
            try {
                window.AndroidBridge.syncExpenses(
                    JSON.stringify(expenses),
                    JSON.stringify(paymentHistory)
                );
            } catch {
                // Ignore bridge sync issues on older devices
            }
        }
    }

    function initTheme() {
        const saved = localStorage.getItem('spendsmart_theme') || 'light';
        applyTheme(saved === 'dark', false);

        themeToggleBtn?.addEventListener('click', () => {
            const isCurrentlyDark = document.documentElement.getAttribute('data-theme') === 'dark';
            applyTheme(!isCurrentlyDark, true);
        });
    }

    function applyTheme(isDark, showFeedback) {
        document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
        localStorage.setItem('spendsmart_theme', isDark ? 'dark' : 'light');
        if (themeToggleBtn) {
            themeToggleBtn.textContent = isDark ? '☀️' : '🌙';
            themeToggleBtn.title = isDark ? 'Passa al tema Chiaro Sky' : 'Passa al tema Scuro Obsidian';
        }
        if (window.AndroidBridge && typeof window.AndroidBridge.setTheme === 'function') {
            try {
                window.AndroidBridge.setTheme(isDark);
            } catch {
                // Ignore
            }
        }
        if (showFeedback) {
            showToast(isDark ? '🌙 Tema Scuro Obsidian attivo' : '☀️ Tema Chiaro Sky attivo', false);
        }
    }

    function initReminderSettingsUI() {
        const hasAndroid = !!(window.AndroidBridge && typeof window.AndroidBridge.setReminders === 'function');
        if (!hasAndroid) {
            if (reminderEnabledToggle) reminderEnabledToggle.disabled = true;
            if (reminderTimeInput) reminderTimeInput.disabled = true;
            if (testReminderBtn) testReminderBtn.disabled = true;
            if (reminderWebNote) reminderWebNote.classList.remove('hidden');
            return;
        }

        try {
            const raw = window.AndroidBridge.getReminderSettings();
            const cfg = JSON.parse(raw);
            if (reminderEnabledToggle) reminderEnabledToggle.checked = !!cfg.enabled;
            if (reminderTimeInput) {
                reminderTimeInput.value = `${String(cfg.hour ?? 9).padStart(2, '0')}:${String(cfg.minute ?? 0).padStart(2, '0')}`;
            }
        } catch {
            // Default 09:00
        }

        const applyReminder = () => {
            const [hStr, mStr] = (reminderTimeInput?.value || '09:00').split(':');
            const hour = parseInt(hStr, 10) || 9;
            const minute = parseInt(mStr, 10) || 0;
            syncToAndroidBridge();
            window.AndroidBridge.setReminders(!!reminderEnabledToggle.checked, hour, minute);
        };

        reminderEnabledToggle?.addEventListener('change', applyReminder);
        reminderTimeInput?.addEventListener('change', () => {
            if (reminderEnabledToggle?.checked) applyReminder();
        });
        testReminderBtn?.addEventListener('click', () => {
            syncToAndroidBridge();
            window.AndroidBridge.sendTestNotification();
        });
    }

    function safeJsonParse(raw, fallback) {
        try {
            return raw ? JSON.parse(raw) : fallback;
        } catch {
            return fallback;
        }
    }

    function parseBudget(raw) {
        if (!raw) return null;
        const n = parseFloat(raw);
        return !isNaN(n) && n > 0 ? n : null;
    }

    function escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    function csvEscape(str) {
        const s = String(str).replace(/"/g, '""');
        return `"${s}"`;
    }
});
