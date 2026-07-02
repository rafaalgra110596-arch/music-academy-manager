/* ==========================================================================
   CLAVE DE SOL - CORE APPLICATION LOGIC (FROM SCRATCH)
   ========================================================================== */

const DISCIPLINAS = ["Canto", "Piano", "Guitarra", "Batería"];
const NOMBRES_MESES = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];

/**
 * AppState manages the local database, loading and saving from/to LocalStorage.
 */
class AppState {
    constructor() {
        this.students = [];
        this.payments = [];
        this.tasks = [];
        this.settings = {
            disciplinePrices: {
                Canto: 15000,
                Piano: 18000,
                Guitarra: 12000,
                Batería: 20000
            },
            surchargePercentage: 10 // Default: 10%
        };
        this.loadFromLocalStorage();
    }

    loadFromLocalStorage() {
        try {
            const studentsData = localStorage.getItem('clave_students');
            const paymentsData = localStorage.getItem('clave_payments');
            const settingsData = localStorage.getItem('clave_settings');
            const tasksData = localStorage.getItem('clave_tasks');

            this.students = studentsData ? JSON.parse(studentsData) : [];
            this.payments = paymentsData ? JSON.parse(paymentsData) : [];
            this.tasks = tasksData ? JSON.parse(tasksData) : [];
            
            if (settingsData) {
                this.settings = JSON.parse(settingsData);
                // Backwards compatibility/integrity checks
                if (!this.settings.disciplinePrices) {
                    this.settings.disciplinePrices = { Canto: 15000, Piano: 18000, Guitarra: 12000, Batería: 20000 };
                }
                if (this.settings.surchargePercentage === undefined) {
                    this.settings.surchargePercentage = 10;
                }
            }
        } catch (e) {
            console.error("Error loading from local storage, resetting...", e);
            this.resetDatabase();
        }
    }

    saveToLocalStorage() {
        try {
            localStorage.setItem('clave_students', JSON.stringify(this.students));
            localStorage.setItem('clave_payments', JSON.stringify(this.payments));
            localStorage.setItem('clave_settings', JSON.stringify(this.settings));
            localStorage.setItem('clave_tasks', JSON.stringify(this.tasks));
        } catch (e) {
            console.error("Error saving to local storage", e);
        }
    }

    resetDatabase() {
        this.students = [];
        this.payments = [];
        this.tasks = [];
        this.settings = {
            disciplinePrices: {
                Canto: 15000,
                Piano: 18000,
                Guitarra: 12000,
                Batería: 20000
            },
            surchargePercentage: 10
        };
        this.saveToLocalStorage();
    }

    loadDemoData() {
        this.settings = {
            disciplinePrices: {
                Canto: 15000,
                Piano: 18000,
                Guitarra: 12000,
                Batería: 20000
            },
            surchargePercentage: 20 // Demo starts with 20% surcharge
        };

        // We assume today is June 26, 2026 for simulation purposes
        this.students = [
            {
                id: "st-101",
                name: "Esteban Rossi",
                email: "esteban.rossi@gmail.com",
                phone: "5493544558899",
                discipline: "Piano",
                fee: 18000,
                enrollmentDate: "2026-03-01" // Regular student
            },
            {
                id: "st-102",
                name: "Mariana Delgado",
                email: "mariana.del@yahoo.com.ar",
                phone: "5493544112233",
                discipline: "Canto",
                fee: 15000,
                enrollmentDate: "2026-04-10" // Regular student
            },
            {
                id: "st-103",
                name: "Julián Ortega",
                email: "julian.ortega@hotmail.com",
                phone: "5493544998877",
                discipline: "Guitarra",
                fee: 12000,
                enrollmentDate: "2026-06-18" // New student registered AFTER the 15th
            },
            {
                id: "st-104",
                name: "Lucas Benítez",
                email: "lucasb@gmail.com",
                phone: "5493544443322",
                discipline: "Batería",
                fee: 20000,
                enrollmentDate: "2026-06-08" // New student registered BEFORE the 15th
            },
            {
                id: "st-105",
                name: "Clara Domínguez",
                email: "clara.dominguez@gmail.com",
                phone: "5493544665544",
                discipline: "Piano",
                fee: 18000,
                enrollmentDate: "2026-05-15" // Regular student active from May
            }
        ];

        // Seeded Payments
        this.payments = [
            // Esteban Rossi: March paid on time, April paid late, May paid on time, June unpaid (Overdue since today is June 26)
            {
                id: "pay-01",
                studentId: "st-101",
                month: 3,
                year: 2026,
                paymentDate: "2026-03-10",
                baseAmount: 18000,
                surchargePercentage: 20,
                surchargeAmount: 0,
                totalPaid: 18000
            },
            {
                id: "pay-02",
                studentId: "st-101",
                month: 4,
                year: 2026,
                paymentDate: "2026-04-20", // Late (Vence el 15)
                baseAmount: 18000,
                surchargePercentage: 20,
                surchargeAmount: 3600, // 20% of 18000
                totalPaid: 21600
            },
            {
                id: "pay-03",
                studentId: "st-101",
                month: 5,
                year: 2026,
                paymentDate: "2026-05-12",
                baseAmount: 18000,
                surchargePercentage: 20,
                surchargeAmount: 0,
                totalPaid: 18000
            },

            // Mariana Delgado: April paid on time, May paid late, June paid on time (June 10th)
            {
                id: "pay-04",
                studentId: "st-102",
                month: 4,
                year: 2026,
                paymentDate: "2026-04-14",
                baseAmount: 15000,
                surchargePercentage: 20,
                surchargeAmount: 0,
                totalPaid: 15000
            },
            {
                id: "pay-05",
                studentId: "st-102",
                month: 5,
                year: 2026,
                paymentDate: "2026-05-25", // Late
                baseAmount: 15000,
                surchargePercentage: 20,
                surchargeAmount: 3000,
                totalPaid: 18000
            },
            {
                id: "pay-06",
                studentId: "st-102",
                month: 6,
                year: 2026,
                paymentDate: "2026-06-10", // On time
                baseAmount: 15000,
                surchargePercentage: 20,
                surchargeAmount: 0,
                totalPaid: 15000
            },

            // Clara Domínguez: May paid on time. June is unpaid (Overdue since today is June 26)
            {
                id: "pay-07",
                studentId: "st-105",
                month: 5,
                year: 2026,
                paymentDate: "2026-05-14",
                baseAmount: 18000,
                surchargePercentage: 20,
                surchargeAmount: 0,
                totalPaid: 18000
            }
        ];

        this.tasks = [
            { id: "tk-1", text: "Preparar audición de piano de fin de mes", completed: false },
            { id: "tk-2", text: "Comprar cuerdas de repuesto para guitarra", completed: true },
            { id: "tk-3", text: "Revisar lista de alumnos morosos de junio", completed: false }
        ];

        this.saveToLocalStorage();
    }
}

/**
 * Controller class managing DOM rendering, events and calculations.
 */
class ClaveManager {
    constructor() {
        this.state = new AppState();
        this.currentTab = 'dashboard';
        
        this.initDOM();
        this.initEvents();
        this.renderAll();
        
        // Execute daily account checks upon startup
        this.checkAccountsStatus();
    }

    initDOM() {
        // Navigation
        this.navButtons = document.querySelectorAll('.nav-item');
        this.tabContents = document.querySelectorAll('.tab-content');
        
        // Header
        this.pageTitle = document.getElementById('page-title');
        this.pageSubtitle = document.getElementById('page-subtitle');
        this.headerDate = document.getElementById('header-date');
        
        // Filters
        this.filterDashMonth = document.getElementById('filter-dash-month');
        this.filterDashYear = document.getElementById('filter-dash-year');
        this.searchStudent = document.getElementById('search-student');
        this.filterDisciplineStudents = document.getElementById('filter-discipline-students');
        this.filterPaymentMonth = document.getElementById('filter-payment-month');
        this.filterPaymentYear = document.getElementById('filter-payment-year');
        this.filterPaymentStatus = document.getElementById('filter-payment-status');
        
        // Mora configs
        this.paymentMoraSelect = document.getElementById('payment-mora-select');
        
        // Google Tasks DOM
        this.dashboardTaskInput = document.getElementById('dashboard-task-input');
        this.dashboardTasksContainer = document.getElementById('dashboard-tasks-container');
        
        // Modals
        this.modalStudent = document.getElementById('modal-student');
        this.modalPayment = document.getElementById('modal-payment');
        this.modalProfile = document.getElementById('modal-student-profile');
        
        // Forms
        this.formStudent = document.getElementById('form-student');
        this.formPayment = document.getElementById('form-payment');
        this.formDisciplinePrices = document.getElementById('form-discipline-prices');
        
        // Modal inputs
        this.studentIdInput = document.getElementById('student-id');
        this.studentNameInput = document.getElementById('student-name');
        this.studentEmailInput = document.getElementById('student-email');
        this.studentPhoneInput = document.getElementById('student-phone');
        this.studentDisciplineSelect = document.getElementById('student-discipline');
        this.studentFeeInput = document.getElementById('student-fee');
        this.studentEnrollmentDateInput = document.getElementById('student-enrollment-date');
        
        this.paymentIdInput = document.getElementById('payment-id');
        this.paymentStudentSelect = document.getElementById('payment-student-id');
        this.paymentMonthSelect = document.getElementById('payment-month');
        this.paymentYearSelect = document.getElementById('payment-year');
        this.paymentDateInput = document.getElementById('payment-date');
        this.paymentBaseAmountInput = document.getElementById('payment-base-amount');
        
        // Calculation preview DOM
        this.calcPreviewCard = document.getElementById('calc-preview-card');
        this.lblCalcBase = document.getElementById('lbl-calc-base');
        this.rowCalcSurcharge = document.getElementById('row-calc-surcharge');
        this.lblCalcSurchargePct = document.getElementById('lbl-calc-surcharge-pct');
        this.lblCalcSurcharge = document.getElementById('lbl-calc-surcharge');
        this.lblCalcTotal = document.getElementById('lbl-calc-total');
        this.lblCalcMsg = document.getElementById('lbl-calc-msg');
        
        // Price Settings inputs
        this.priceCantoInput = document.getElementById('price-canto');
        this.pricePianoInput = document.getElementById('price-piano');
        this.priceGuitarraInput = document.getElementById('price-guitarra');
        this.priceBateriaInput = document.getElementById('price-bateria');
        this.updateExistingFeesCheckbox = document.getElementById('update-existing-fees');
        
        // Excel exports selectors
        this.exportMonthSelect = document.getElementById('export-month');
        this.exportYearSelect = document.getElementById('export-year');

        // Set default filter and form values to current date
        const today = new Date();
        this.headerDate.textContent = today.toLocaleDateString('es-ES', { 
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
        });
        
        const currentMonth = today.getMonth() + 1;
        const currentYear = today.getFullYear();
        
        this.filterDashMonth.value = currentMonth;
        this.filterDashYear.value = currentYear;
        this.filterPaymentMonth.value = currentMonth;
        this.filterPaymentYear.value = currentYear;
        this.exportMonthSelect.value = currentMonth;
        this.exportYearSelect.value = currentYear;
        this.paymentMonthSelect.value = currentMonth;
        this.paymentYearSelect.value = currentYear;
        
        this.paymentDateInput.value = this.formatDateYYYYMMDD(today);

        // Sidebar collapse logic
        this.btnToggleSidebar = document.getElementById('btn-toggle-sidebar');
        this.appContainer = document.querySelector('.app-container');
        
        // Restore sidebar state
        const isCollapsed = localStorage.getItem('clave_sidebar_collapsed') === 'true';
        if (isCollapsed) {
            this.appContainer.classList.add('sidebar-collapsed');
        }
    }

    initEvents() {
        // Tab switching
        this.navButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const tab = btn.getAttribute('data-tab');
                this.switchTab(tab);
            });
        });

        // Sidebar toggle event
        if (this.btnToggleSidebar) {
            this.btnToggleSidebar.addEventListener('click', () => {
                const collapsed = this.appContainer.classList.toggle('sidebar-collapsed');
                localStorage.setItem('clave_sidebar_collapsed', collapsed);
            });
        }

        // Search & Filters change listeners
        this.searchStudent.addEventListener('input', () => this.renderStudentsList());
        this.filterDisciplineStudents.addEventListener('change', () => this.renderStudentsList());
        
        this.filterDashMonth.addEventListener('change', () => this.renderDashboard());
        this.filterDashYear.addEventListener('change', () => this.renderDashboard());
        
        this.filterPaymentMonth.addEventListener('change', () => this.renderPaymentsList());
        this.filterPaymentYear.addEventListener('change', () => this.renderPaymentsList());
        this.filterPaymentStatus.addEventListener('change', () => this.renderPaymentsList());
        
        // Surcharge selector listener in Payment Modal (Global Controller)
        this.paymentMoraSelect.addEventListener('change', (e) => {
            this.paymentMoraManuallyEdited = true;
            const percent = Number(e.target.value);
            this.state.settings.surchargePercentage = percent;
            this.state.saveToLocalStorage();
            
            // Recalculate preview inside the modal
            this.updatePaymentModalCalculatorPreview();
            
            // Recalculate and update the dashboard alerts, metrics and lists in the background
            this.renderAll();
            
            this.showToast(`Mora del sistema actualizada al ${percent}%`, "success");
        });
        
        // Google Tasks keydown listener
        this.dashboardTaskInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                this.addTaskFromDashboard();
            }
        });
        
        // Triggers to open modals
        document.getElementById('btn-quick-new-student').addEventListener('click', () => this.openStudentModal());
        document.getElementById('btn-quick-new-payment').addEventListener('click', () => this.openPaymentModal());
        document.getElementById('btn-new-student').addEventListener('click', () => this.openStudentModal());
        document.getElementById('btn-new-payment').addEventListener('click', () => this.openPaymentModal());
        
        // Close modals buttons
        document.getElementById('btn-close-student-modal').addEventListener('click', () => this.closeModal('modal-student'));
        document.getElementById('btn-cancel-student').addEventListener('click', () => this.closeModal('modal-student'));
        document.getElementById('btn-close-payment-modal').addEventListener('click', () => this.closeModal('modal-payment'));
        document.getElementById('btn-cancel-payment').addEventListener('click', () => this.closeModal('modal-payment'));
        document.getElementById('btn-close-profile-modal').addEventListener('click', () => this.closeModal('modal-student-profile'));
        
        // Form submits
        this.formStudent.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveStudent();
        });
        
        this.formPayment.addEventListener('submit', (e) => {
            e.preventDefault();
            this.savePayment();
        });
        
        this.formDisciplinePrices.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveDisciplinePrices();
        });
        
        // Prefill modal values based on selections
        this.studentDisciplineSelect.addEventListener('change', () => this.handleDisciplinePricePrefill());
        this.paymentStudentSelect.addEventListener('change', () => this.handlePaymentStudentSelectChange());
        this.paymentMonthSelect.addEventListener('change', () => this.handlePaymentStudentSelectChange());
        this.paymentYearSelect.addEventListener('change', () => this.handlePaymentStudentSelectChange());
        this.paymentDateInput.addEventListener('change', () => {
            this.paymentDateManuallyEdited = true;
            this.updatePaymentModalCalculatorPreview();
        });
        this.paymentBaseAmountInput.addEventListener('input', () => this.updatePaymentModalCalculatorPreview());
        
        // Excel export trigger
        document.getElementById('btn-export-excel').addEventListener('click', () => {
            const m = Number(this.exportMonthSelect.value);
            const y = Number(this.exportYearSelect.value);
            this.exportToExcel(m, y);
        });

        // Backup Actions
        document.getElementById('btn-backup-download').addEventListener('click', () => this.downloadJSONBackup());
        document.getElementById('btn-backup-upload-trigger').addEventListener('click', () => {
            document.getElementById('backup-file-input').click();
        });
        document.getElementById('backup-file-input').addEventListener('change', (e) => this.uploadJSONBackup(e));
        
        // Reset and demo seeding
        document.getElementById('btn-reset-database').addEventListener('click', () => {
            if (confirm("¿Estás seguro de restablecer toda la base de datos? Se borrarán permanentemente alumnos, pagos y configuraciones.")) {
                this.state.resetDatabase();
                this.renderAll();
                this.showToast("Base de datos borrada con éxito", "danger");
            }
        });
        
        document.getElementById('btn-load-demo-data').addEventListener('click', () => {
            if (confirm("¿Cargar alumnos y pagos de prueba? Se sobrescribirán los datos actuales.")) {
                this.state.loadDemoData();
                this.renderAll();
                this.showToast("Datos de demostración cargados exitosamente", "success");
            }
        });

        // Close on backdrop overlay click
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal-overlay')) {
                e.target.classList.remove('active');
            }
        });
    }

    switchTab(tabName) {
        this.currentTab = tabName;
        
        this.navButtons.forEach(btn => {
            if (btn.getAttribute('data-tab') === tabName) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        this.tabContents.forEach(content => {
            if (content.getAttribute('id') === `section-${tabName}`) {
                content.classList.add('active');
            } else {
                content.classList.remove('active');
            }
        });

        const titleMap = {
            'dashboard': { title: 'Dashboard', subtitle: 'Vista general de la academia de música' },
            'students': { title: 'Alumnos registrados', subtitle: 'Listado completo de alumnos y fichas pedagógicas' },
            'unsubscribed': { title: 'Dados de Baja', subtitle: 'Historial de alumnos desvinculados de la academia' },
            'payments': { title: 'Cobros y Mensualidades', subtitle: 'Seguimiento financiero mensual de cobros y deudas' },
            'settings': { title: 'Configuración general', subtitle: 'Ajustes de tarifas bases, mora y respaldo de base de datos' }
        };

        if (titleMap[tabName]) {
            this.pageTitle.textContent = titleMap[tabName].title;
            this.pageSubtitle.textContent = titleMap[tabName].subtitle;
        }

        this.renderTab(tabName);
    }

    renderTab(tabName) {
        switch (tabName) {
            case 'dashboard':
                this.renderDashboard();
                break;
            case 'students':
                this.renderStudentsList();
                break;
            case 'unsubscribed':
                this.renderUnsubscribedStudentsList();
                break;
            case 'payments':
                this.renderPaymentsList();
                break;
            case 'settings':
                this.renderSettings();
                break;
        }
    }

    renderAll() {
        this.renderDashboard();
        this.renderStudentsList();
        this.renderUnsubscribedStudentsList();
        this.renderPaymentsList();
        this.renderSettings();
    }

    /**
     * Daily check triggers automatically on start or tab changes to update account states
     */
    checkAccountsStatus() {
        // Daily execution just re-renders dashboard and lists to correctly mark overdue balances
        this.renderDashboard();
    }

    addTaskFromDashboard() {
        const text = this.dashboardTaskInput.value.trim();
        if (!text) return;
        
        const newTask = {
            id: 'tk-' + Date.now().toString().slice(-5) + Math.random().toString(36).substring(2, 5),
            text: text,
            completed: false
        };
        
        this.state.tasks.push(newTask);
        this.state.saveToLocalStorage();
        
        this.dashboardTaskInput.value = "";
        this.renderDashboardTasks();
        this.showToast("Tarea añadida a la agenda", "success");
    }

    toggleTask(taskId) {
        const idx = this.state.tasks.findIndex(t => t.id === taskId);
        if (idx !== -1) {
            this.state.tasks[idx].completed = !this.state.tasks[idx].completed;
            this.state.saveToLocalStorage();
            this.renderDashboardTasks();
            const statusMsg = this.state.tasks[idx].completed ? "Tarea completada" : "Tarea desmarcada";
            this.showToast(statusMsg, "success");
        }
    }

    deleteTask(taskId) {
        this.state.tasks = this.state.tasks.filter(t => t.id !== taskId);
        this.state.saveToLocalStorage();
        this.renderDashboardTasks();
        this.showToast("Tarea eliminada", "danger");
    }

    renderDashboardTasks() {
        const container = this.dashboardTasksContainer;
        if (!container) return;
        
        if (this.state.tasks.length === 0) {
            container.innerHTML = `<div class="empty-state" style="padding: 10px 0;">No hay tareas pendientes.</div>`;
            return;
        }

        // Sort tasks: uncompleted first, then completed
        const sorted = [...this.state.tasks].sort((a,b) => a.completed - b.completed);

        container.innerHTML = sorted.map(t => `
            <div class="task-item ${t.completed ? 'completed' : ''}">
                <div class="task-content">
                    <input type="checkbox" ${t.completed ? "checked" : ""} onchange="app.toggleTask('${t.id}')">
                    <span>${t.text}</span>
                </div>
                <button class="action-btn action-btn-delete" onclick="app.deleteTask('${t.id}')" title="Eliminar tarea">
                    <svg viewBox="0 0 24 24" width="14" height="14" stroke="var(--danger)" stroke-width="2.5" fill="none">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>
            </div>
        `).join('');
    }

    /* ==========================================================================
       BILLING CALCULATOR ENGINE
       ========================================================================== */
    
    /**
     * Calculates the billing status of a student for a specific period
     */
    calculateStatus(student, month, year, payment = null) {
        const [enrollYear, enrollMonth, enrollDay] = this.parseDateString(student.enrollmentDate);
        
        // Date checks - Is student active in this period?
        const periodStart = new Date(year, month - 1, 1);
        const enrollDateObj = new Date(enrollYear, enrollMonth - 1, enrollDay);
        
        // If billing month is before enrollment, student is not active
        if (year < enrollYear || (year === enrollYear && month < enrollMonth)) {
            return null;
        }

        let isFirstMonth = (enrollYear === year && enrollMonth === month);
        let baseAmount = student.fee;
        let isProrated = false;
        let dueDateStr = "";
        
        // 1. Calculate base fee (prorate if new student and registered >= 15th)
        if (isFirstMonth) {
            if (enrollDay >= 15) {
                const totalDaysInMonth = new Date(year, month, 0).getDate();
                const remainingDays = totalDaysInMonth - enrollDay + 1;
                const dailyFee = student.fee / totalDaysInMonth;
                baseAmount = Math.round(dailyFee * remainingDays);
                isProrated = true;
            }
            
            // Due date: Max of 15th of the month OR 5 days grace period after enrollment
            const regularDue = `${year}-${String(month).padStart(2, '0')}-15`;
            const graceDueTemp = new Date(enrollYear, enrollMonth - 1, enrollDay + 5);
            const graceDue = this.formatDateYYYYMMDD(graceDueTemp);
            
            dueDateStr = graceDue > regularDue ? graceDue : regularDue;
        } else {
            // Regular billing cycle: Vence el 15 de ese mes
            dueDateStr = `${year}-${String(month).padStart(2, '0')}-15`;
        }

        // Override base amount if payment was recorded with a manual override
        if (payment && payment.baseAmount !== undefined) {
            baseAmount = payment.baseAmount;
        }

        let status = 'PENDING';
        let statusLabel = 'Pendiente';
        let statusClass = 'badge-warning-soft';
        let paymentDate = null;
        let surchargePercentage = 0;
        let surchargeAmount = 0;
        let totalAmount = baseAmount;

        const todayStr = this.formatDateYYYYMMDD(new Date());

        if (payment && payment.paymentDate) {
            paymentDate = payment.paymentDate;
            
            const explicitPct = payment.surchargePercentage !== undefined ? payment.surchargePercentage : null;
            const isLate = paymentDate > dueDateStr;
            
            if (isLate || (explicitPct !== null && explicitPct > 0)) {
                status = 'PAID_LATE';
                surchargePercentage = explicitPct !== null ? explicitPct : this.state.settings.surchargePercentage;
                surchargeAmount = payment.surchargeAmount !== undefined ? payment.surchargeAmount : Math.round(baseAmount * (surchargePercentage / 100));
                statusLabel = surchargePercentage > 0 ? 'Al Día (Con recargo)' : 'Al Día';
                statusClass = 'badge-success-soft';
            } else {
                status = 'PAID_ON_TIME';
                statusLabel = 'Al Día';
                statusClass = 'badge-success-soft';
                surchargePercentage = 0;
                surchargeAmount = 0;
            }
        } else {
            // Unpaid bills. Check if overdue
            const isOverdue = todayStr > dueDateStr;
            const explicitPct = (payment && payment.surchargePercentage !== undefined) ? payment.surchargePercentage : null;
            
            if (isOverdue || (explicitPct !== null && explicitPct > 0)) {
                status = 'OVERDUE';
                surchargePercentage = explicitPct !== null ? explicitPct : this.state.settings.surchargePercentage;
                surchargeAmount = Math.round(baseAmount * (surchargePercentage / 100));
                statusLabel = 'En Mora';
                statusClass = 'badge-danger-soft';
            } else {
                status = 'PENDING';
                statusLabel = 'Pendiente';
                statusClass = 'badge-warning-soft';
                surchargePercentage = 0;
                surchargeAmount = 0;
            }
        }

        totalAmount = baseAmount + surchargeAmount;

        return {
            status,
            statusLabel,
            statusClass,
            baseAmount,
            surchargePercentage,
            surchargeAmount,
            totalAmount,
            dueDate: dueDateStr,
            paymentDate,
            isProrated
        };
    }

    /**
     * Calculates the entire ledger for a month
     */
    getBillingLedger(month, year) {
        const ledger = [];
        
        this.state.students.forEach(student => {
            const isActive = student.status !== 'inactive' && student.status !== 'deleted';
            
            // Find if there is a payment recorded for this period
            const payment = this.state.payments.find(p => 
                p.studentId === student.id && p.month === month && p.year === year
            );
            
            if (!isActive) {
                if (payment) {
                    // Always show if a payment exists
                } else if (student.status === 'inactive' && student.deactivationDate) {
                    // If inactive (given baja), show as debt if the period is on or before deactivation month
                    const [deactYear, deactMonth] = this.parseDateString(student.deactivationDate);
                    const isBeforeOrEqualDeactivation = (year < deactYear) || (year === deactYear && month <= deactMonth);
                    if (!isBeforeOrEqualDeactivation) {
                        return; // Deactivated in a past month, don't show
                    }
                } else {
                    return; // Deleted or missing deactivation date, don't show
                }
            }
            
            const statusObj = this.calculateStatus(student, month, year);
            if (!statusObj) return; // Student not active yet
            
            const finalStatus = payment ? this.calculateStatus(student, month, year, payment) : statusObj;
            
            ledger.push({
                studentId: student.id,
                studentName: student.name,
                studentPhone: student.phone,
                discipline: student.discipline,
                enrollmentDate: student.enrollmentDate,
                baseAmount: finalStatus.baseAmount,
                surchargePercentage: finalStatus.surchargePercentage,
                surchargeAmount: finalStatus.surchargeAmount,
                totalAmount: finalStatus.totalAmount,
                dueDate: finalStatus.dueDate,
                paymentDate: finalStatus.paymentDate,
                status: finalStatus.status,
                statusLabel: finalStatus.statusLabel,
                statusClass: finalStatus.statusClass,
                isProrated: finalStatus.isProrated,
                paymentId: payment ? payment.id : null
            });
        });

        return ledger;
    }

    /* ==========================================================================
       DASHBOARD TAB RENDERER
       ========================================================================== */
    renderDashboard() {
        const m = Number(this.filterDashMonth.value);
        const y = Number(this.filterDashYear.value);
        
        const ledger = this.getBillingLedger(m, y);
        
        let sumRecaudado = 0;
        let sumPendiente = 0;
        let sumRecargos = 0;
        let activeStudents = 0;
        const overdueAlertsList = [];

        ledger.forEach(item => {
            activeStudents++;
            if (item.status === 'PAID_ON_TIME' || item.status === 'PAID_LATE') {
                sumRecaudado += item.totalAmount;
                sumRecargos += item.surchargeAmount;
            } else {
                sumPendiente += item.totalAmount;
                if (item.status === 'OVERDUE') {
                    overdueAlertsList.push(item);
                }
            }
        });

        const expectedTotal = sumRecaudado + sumPendiente;

        // Populate metrics cards
        document.getElementById('dash-recaudado').textContent = this.formatCurrency(sumRecaudado);
        document.getElementById('dash-pendiente').textContent = this.formatCurrency(sumPendiente);
        document.getElementById('dash-recargos').textContent = this.formatCurrency(sumRecargos);
        document.getElementById('dash-alumnos').textContent = this.state.students.filter(s => s.status !== 'inactive' && s.status !== 'deleted').length;
        
        document.getElementById('dash-recaudado-desc').textContent = `Recaudado en ${NOMBRES_MESES[m - 1]} ${y}`;
        document.getElementById('dash-pendiente-desc').textContent = `${ledger.filter(i => i.status === 'PENDING' || i.status === 'OVERDUE').length} cuotas pendientes`;

        // Render Mora Alerts
        const alertsContainer = document.getElementById('overdue-alerts-container');
        document.getElementById('overdue-alerts-count').textContent = `${overdueAlertsList.length} Alertas`;

        if (overdueAlertsList.length === 0) {
            alertsContainer.innerHTML = `<div class="empty-state">No hay alertas de cobros vencidos en este período.</div>`;
        } else {
            const today = new Date();
            alertsContainer.innerHTML = overdueAlertsList.map(alert => {
                const due = new Date(alert.dueDate + 'T00:00:00');
                const diffTime = Math.abs(today - due);
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                
                return `
                    <div class="alert-item">
                        <div class="alert-details">
                            <span class="alert-title">
                                ${alert.studentName}
                                <span class="alert-tag-days">${diffDays} días de atraso</span>
                            </span>
                            <span class="alert-desc">
                                ${alert.discipline} &bull; Venció el ${this.formatDateDMY(alert.dueDate)} &bull; Base: ${this.formatCurrency(alert.baseAmount)} (+${alert.surchargePercentage}% Mora)
                            </span>
                        </div>
                        <div class="alert-actions-group">
                            <button class="btn btn-whatsapp btn-sm icon-btn" title="Enviar recordatorio de cobro por WhatsApp" onclick="app.sendWhatsAppReminder('${alert.studentId}', ${m}, ${y})">
                                <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                                    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.513 2.262 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.457L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.42 9.864-9.858.002-2.634-1.023-5.11-2.885-6.974C16.586 1.908 14.11 1.887 11.47 1.887c-5.437 0-9.86 4.418-9.863 9.856 0 1.762.485 3.39 1.468 4.908l-.964 3.52 3.618-.949-.044-.029zm10.743-7.5c-.29-.145-1.716-.848-1.98-.942-.262-.096-.453-.145-.642.145-.19.29-.738.943-.905 1.133-.166.19-.332.213-.622.068-.29-.145-1.22-.45-2.325-1.434-.86-.767-1.44-1.714-1.608-2.005-.167-.29-.018-.446.128-.59.13-.13.29-.338.435-.508.145-.168.193-.29.29-.482.097-.19.048-.362-.024-.508-.073-.145-.642-1.547-.88-2.122-.23-.557-.464-.48-.642-.49-.166-.01-.357-.01-.548-.01-.19 0-.5.072-.76.362-.262.29-1 .977-1 2.383 0 1.406 1.023 2.766 1.168 2.956.145.19 2.012 3.073 4.873 4.312.68.295 1.21.47 1.62.6.683.217 1.3.187 1.79.113.547-.08 1.716-.7 1.96-1.374.24-.674.24-1.25.17-1.373-.07-.123-.26-.195-.55-.34z"/>
                                </svg>
                                WhatsApp
                            </button>
                            <button class="btn btn-primary btn-sm" onclick="app.openPaymentFromDashboard('${alert.studentId}', ${m}, ${y})">
                                Cobrar ${this.formatCurrency(alert.totalAmount)}
                            </button>
                        </div>
                    </div>
                `;
            }).join('');
        }

        // Render Income report comparison
        document.getElementById('report-recaudado').textContent = this.formatCurrency(sumRecaudado);
        document.getElementById('report-esperado').textContent = this.formatCurrency(expectedTotal);
        
        const performance = expectedTotal > 0 ? Math.round((sumRecaudado / expectedTotal) * 100) : 0;
        document.getElementById('report-rendimiento').textContent = `${performance}%`;
        document.getElementById('report-progress-bar').style.width = `${performance}%`;

        // Render Discipline distribution chart
        const countByDiscipline = { Canto: 0, Piano: 0, Guitarra: 0, Batería: 0 };
        ledger.forEach(item => {
            if (countByDiscipline[item.discipline] !== undefined) {
                countByDiscipline[item.discipline]++;
            }
        });

        const maxCount = Math.max(...Object.values(countByDiscipline), 1);
        const chartContainer = document.getElementById('disciplines-chart-container');
        
        const classMap = {
            Canto: 'bar-canto',
            Piano: 'bar-piano',
            Guitarra: 'bar-guitarra',
            Batería: 'bar-bateria'
        };

        chartContainer.innerHTML = DISCIPLINAS.map(d => {
            const count = countByDiscipline[d];
            const pct = (count / maxCount) * 100;
            return `
                <div class="chart-bar-row">
                    <div class="chart-bar-info">
                        <span class="chart-disc-name">${d}</span>
                        <span class="chart-disc-count">${count} alumno${count !== 1 ? 's' : ''}</span>
                    </div>
                    <div class="chart-bar-bg">
                        <div class="chart-bar-fill ${classMap[d]}" style="width: ${pct}%;"></div>
                    </div>
                </div>
            `;
        }).join('');

        // Render Google Tasks Agenda
        this.renderDashboardTasks();
    }

    /* ==========================================================================
       STUDENTS LOGIC & RENDERING
       ========================================================================== */
    renderStudentsList() {
        const tbody = document.getElementById('students-table-body');
        const q = this.searchStudent.value.toLowerCase().trim();
        const disciplineFilter = this.filterDisciplineStudents.value;

        const filtered = this.state.students.filter(student => {
            const isActive = student.status !== 'inactive' && student.status !== 'deleted';
            const matchesSearch = student.name.toLowerCase().includes(q) || 
                                  student.email.toLowerCase().includes(q) || 
                                  student.phone.includes(q);
            const matchesDiscipline = !disciplineFilter || student.discipline === disciplineFilter;
            return isActive && matchesSearch && matchesDiscipline;
        });

        if (filtered.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="empty-table">No se encontraron alumnos registrados bajo el filtro seleccionado.</td>
                </tr>
            `;
            return;
        }

        // Sort students alphabetically
        const sorted = filtered.sort((a,b) => a.name.localeCompare(b.name));

        tbody.innerHTML = sorted.map(student => {
            const badgeClass = this.getDisciplineBadgeClass(student.discipline);
            return `
                <tr>
                    <td style="font-weight: 600;">${student.name}</td>
                    <td>
                        <div style="font-size:0.85rem;">${student.email}</div>
                        <div style="font-size:0.8rem; color:var(--text-muted);">${student.phone}</div>
                    </td>
                    <td><span class="badge ${badgeClass}">${student.discipline}</span></td>
                    <td>${this.formatDateDMY(student.enrollmentDate)}</td>
                    <td style="font-weight: 700;">${this.formatCurrency(student.fee)}</td>
                    <td>
                        <div class="row-actions">
                            <button class="action-btn action-btn-view" title="Ver Historial" onclick="app.openStudentProfile('${student.id}')">
                                <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2.5" fill="none">
                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                                    <circle cx="12" cy="12" r="3"></circle>
                                </svg>
                            </button>
                            <button class="action-btn action-btn-edit" title="Editar" onclick="app.openStudentModal('${student.id}')">
                                <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2.5" fill="none">
                                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                    <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                                </svg>
                            </button>
                            <button class="action-btn action-btn-delete" title="Eliminar Alumno" onclick="app.deleteStudent('${student.id}')">
                                <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2.5" fill="none">
                                    <polyline points="3 6 5 6 21 6"></polyline>
                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                </svg>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }

    openStudentModal(studentId = null) {
        this.formStudent.reset();
        
        if (studentId) {
            const student = this.state.students.find(s => s.id === studentId);
            if (!student) return;
            
            document.getElementById('student-modal-title').textContent = "Editar Alumno";
            this.studentIdInput.value = student.id;
            this.studentNameInput.value = student.name;
            this.studentEmailInput.value = student.email;
            this.studentPhoneInput.value = student.phone;
            this.studentDisciplineSelect.value = student.discipline;
            this.studentFeeInput.value = student.fee;
            this.studentEnrollmentDateInput.value = this.normalizeDateToYYYYMMDD(student.enrollmentDate);
            this.studentEnrollmentDateInput.disabled = true; // Protect enrollment date from changing to safeguard prorate history
        } else {
            document.getElementById('student-modal-title').textContent = "Registrar Alumno";
            this.studentIdInput.value = "";
            this.studentEnrollmentDateInput.disabled = false;
            
            const today = new Date();
            this.studentEnrollmentDateInput.value = this.formatDateYYYYMMDD(today);
        }
        
        this.modalStudent.classList.add('active');
    }

    handleDisciplinePricePrefill() {
        // Only prefill fee input on new student registration
        if (!this.studentIdInput.value) {
            const disc = this.studentDisciplineSelect.value;
            const price = this.state.settings.disciplinePrices[disc];
            if (price !== undefined) {
                this.studentFeeInput.value = price;
            }
        }
    }

    saveStudent() {
        const id = this.studentIdInput.value;
        const name = this.studentNameInput.value.trim();
        const email = this.studentEmailInput.value.trim();
        const phone = this.studentPhoneInput.value.trim().replace(/[^0-9]/g, '');
        const discipline = this.studentDisciplineSelect.value;
        const fee = Number(this.studentFeeInput.value);
        const enrollmentDateRaw = this.studentEnrollmentDateInput.value;
        const enrollmentDate = this.normalizeDateToYYYYMMDD(enrollmentDateRaw);

        if (!name || !email || !phone || !discipline || !fee || !enrollmentDate) {
            this.showToast("Por favor complete todos los campos requeridos.", "warning");
            return;
        }

        if (id) {
            // Update
            const idx = this.state.students.findIndex(s => s.id === id);
            if (idx !== -1) {
                const prev = this.state.students[idx];
                this.state.students[idx] = { id, name, email, phone, discipline, fee, enrollmentDate: this.normalizeDateToYYYYMMDD(prev.enrollmentDate) };
                this.showToast(`Alumno ${name} actualizado correctamente.`, "success");
            }
        } else {
            // Create
            const newId = 'st-' + Date.now().toString().slice(-5) + Math.random().toString(36).substring(2, 5);
            this.state.students.push({
                id: newId, name, email, phone, discipline, fee, enrollmentDate
            });
            this.showToast(`Alumno ${name} registrado correctamente.`, "success");
        }

        this.state.saveToLocalStorage();
        this.closeModal('modal-student');
        this.renderAll();
    }

    deleteStudent(studentId) {
        const student = this.state.students.find(s => s.id === studentId);
        if (!student) return;

        if (confirm(`¿Estás seguro de dar de baja a ${student.name}? Se conservará su historial de pagos.`)) {
            student.status = 'inactive';
            student.deactivationDate = this.formatDateYYYYMMDD(new Date());
            this.state.saveToLocalStorage();
            
            this.showToast(`Se ha dado de baja a ${student.name}`, "success");
            this.renderAll();
        }
    }

    renderUnsubscribedStudentsList() {
        const tbody = document.getElementById('unsubscribed-table-body');
        if (!tbody) return;

        const unsubscribed = this.state.students.filter(student => student.status === 'inactive');

        if (unsubscribed.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="empty-table">No hay alumnos dados de baja.</td>
                </tr>
            `;
            return;
        }

        // Sort alphabetically
        const sorted = unsubscribed.sort((a,b) => a.name.localeCompare(b.name));

        tbody.innerHTML = sorted.map(student => {
            const badgeClass = this.getDisciplineBadgeClass(student.discipline);
            return `
                <tr>
                    <td style="font-weight: 600;">${student.name}</td>
                    <td>
                        <div style="font-size:0.85rem;">${student.email}</div>
                        <div style="font-size:0.8rem; color:var(--text-muted);">${student.phone}</div>
                    </td>
                    <td><span class="badge ${badgeClass}">${student.discipline}</span></td>
                    <td>${this.formatDateDMY(student.enrollmentDate)}</td>
                    <td>${this.formatDateDMY(student.deactivationDate)}</td>
                    <td>
                        <div class="row-actions">
                            <button class="btn btn-secondary btn-sm" onclick="app.reactivateStudent('${student.id}')">Re-admitir</button>
                            <button class="btn btn-danger btn-sm" onclick="app.permanentlyDeleteStudent('${student.id}')">Eliminar Definitivo</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }

    reactivateStudent(studentId) {
        const student = this.state.students.find(s => s.id === studentId);
        if (!student) return;

        if (confirm(`¿Re-admitir a ${student.name} como alumno activo?`)) {
            student.status = 'active';
            delete student.deactivationDate;
            this.state.saveToLocalStorage();
            
            this.showToast(`${student.name} ha sido re-admitido como alumno activo.`, "success");
            this.renderAll();
        }
    }

    permanentlyDeleteStudent(studentId) {
        const student = this.state.students.find(s => s.id === studentId);
        if (!student) return;

        if (confirm(`¿Eliminar PERMANENTEMENTE a ${student.name}? Se conservará su historial de pagos para balances contables, pero el alumno será removido de todas las listas de alumnos.`)) {
            student.status = 'deleted';
            this.state.saveToLocalStorage();
            
            this.showToast(`Se ha eliminado permanentemente a ${student.name}`, "danger");
            this.renderAll();
        }
    }

    /* ==========================================================================
       PAYMENTS LOGIC & RENDERING
       ========================================================================== */
    renderPaymentsList() {
        const tbody = document.getElementById('payments-table-body');
        const m = Number(this.filterPaymentMonth.value);
        const y = Number(this.filterPaymentYear.value);
        const statusFilter = this.filterPaymentStatus.value;

        const ledger = this.getBillingLedger(m, y);
        const filtered = ledger.filter(item => !statusFilter || item.status === statusFilter);

        let sumRecaudado = 0;
        let sumPendiente = 0;
        let sumRecargos = 0;

        ledger.forEach(item => {
            if (item.status === 'PAID_ON_TIME' || item.status === 'PAID_LATE') {
                sumRecaudado += item.totalAmount;
                sumRecargos += item.surchargeAmount;
            } else {
                sumPendiente += item.totalAmount;
            }
        });

        // Update payment summary counters
        document.getElementById('payment-sum-recaudado').textContent = this.formatCurrency(sumRecaudado);
        document.getElementById('payment-sum-pendiente').textContent = this.formatCurrency(sumPendiente);
        document.getElementById('payment-sum-recargos').textContent = this.formatCurrency(sumRecargos);

        if (filtered.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="9" class="empty-table">No se encontraron cobros en este período bajo el filtro seleccionado.</td>
                </tr>
            `;
            return;
        }

        // Sort alphabetically
        const sorted = filtered.sort((a,b) => a.studentName.localeCompare(b.studentName));

        tbody.innerHTML = sorted.map(item => {
            const isPaid = item.status === 'PAID_ON_TIME' || item.status === 'PAID_LATE';
            let actionsHtml = "";

            if (isPaid) {
                actionsHtml = `
                    <div class="row-actions">
                        <button class="btn btn-secondary btn-sm" onclick="app.openEditPaymentModal('${item.paymentId}')">Editar</button>
                        <button class="btn btn-secondary btn-sm" onclick="app.anularPayment('${item.paymentId}')">Anular</button>
                    </div>
                `;
            } else {
                actionsHtml = `
                    <div class="row-actions">
                        <button class="btn btn-whatsapp btn-sm icon-btn" onclick="app.sendWhatsAppReminder('${item.studentId}', ${m}, ${y})">
                            <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
                                <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.513 2.262 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.457L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.42 9.864-9.858.002-2.634-1.023-5.11-2.885-6.974C16.586 1.908 14.11 1.887 11.47 1.887c-5.437 0-9.86 4.418-9.863 9.856 0 1.762.485 3.39 1.468 4.908l-.964 3.52 3.618-.949-.044-.029zm10.743-7.5c-.29-.145-1.716-.848-1.98-.942-.262-.096-.453-.145-.642.145-.19.29-.738.943-.905 1.133-.166.19-.332.213-.622.068-.29-.145-1.22-.45-2.325-1.434-.86-.767-1.44-1.714-1.608-2.005-.167-.29-.018-.446.128-.59.13-.13.29-.338.435-.508.145-.168.193-.29.29-.482.097-.19.048-.362-.024-.508-.073-.145-.642-1.547-.88-2.122-.23-.557-.464-.48-.642-.49-.166-.01-.357-.01-.548-.01-.19 0-.5.072-.76.362-.262.29-1 .977-1 2.383 0 1.406 1.023 2.766 1.168 2.956.145.19 2.012 3.073 4.873 4.312.68.295 1.21.47 1.62.6.683.217 1.3.187 1.79.113.547-.08 1.716-.7 1.96-1.374.24-.674.24-1.25.17-1.373-.07-.123-.26-.195-.55-.34z"/>
                            </svg>
                            Avisar
                        </button>
                        <button class="btn btn-primary btn-sm" onclick="app.openPaymentForStudent('${item.studentId}', ${m}, ${y})">Cobrar</button>
                    </div>
                `;
            }

            return `
                <tr>
                    <td style="font-weight: 600;">${item.studentName}</td>
                    <td><span class="badge ${this.getDisciplineBadgeClass(item.discipline)}">${item.discipline}</span></td>
                    <td>${this.formatDateDMY(item.enrollmentDate)}</td>
                    <td style="font-weight: 500;">${this.formatDateDMY(item.dueDate)}</td>
                    <td>${item.paymentDate ? this.formatDateDMY(item.paymentDate) : '<span style="color:var(--text-muted);">Sin registrar</span>'}</td>
                    <td>
                        ${this.formatCurrency(item.baseAmount)}
                        ${item.isProrated ? ' <span class="badge badge-accent-soft" style="font-size:0.6rem; padding: 2px 4px;">Proporcional</span>' : ''}
                    </td>
                    <td class="${item.surchargeAmount > 0 ? 'text-danger font-weight-600' : 'text-muted'}">
                        ${item.surchargeAmount > 0 ? '+' + this.formatCurrency(item.surchargeAmount) : '$0,00'}
                    </td>
                    <td style="font-weight: 700; color:#ffffff;">${this.formatCurrency(item.totalAmount)}</td>
                    <td><span class="badge ${item.statusClass}">${item.statusLabel}</span></td>
                    <td>${actionsHtml}</td>
                </tr>
            `;
        }).join('');
    }

    populateStudentSelectDropdown() {
        const activeStudents = this.state.students.filter(s => s.status !== 'inactive' && s.status !== 'deleted');
        const sorted = [...activeStudents].sort((a,b) => a.name.localeCompare(b.name));
        this.paymentStudentSelect.innerHTML = `
            <option value="" disabled selected>Selecciona un alumno...</option>
            ${sorted.map(s => `<option value="${s.id}">${s.name} (${s.discipline})</option>`).join('')}
        `;
    }

    openPaymentModal() {
        this.formPayment.reset();
        this.paymentIdInput.value = "";
        this.paymentDateManuallyEdited = false;
        this.paymentMoraManuallyEdited = false;
        
        this.populateStudentSelectDropdown();
        this.paymentStudentSelect.disabled = false;
        
        const today = new Date();
        this.paymentDateInput.value = this.formatDateYYYYMMDD(today);
        this.paymentMonthSelect.value = today.getMonth() + 1;
        this.paymentYearSelect.value = today.getFullYear();
        this.paymentMoraSelect.value = this.state.settings.surchargePercentage;
        
        this.updatePaymentModalCalculatorPreview();
        this.modalPayment.classList.add('active');
    }

    openPaymentForStudent(studentId, month, year) {
        this.openPaymentModal();
        this.paymentStudentSelect.value = studentId;
        this.paymentMonthSelect.value = month;
        this.paymentYearSelect.value = year;
        
        this.handlePaymentStudentSelectChange();
    }

    openPaymentFromDashboard(studentId, month, year) {
        this.openPaymentForStudent(studentId, month, year);
    }

    openEditPaymentModal(paymentId) {
        this.formPayment.reset();
        this.paymentIdInput.value = paymentId;
        this.paymentDateManuallyEdited = true;
        this.paymentMoraManuallyEdited = true;
        
        const payment = this.state.payments.find(p => p.id === paymentId);
        if (!payment) return;
        
        this.populateStudentSelectDropdown();
        this.paymentStudentSelect.value = payment.studentId;
        this.paymentStudentSelect.disabled = true; // Lock student selector on edit
        
        this.paymentMonthSelect.value = payment.month;
        this.paymentYearSelect.value = payment.year;
        this.paymentDateInput.value = this.normalizeDateToYYYYMMDD(payment.paymentDate);
        this.paymentBaseAmountInput.value = payment.baseAmount;
        this.paymentMoraSelect.value = payment.surchargePercentage !== undefined ? payment.surchargePercentage : this.state.settings.surchargePercentage;
        
        this.updatePaymentModalCalculatorPreview();
        this.modalPayment.classList.add('active');
    }

    handlePaymentStudentSelectChange() {
        const studentId = this.paymentStudentSelect.value;
        const student = this.state.students.find(s => s.id === studentId);
        
        if (student) {
            const m = Number(this.paymentMonthSelect.value);
            const y = Number(this.paymentYearSelect.value);
            
            // Prefill date input dynamically if it hasn't been manually edited by the user
            if (!this.paymentDateManuallyEdited) {
                const [enrollYear, enrollMonth, enrollDay] = this.parseDateString(student.enrollmentDate);
                if (enrollYear === y && enrollMonth === m) {
                    this.paymentDateInput.value = student.enrollmentDate;
                } else {
                    const today = new Date();
                    if (today.getFullYear() === y && (today.getMonth() + 1) === m) {
                        this.paymentDateInput.value = this.formatDateYYYYMMDD(today);
                    } else {
                        this.paymentDateInput.value = `${y}-${String(m).padStart(2, '0')}-01`;
                    }
                }
            }
            
            // Prefill with calculated base cuota (takes care of prorating if applicable)
            const cal = this.calculateStatus(student, m, y);
            if (cal) {
                this.paymentBaseAmountInput.value = cal.baseAmount;
            } else {
                this.paymentBaseAmountInput.value = student.fee;
            }
        }
        
        this.updatePaymentModalCalculatorPreview();
    }

    updatePaymentModalCalculatorPreview() {
        const studentId = this.paymentStudentSelect.value;
        const student = this.state.students.find(s => s.id === studentId);
        
        if (!student) {
            this.calcPreviewCard.style.opacity = "0.5";
            this.lblCalcBase.textContent = "$0,00";
            this.rowCalcSurcharge.style.display = "none";
            this.lblCalcTotal.textContent = "$0,00";
            this.lblCalcMsg.textContent = "Seleccione un alumno para calcular deudas.";
            this.lblCalcMsg.className = "calc-status-message text-muted";
            return;
        }

        this.calcPreviewCard.style.opacity = "1";
        
        const m = Number(this.paymentMonthSelect.value);
        const y = Number(this.paymentYearSelect.value);
        const baseAmount = Number(this.paymentBaseAmountInput.value) || student.fee;
        const paymentDate = this.paymentDateInput.value;

        // Determine surcharge percentage
        let surchargePercentage;
        if (this.paymentMoraManuallyEdited) {
            surchargePercentage = Number(this.paymentMoraSelect.value);
        } else {
            // Determine default percentage based on status check (late or on-time)
            const defaultCal = this.calculateStatus(student, m, y, { baseAmount, paymentDate });
            surchargePercentage = defaultCal ? defaultCal.surchargePercentage : 0;
            this.paymentMoraSelect.value = surchargePercentage;
        }

        // Perform calculation
        const cal = this.calculateStatus(student, m, y, { baseAmount, paymentDate, surchargePercentage });

        if (!cal) {
            // Student was not active in this period
            this.lblCalcBase.textContent = "$0,00";
            this.rowCalcSurcharge.style.display = "none";
            this.lblCalcTotal.textContent = "$0,00";
            this.lblCalcMsg.textContent = "El alumno no estaba registrado en el período seleccionado.";
            this.lblCalcMsg.className = "calc-status-message text-danger";
            return;
        }

        this.lblCalcBase.innerHTML = `${this.formatCurrency(cal.baseAmount)} ${cal.isProrated ? '<span class="badge badge-accent-soft" style="font-size:0.6rem; padding: 2px 4px; vertical-align: middle;">Proporcional</span>' : ''}`;
        
        if ((cal.status === 'PAID_LATE' || cal.status === 'OVERDUE') && cal.surchargePercentage > 0) {
            this.rowCalcSurcharge.style.display = "flex";
            this.lblCalcSurchargePct.textContent = `Recargo por Mora (+${cal.surchargePercentage}%):`;
            this.lblCalcSurcharge.textContent = "+" + this.formatCurrency(cal.surchargeAmount);
            this.lblCalcTotal.textContent = this.formatCurrency(cal.totalAmount);
            
            const dueStr = this.formatDateDMY(cal.dueDate);
            this.lblCalcMsg.textContent = `Pago fuera de término (Atrasado). Fecha límite: ${dueStr}.`;
            this.lblCalcMsg.className = "calc-status-message text-danger";
        } else {
            this.rowCalcSurcharge.style.display = "none";
            this.lblCalcTotal.textContent = this.formatCurrency(cal.baseAmount);
            
            const dueStr = this.formatDateDMY(cal.dueDate);
            if (cal.status === 'PAID_LATE' || cal.status === 'OVERDUE') {
                this.lblCalcMsg.textContent = `Pago fuera de término (Atrasado - Sin recargo). Fecha límite: ${dueStr}.`;
                this.lblCalcMsg.className = "calc-status-message text-warning";
            } else {
                this.lblCalcMsg.textContent = `Pago dentro de término (A tiempo). Vence el ${dueStr}.`;
                this.lblCalcMsg.className = "calc-status-message text-success";
            }
        }
    }

    savePayment() {
        const id = this.paymentIdInput.value;
        const studentId = this.paymentStudentSelect.value;
        const month = Number(this.paymentMonthSelect.value);
        const year = Number(this.paymentYearSelect.value);
        const paymentDateRaw = this.paymentDateInput.value;
        const paymentDate = this.normalizeDateToYYYYMMDD(paymentDateRaw);
        const baseAmount = Number(this.paymentBaseAmountInput.value);

        if (!studentId || !paymentDate || isNaN(baseAmount)) {
            this.showToast("Complete los datos requeridos para registrar el pago.", "warning");
            return;
        }

        const student = this.state.students.find(s => s.id === studentId);
        if (!student) return;

        const surchargePercentage = Number(this.paymentMoraSelect.value);
        const cal = this.calculateStatus(student, month, year, { baseAmount, paymentDate, surchargePercentage });
        if (!cal) {
            this.showToast("El alumno seleccionado no estaba activo en ese período.", "warning");
            return;
        }

        const newPayment = {
            id: id || ('pay-' + Date.now().toString().slice(-5) + Math.random().toString(36).substring(2, 5)),
            studentId,
            month,
            year,
            paymentDate,
            baseAmount: cal.baseAmount,
            surchargePercentage: cal.surchargePercentage,
            surchargeAmount: cal.surchargeAmount,
            totalPaid: cal.totalAmount
        };

        if (id) {
            // Edit existing
            const idx = this.state.payments.findIndex(p => p.id === id);
            if (idx !== -1) {
                this.state.payments[idx] = newPayment;
                this.showToast("Pago actualizado correctamente.", "success");
            }
        } else {
            // Create or replace duplicate
            const existingIdx = this.state.payments.findIndex(p => 
                p.studentId === studentId && p.month === month && p.year === year
            );
            if (existingIdx !== -1) {
                this.state.payments[existingIdx] = newPayment;
            } else {
                this.state.payments.push(newPayment);
            }
            this.showToast(`Pago registrado con éxito para ${student.name}`, "success");
        }

        this.state.saveToLocalStorage();
        this.closeModal('modal-payment');
        this.renderAll();
    }

    anularPayment(paymentId) {
        const payment = this.state.payments.find(p => p.id === paymentId);
        if (!payment) return;
        
        const student = this.state.students.find(s => s.id === payment.studentId);
        const name = student ? student.name : "Alumno";

        if (confirm(`¿Anular el pago de ${this.formatCurrency(payment.totalPaid)} de ${name} por el período de ${NOMBRES_MESES[payment.month-1]} ${payment.year}?`)) {
            this.state.payments = this.state.payments.filter(p => p.id !== paymentId);
            this.state.saveToLocalStorage();
            
            this.showToast("Pago anulado exitosamente.", "success");
            this.renderAll();
        }
    }

    /* ==========================================================================
       STUDENT HISTORICAL CARD PROFILE
       ========================================================================== */
    openStudentProfile(studentId) {
        const student = this.state.students.find(s => s.id === studentId);
        if (!student) return;

        // Set static data
        document.getElementById('profile-name').textContent = student.name;
        document.getElementById('profile-email').textContent = student.email;
        document.getElementById('profile-phone').textContent = student.phone;
        document.getElementById('profile-join-date').textContent = this.formatDateDMY(student.enrollmentDate);
        document.getElementById('profile-fee').textContent = this.formatCurrency(student.fee);
        
        const badge = document.getElementById('profile-discipline');
        badge.textContent = student.discipline;
        badge.className = `badge ${this.getDisciplineBadgeClass(student.discipline)}`;

        const avatar = document.getElementById('profile-avatar');
        avatar.innerHTML = `<span class="avatar-letter">${student.name.charAt(0).toUpperCase()}</span>`;

        // Render Invoices History list
        const periods = this.getPeriodsSinceEnrollment(student.enrollmentDate);
        const historyContainer = document.getElementById('profile-history-list');

        if (periods.length === 0) {
            historyContainer.innerHTML = `<div class="empty-state">No hay registros de facturación disponibles.</div>`;
        } else {
            historyContainer.innerHTML = periods.map(p => {
                const payment = this.state.payments.find(pm => 
                    pm.studentId === studentId && pm.month === p.month && pm.year === p.year
                );
                
                const cal = payment ? this.calculateStatus(student, p.month, p.year, payment) : this.calculateStatus(student, p.month, p.year);

                let historyDetailsHtml = "";
                let actionsHtml = "";

                if (payment) {
                    historyDetailsHtml = `
                        <div class="history-subdetails">
                            Importe pagado: <strong>${this.formatCurrency(cal.totalAmount)}</strong> (Base: ${this.formatCurrency(cal.baseAmount)} ${cal.surchargeAmount > 0 ? `+ Mora: ${this.formatCurrency(cal.surchargeAmount)}` : ''}) &bull; Cobrado el: ${this.formatDateDMY(cal.paymentDate)}
                        </div>
                    `;
                    actionsHtml = `<button class="btn btn-secondary btn-sm" onclick="app.closeProfileAndAnular('${payment.id}')">Anular</button>`;
                } else {
                    historyDetailsHtml = `
                        <div class="history-subdetails">
                            Importe debido: <strong>${this.formatCurrency(cal.totalAmount)}</strong> &bull; Vence el: ${this.formatDateDMY(cal.dueDate)}
                        </div>
                    `;
                    actionsHtml = `
                        <div style="display:flex; gap:6px;">
                            <button class="btn btn-whatsapp btn-sm icon-btn" title="Avisar por WhatsApp" onclick="app.sendWhatsAppReminder('${studentId}', ${p.month}, ${p.year})">
                                <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
                                    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.513 2.262 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.457L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.42 9.864-9.858.002-2.634-1.023-5.11-2.885-6.974C16.586 1.908 14.11 1.887 11.47 1.887c-5.437 0-9.86 4.418-9.863 9.856 0 1.762.485 3.39 1.468 4.908l-.964 3.52 3.618-.949-.044-.029zm10.743-7.5c-.29-.145-1.716-.848-1.98-.942-.262-.096-.453-.145-.642.145-.19.29-.738.943-.905 1.133-.166.19-.332.213-.622.068-.29-.145-1.22-.45-2.325-1.434-.86-.767-1.44-1.714-1.608-2.005-.167-.29-.018-.446.128-.59.13-.13.29-.338.435-.508.145-.168.193-.29.29-.482.097-.19.048-.362-.024-.508-.073-.145-.642-1.547-.88-2.122-.23-.557-.464-.48-.642-.49-.166-.01-.357-.01-.548-.01-.19 0-.5.072-.76.362-.262.29-1 .977-1 2.383 0 1.406 1.023 2.766 1.168 2.956.145.19 2.012 3.073 4.873 4.312.68.295 1.21.47 1.62.6.683.217 1.3.187 1.79.113.547-.08 1.716-.7 1.96-1.374.24-.674.24-1.25.17-1.373-.07-.123-.26-.195-.55-.34z"/>
                                </svg>
                            </button>
                            <button class="btn btn-primary btn-sm" onclick="app.closeProfileAndPay('${studentId}', ${p.month}, ${p.year})">Cobrar</button>
                        </div>
                    `;
                }

                return `
                    <div class="history-item">
                        <div>
                            <span class="history-period">${NOMBRES_MESES[p.month-1]} ${p.year}</span>
                            ${historyDetailsHtml}
                        </div>
                        <div class="history-actions">
                            <span class="badge ${cal.statusClass}">${cal.statusLabel}</span>
                            ${actionsHtml}
                        </div>
                    </div>
                `;
            }).join('');
        }

        this.modalProfile.classList.add('active');
    }

    closeProfileAndPay(studentId, month, year) {
        this.closeModal('modal-student-profile');
        setTimeout(() => {
            this.openPaymentForStudent(studentId, month, year);
        }, 200);
    }

    closeProfileAndAnular(paymentId) {
        this.closeModal('modal-student-profile');
        setTimeout(() => {
            this.anularPayment(paymentId);
        }, 200);
    }

    getPeriodsSinceEnrollment(enrollmentDateStr) {
        const [enrollYear, enrollMonth] = this.parseDateString(enrollmentDateStr);
        const today = new Date();
        const currentYear = today.getFullYear();
        const currentMonth = today.getMonth() + 1;
        
        const periods = [];
        let y = enrollYear;
        let m = enrollMonth;
        
        while (y < currentYear || (y === currentYear && m <= currentMonth)) {
            periods.push({ month: m, year: y });
            m++;
            if (m > 12) {
                m = 1;
                y++;
            }
        }
        return periods.reverse(); // Newest periods first
    }

    /* ==========================================================================
       WHATSAPP SENDER
       ========================================================================== */
    sendWhatsAppReminder(studentId, month, year) {
        const student = this.state.students.find(s => s.id === studentId);
        if (!student) return;

        const payment = this.state.payments.find(p => 
            p.studentId === studentId && p.month === month && p.year === year
        );
        
        const cal = payment ? this.calculateStatus(student, month, year, payment) : this.calculateStatus(student, month, year);

        const phone = student.phone.replace(/[^0-9]/g, '');
        if (!phone) {
            this.showToast("Número de teléfono inválido o vacío.", "warning");
            return;
        }

        const periodName = `${NOMBRES_MESES[month - 1]} / ${year}`;
        const baseVal = this.formatCurrency(cal.baseAmount);
        const totalVal = this.formatCurrency(cal.totalAmount);
        const dueVal = this.formatDateDMY(cal.dueDate);

        let msg = "";
        if (cal.status === 'OVERDUE') {
            msg = `Hola, ${student.name}. Te contactamos desde la Academia de Música Clave de Sol para recordarte el pago pendiente de tu cuota de ${periodName}. Debido a que superó la fecha de vencimiento (${dueVal}), se ha aplicado un recargo del ${cal.surchargePercentage}% por mora, siendo el total a abonar de ${totalVal} (base: ${baseVal}). Quedamos a disposición por cualquier consulta. ¡Muchas gracias!`;
        } else {
            msg = `Hola, ${student.name}. Te contactamos desde la Academia de Música Clave de Sol para recordarte que está disponible el cobro de tu cuota de ${periodName} por un importe de ${baseVal}. Recuerda que la fecha límite de pago sin recargo es el ${dueVal}. ¡Muchas gracias!`;
        }

        const url = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
        window.open(url, '_blank');
    }

    /* ==========================================================================
       SETTINGS & DISCIPLINE PRICES
       ========================================================================== */
    renderSettings() {
        const prices = this.state.settings.disciplinePrices;
        this.priceCantoInput.value = prices.Canto || 15000;
        this.pricePianoInput.value = prices.Piano || 18000;
        this.priceGuitarraInput.value = prices.Guitarra || 12000;
        this.priceBateriaInput.value = prices.Batería || 20000;
        this.updateExistingFeesCheckbox.checked = false;
    }

    saveDisciplinePrices() {
        const Canto = Number(this.priceCantoInput.value);
        const Piano = Number(this.pricePianoInput.value);
        const Guitarra = Number(this.priceGuitarraInput.value);
        const Batería = Number(this.priceBateriaInput.value);
        const updateExisting = this.updateExistingFeesCheckbox.checked;

        this.state.settings.disciplinePrices = { Canto, Piano, Guitarra, Batería };

        let updateCount = 0;
        if (updateExisting) {
            this.state.students.forEach(student => {
                const targetPrice = this.state.settings.disciplinePrices[student.discipline];
                if (targetPrice !== undefined && student.fee !== targetPrice) {
                    student.fee = targetPrice;
                    updateCount++;
                }
            });
        }

        this.state.saveToLocalStorage();
        
        let msg = "Tarifas base actualizadas correctamente.";
        if (updateExisting && updateCount > 0) {
            msg += ` Se modificaron ${updateCount} alumnos activos.`;
        }
        
        this.showToast(msg, "success");
        this.renderAll();
    }

    /* ==========================================================================
       EXCEL EXPORT ENGINE (SheetJS xlsx-js-style Integration)
       ========================================================================== */
    exportToExcel(month, year) {
        const ledger = this.getBillingLedger(month, year);
        if (ledger.length === 0) {
            this.showToast("No hay cobros registrados en este período para exportar.", "warning");
            return;
        }

        // Header Row
        const ws_data = [
            ["ID Alumno", "Nombre", "Disciplina", "Fecha Ingreso", "Mes Facturado", "Cuota Base", "% Recargo", "Mora Extra", "Total Final", "Estado de Pago"]
        ];

        // Populate Data Rows
        ledger.forEach(item => {
            const student = this.state.students.find(s => s.id === item.studentId);
            const regDate = student ? this.formatDateDMY(student.enrollmentDate) : "-";
            const recargoPct = item.surchargePercentage;
            
            ws_data.push([
                item.studentId,
                item.studentName,
                item.discipline,
                regDate,
                `${NOMBRES_MESES[month-1]} ${year}`,
                item.baseAmount,
                recargoPct,
                item.surchargeAmount,
                item.totalAmount,
                item.statusLabel
            ]);
        });

        // Totals Row
        const totalRowIndex = ws_data.length; // 1-indexed for Excel formulas
        ws_data.push([
            "TOTALES", "", "", "", "",
            0, 0, 0, 0, "" // Formulas will overwrite these columns: F (5), H (7), I (8)
        ]);

        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.aoa_to_sheet(ws_data);

        // Apply real Excel SUM formulas
        ws[`F${totalRowIndex + 1}`] = { t: 'n', f: `SUM(F2:F${totalRowIndex})` };
        ws[`H${totalRowIndex + 1}`] = { t: 'n', f: `SUM(H2:H${totalRowIndex})` };
        ws[`I${totalRowIndex + 1}`] = { t: 'n', f: `SUM(I2:I${totalRowIndex})` };

        // Column Width Configs
        const colWidths = [
            { wch: 12 }, // ID Alumno
            { wch: 25 }, // Nombre
            { wch: 15 }, // Disciplina
            { wch: 15 }, // Fecha Ingreso
            { wch: 18 }, // Mes Facturado
            { wch: 14 }, // Cuota Base
            { wch: 12 }, // % Recargo
            { wch: 14 }, // Mora Extra
            { wch: 14 }, // Total Final
            { wch: 20 }  // Estado de Pago
        ];
        ws['!cols'] = colWidths;

        // Styles declarations
        const headerStyle = {
            fill: { fgColor: { rgb: "0A1C37" } }, // Deep Navy
            font: { bold: true, color: { rgb: "FFFFFF" }, name: "Segoe UI", sz: 10 },
            alignment: { horizontal: "center", vertical: "center" },
            border: {
                top: { style: "thin", color: { rgb: "333333" } },
                bottom: { style: "medium", color: { rgb: "000000" } },
                left: { style: "thin", color: { rgb: "333333" } },
                right: { style: "thin", color: { rgb: "333333" } }
            }
        };

        const totalsStyle = {
            fill: { fgColor: { rgb: "F0F4F8" } },
            font: { bold: true, name: "Segoe UI", sz: 10, color: { rgb: "0A1C37" } },
            border: {
                top: { style: "thin", color: { rgb: "000000" } },
                bottom: { style: "double", color: { rgb: "000000" } }
            }
        };

        const cellBorder = {
            top: { style: "thin", color: { rgb: "E1E5EB" } },
            bottom: { style: "thin", color: { rgb: "E1E5EB" } },
            left: { style: "thin", color: { rgb: "E1E5EB" } },
            right: { style: "thin", color: { rgb: "E1E5EB" } }
        };

        // Format Cells
        const range = XLSX.utils.decode_range(ws['!ref']);
        for (let R = range.s.r; R <= range.e.r; ++R) {
            for (let C = range.s.c; C <= range.e.c; ++C) {
                const cell_ref = XLSX.utils.encode_cell({ c: C, r: R });
                if (!ws[cell_ref]) continue;

                // Headers
                if (R === 0) {
                    ws[cell_ref].s = headerStyle;
                }
                // Totals Row
                else if (R === totalRowIndex) {
                    ws[cell_ref].s = JSON.parse(JSON.stringify(totalsStyle));
                    if (C === 0) {
                        ws[cell_ref].s.alignment = { horizontal: "left" };
                    } else if (C === 5 || C === 7 || C === 8) {
                        ws[cell_ref].z = "$#,##0.00";
                        ws[cell_ref].s.alignment = { horizontal: "right" };
                    }
                }
                // Data Rows
                else {
                    ws[cell_ref].s = {
                        font: { name: "Segoe UI", sz: 10 },
                        border: cellBorder
                    };

                    // Format Currency
                    if (C === 5 || C === 7 || C === 8) {
                        ws[cell_ref].z = "$#,##0.00";
                        ws[cell_ref].s.alignment = { horizontal: "right" };
                    }
                    // Format percentage
                    if (C === 6) {
                        ws[cell_ref].z = "0\"%\"";
                        ws[cell_ref].s.alignment = { horizontal: "center" };
                    }
                    // Center strings
                    if (C === 0 || C === 3 || C === 4) {
                        ws[cell_ref].s.alignment = { horizontal: "center" };
                    }

                    // Format Status column with conditional traffic light colors
                    if (C === 9) {
                        const statusVal = ws[cell_ref].v;
                        let bgColor = "FFFFFF";
                        let fontColor = "000000";

                        if (statusVal === "Al Día") {
                            bgColor = "C6EFCE"; // Light green
                            fontColor = "006100"; // Dark green
                        } else if (statusVal === "Pendiente") {
                            bgColor = "FFEB9C"; // Light yellow
                            fontColor = "9C6500"; // Dark yellow
                        } else if (statusVal.includes("Mora") || statusVal.includes("Vencido") || statusVal.includes("recargo")) {
                            bgColor = "FFC7CE"; // Light red
                            fontColor = "9C0006"; // Dark red
                        }

                        ws[cell_ref].s.fill = { fgColor: { rgb: bgColor } };
                        ws[cell_ref].s.font = { color: { rgb: fontColor }, bold: true, name: "Segoe UI", sz: 9.5 };
                        ws[cell_ref].s.alignment = { horizontal: "center" };
                    }
                }
            }
        }

        XLSX.utils.book_append_sheet(wb, ws, "Balance");
        XLSX.writeFile(wb, `clave_de_sol_balance_${year}_${String(month).padStart(2, '0')}.xlsx`);
        
        this.showToast("Planilla Excel (.xlsx) generada correctamente.", "success");
    }

    /* ==========================================================================
       BACKUPS SYSTEM
       ========================================================================== */
    downloadJSONBackup() {
        const data = {
            exportVersion: "2.0",
            exportDate: new Date().toISOString(),
            students: this.state.students,
            payments: this.state.payments,
            settings: this.state.settings
        };

        const fileData = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data, null, 2));
        const anchor = document.createElement('a');
        anchor.setAttribute("href", fileData);
        anchor.setAttribute("download", `clave_de_sol_backup_${this.formatDateYYYYMMDD(new Date())}.json`);
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        this.showToast("Copia de seguridad descargada.", "success");
    }

    uploadJSONBackup(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const parsed = JSON.parse(e.target.result);
                if (parsed.students && Array.isArray(parsed.students)) {
                    this.state.students = parsed.students;
                    this.state.payments = parsed.payments || [];
                    this.state.settings = parsed.settings || this.state.settings;
                    
                    this.state.saveToLocalStorage();
                    this.renderAll();
                    this.showToast("Base de datos restaurada correctamente.", "success");
                } else {
                    this.showToast("El archivo JSON no corresponde a un backup válido de Clave de Sol.", "danger");
                }
            } catch (err) {
                console.error(err);
                this.showToast("Error al decodificar archivo de respaldo.", "danger");
            }
        };
        reader.readAsText(file);
        event.target.value = ""; // Reset input
    }

    /* ==========================================================================
       HELPERS & UI UTILITIES
       ========================================================================== */
    closeModal(modalId) {
        document.getElementById(modalId).classList.remove('active');
        if (modalId === 'modal-payment') {
            this.paymentStudentSelect.disabled = false;
        }
    }

    showToast(message, type = "success") {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        let icon = "";
        if (type === "success") {
            icon = `<svg viewBox="0 0 24 24" width="18" height="18" stroke="var(--success)" stroke-width="2.5" fill="none"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
        } else if (type === "warning") {
            icon = `<svg viewBox="0 0 24 24" width="18" height="18" stroke="var(--warning)" stroke-width="2.5" fill="none"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></svg>`;
        } else if (type === "danger") {
            icon = `<svg viewBox="0 0 24 24" width="18" height="18" stroke="var(--danger)" stroke-width="2.5" fill="none"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>`;
        }

        toast.innerHTML = `
            ${icon}
            <span>${message}</span>
        `;
        
        container.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = "toastSlideIn 0.3s cubic-bezier(0.1, 1, 0.1, 1) reverse";
            setTimeout(() => {
                toast.remove();
            }, 300);
        }, 4000);
    }

    getDisciplineBadgeClass(discipline) {
        switch (discipline) {
            case 'Canto': return 'badge-primary-soft';
            case 'Piano': return 'badge-accent-soft';
            case 'Guitarra': return 'badge-success-soft';
            case 'Batería': return 'badge-warning-soft';
            default: return 'badge-primary-soft';
        }
    }

    formatCurrency(value) {
        return new Intl.NumberFormat('es-AR', {
            style: 'currency',
            currency: 'ARS',
            minimumFractionDigits: 2
        }).format(value);
    }

    formatDateDMY(dateStr) {
        if (!dateStr) return "-";
        const [year, month, day] = this.parseDateString(dateStr);
        if (isNaN(year) || isNaN(month) || isNaN(day)) return dateStr;
        return `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`;
    }

    parseDateString(dateStr) {
        if (!dateStr) return [NaN, NaN, NaN];
        
        // Handle YYYY-MM-DD
        if (dateStr.includes('-')) {
            const parts = dateStr.split('-');
            if (parts.length === 3) {
                return [Number(parts[0]), Number(parts[1]), Number(parts[2])];
            }
        }
        
        // Handle DD/MM/YYYY or YYYY/MM/DD
        if (dateStr.includes('/')) {
            const parts = dateStr.split('/');
            if (parts.length === 3) {
                // If the first part is 4 digits, it's YYYY/MM/DD
                if (parts[0].length === 4) {
                    return [Number(parts[0]), Number(parts[1]), Number(parts[2])];
                }
                // If the last part is 4 digits, it's DD/MM/YYYY
                if (parts[2].length === 4) {
                    return [Number(parts[2]), Number(parts[1]), Number(parts[0])];
                }
            }
        }
        
        return [NaN, NaN, NaN];
    }

    normalizeDateToYYYYMMDD(dateStr) {
        const [y, m, d] = this.parseDateString(dateStr);
        if (isNaN(y) || isNaN(m) || isNaN(d)) return dateStr;
        return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }

    formatDateYYYYMMDD(dateObj) {
        const year = dateObj.getFullYear();
        const month = String(dateObj.getMonth() + 1).padStart(2, '0');
        const day = String(dateObj.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }
}

// Global reference for helper calls
let app;
window.addEventListener('DOMContentLoaded', () => {
    app = new ClaveManager();
});
