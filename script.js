// Configuración de la API
const API_BASE = '/api';

console.log('🚀 Script.js cargado correctamente!');

// Variables globales
let currentDate = new Date();
let currentView = 'calendar';
let selectedDate = null;
let peopleDatabase = [];
let attendanceData = {};

// Variables para el modal de rechazo
let rejectionModalData = {
    employeeId: null,
    employeeName: null,
    date: null,
    buttonElement: null
};

// Configuración de idioma
const config = {
    months: [
        "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
        "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
    ],
    daysOfWeek: ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"],
    departments: ["ADMINISTRACION", "PRODUCCION", "MATERIALES", "MANTENIMIENTO", "CALIDAD"]
};

// Funciones de API
async function fetchEmployees() {
    try {
        const response = await fetch(`${API_BASE}/employees`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error('Error cargando empleados:', error);
        // Fallback a localStorage si no hay conexión a la API
        const localData = localStorage.getItem('attendanceData');
        if (localData) {
            const parsed = JSON.parse(localData);
            return parsed.employees || [];
        }
        return [];
    }
}

async function saveAttendance(employeeId, date, status, rejectionReason = null) {
    try {
        const response = await fetch(`${API_BASE}/attendance`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                employee_id: employeeId,
                date: date,
                status: status,
                rejection_reason: rejectionReason
            })
        });
        
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error('Error guardando asistencia:', error);
        // Fallback a localStorage
        saveAttendanceLocally(employeeId, date, status);
        throw error;
    }
}

async function getAttendance(date) {
    try {
        const response = await fetch(`${API_BASE}/attendance/${date}`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error('Error cargando asistencia:', error);
        // Fallback a localStorage
        return getAttendanceLocally(date);
    }
}

async function deleteAttendance(employeeId, date) {
    try {
        const response = await fetch(`${API_BASE}/attendance/${employeeId}/${date}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error('Error eliminando asistencia:', error);
        // Fallback a localStorage
        deleteAttendanceLocally(employeeId, date);
        throw error;
    }
}

// Funciones de fallback para localStorage
function saveAttendanceLocally(employeeId, date, status) {
    let localData = JSON.parse(localStorage.getItem('attendanceData') || '{}');
    if (!localData.attendance) localData.attendance = {};
    if (!localData.attendance[date]) localData.attendance[date] = {};
    
    if (status === 'delete') {
        delete localData.attendance[date][employeeId];
    } else {
        localData.attendance[date][employeeId] = {
            status: status,
            timestamp: new Date().toISOString()
        };
    }
    
    localStorage.setItem('attendanceData', JSON.stringify(localData));
}

function getAttendanceLocally(date) {
    const localData = JSON.parse(localStorage.getItem('attendanceData') || '{}');
    const dayAttendance = localData.attendance && localData.attendance[date] ? localData.attendance[date] : {};
    
    // Convertir formato localStorage a formato API
    return Object.keys(dayAttendance).map(employeeId => {
        const employee = peopleDatabase.find(p => p.id === employeeId);
        return {
            employee_id: employeeId,
            status: dayAttendance[employeeId].status,
            timestamp: dayAttendance[employeeId].timestamp,
            name: employee ? employee.name : '',
            position: employee ? employee.position : '',
            department: employee ? employee.department : ''
        };
    });
}

function deleteAttendanceLocally(employeeId, date) {
    saveAttendanceLocally(employeeId, date, 'delete');
}

// Datos locales de respaldo (los 103 empleados originales)
function getLocalEmployeeData() {
    return [
        { id: "S00002", name: "ORTIZ GUTIERREZ PABLO", position: "MONTACARGUISTA D", department: "MATERIALES" },
        { id: "S00004", name: "GUARDIOLA CARDENAS MARCOS", position: "OPERADOR GENERAL C", department: "PRODUCCION" },
        { id: "S00005", name: "RUEDA VALENCIA BENITO", position: "OPERADOR GENERAL C", department: "PRODUCCION" },
        { id: "S00006", name: "ESQUIVEL MARTINEZ URIEL", position: "SOLDADOR II D", department: "PRODUCCION" },
        { id: "S00007", name: "OYERVIDES ROCAMONTES JUAN FRANCISCO", position: "CALIDAD C", department: "PRODUCCION" },
        { id: "S00008", name: "OVANDO RODRIGUEZ JOSE DEL CARMEN", position: "TECNICO DE MANTENIMIENTO D", department: "MANTENIMIENTO" },
        { id: "S00010", name: "MARTINEZ BAUTISTA DALVER HITAI", position: "OPERADOR CNC C", department: "PRODUCCION" },
        { id: "S00012", name: "LOPEZ BAUTISTA HECTOR ALONSO", position: "OPERADOR CNC C", department: "PRODUCCION" },
        { id: "S00014", name: "RUEDA VALENCIA GERARDO", position: "MONTACARGUISTA C", department: "MATERIALES" },
        { id: "S00018", name: "DE LA ROSA GUZMAN JAIME", position: "OPERADOR CNC C", department: "PRODUCCION" },
        { id: "S00019", name: "GARCIA MILAN JORGE ALBERTO", position: "SOLDADOR I C", department: "PRODUCCION" },
        { id: "S00021", name: "MARTINEZ BAUTISTA JAIR", position: "OPERADOR CNC C", department: "PRODUCCION" },
        { id: "S00024", name: "ROQUE LUEVANOS CRISTIAN", position: "OPERADOR CNC C", department: "PRODUCCION" },
        { id: "S00028", name: "CANCINO ESPINOSA ANGEL", position: "OPERADOR GENERAL B", department: "PRODUCCION" },
        { id: "S00036", name: "HERNANDEZ TORRES FRANCISCO", position: "MONTACARGUISTA C", department: "MATERIALES" },
        { id: "S00039", name: "ESPINOZA PEREZ OMAR GILBERTO", position: "OPERADOR CNC B", department: "PRODUCCION" },
        { id: "S00040", name: "GAMEZ ALMANZA JESUS ALEJANDRO", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00045", name: "UTRERA ZAVALA CHRISTIAN", position: "SOLDADOR I C", department: "PRODUCCION" },
        { id: "S00052", name: "GARCIA CABRERA APOLONIO", position: "MONTACARGUISTA C", department: "MATERIALES" },
        { id: "S00056", name: "MARTINEZ CASTILLO JOSE ANGEL", position: "SOLDADOR II A", department: "PRODUCCION" },
        { id: "S00057", name: "ALVARADO RODRIGUEZ JOSE GUILLERMO", position: "SOLDADOR I C", department: "PRODUCCION" },
        { id: "S00059", name: "MEZA ALEMAN CARLOS DANIEL", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00063", name: "ESCALANTE GUTIERREZ TORIBIO GUADALUPE", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00066", name: "SALAS LOPEZ IVAN DE JESUS", position: "MONTACARGUISTA C", department: "MATERIALES" },
        { id: "S00068", name: "HERNANDEZ LOPEZ ANDRES", position: "OPERADOR CNC C", department: "PRODUCCION" },
        { id: "S00070", name: "GRIMALDO CORCHADO EDUARDO SALOMON", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00071", name: "RODRIGUEZ DELGADO RAFAEL", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00073", name: "PEREZ JUAREZ JOSE CESAR", position: "SOLDADOR I A", department: "PRODUCCION" },
        { id: "S00077", name: "POBLANO MARTINEZ JOSE LUIS", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00079", name: "ALMANZA VILLANUEVA RAFAEL", position: "OPERADOR GENERAL C", department: "PRODUCCION" },
        { id: "S00080", name: "REYNA CONTRERAS CESAR GERARDO", position: "OPERADOR CNC C", department: "PRODUCCION" },
        { id: "S00081", name: "CARRANZA HERNANDEZ JOSE ANGEL", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00082", name: "LEIVA CHAVARRIA DENNIS SAMUEL", position: "CALIDAD A (PRUEBA) MATERIALISTA C", department: "MATERIALES" },
        { id: "S00084", name: "TREVIÑO CRUZ URIEL", position: "OPERADOR CNC B", department: "PRODUCCION" },
        { id: "S00092", name: "FLORES PEREZ CESAR HUMBERTO", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00093", name: "MATA BANDA SONIA ELIZABETH", position: "CLERK DE MATERIALES C", department: "MATERIALES" },
        { id: "S00094", name: "CONTRERAS HERNANDEZ JULIAN", position: "SOLDADOR I C", department: "PRODUCCION" },
        { id: "S00102", name: "LOPEZ JUAREZ JOSE MANUEL", position: "TECNICO DE MANTENIMIENTO C", department: "MANTENIMIENTO" },
        { id: "S00104", name: "MONTELONGO SANTOS PABLO ERNESTO", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00105", name: "CARDENAS LUNA EDGAR ALEJANDRO", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00106", name: "VELAZQUEZ RODRIGUEZ JOSE ALBERTO", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00108", name: "ROMERO GUEVARA JUAN RENE", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00109", name: "GAMBOA CAMACHO MARIO ALBERTO", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00111", name: "VIERA ANGUIANO JUAN DANIEL", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00112", name: "BAZALDUA BALLEZA VICTOR HUGO", position: "MONTACARGUISTA B", department: "MATERIALES" },
        { id: "S00118", name: "DOMINGUEZ SANCHEZ JESUS OSVALDO", position: "MONTACARGUISTA C", department: "MATERIALES" },
        { id: "S00121", name: "ESCOBEDO CUEVAS VICTOR HUGO", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00124", name: "CORDERO MACIAS ALBERTO", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00125", name: "LUNA RAMIREZ ALFREDO", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00128", name: "SANTILLAN NAVARRO JOSE ANGEL", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00130", name: "HERNANDEZ RODRIGUEZ MARTIN", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00133", name: "RODRIGUEZ RODRIGUEZ FRANCISCO JAVIER", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00134", name: "MARTINEZ MARTINEZ OSCAR YAHIR", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00138", name: "LUNA PEÑA JESUS EDUARDO", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00140", name: "LEIJA TORRES CRISTIAN RICARDO", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00141", name: "GONZALEZ CRUZ ADRIAN", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00143", name: "OLVERA TORRES JESUS ALFONSO", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00145", name: "ZAMORA MARTINEZ MIGUEL ANGEL", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00146", name: "MATA GONZALEZ FERNANDO URIEL", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00149", name: "TORRES RAMOS DANIEL EDUARDO", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00152", name: "TORRES CABALLERO YAHIR MOISES", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00154", name: "HERNANDEZ MADRID VICTOR OMAR", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00155", name: "CONTRERAS CORDOVA CARLOS OMAR", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00156", name: "RODRIGUEZ PUENTE EDELMIRO", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00158", name: "GALLARDO CANO JOSE LUIS", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00159", name: "CAMACHO SALINAS ALEXIS", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00161", name: "MORALES IBARRA JORGE LUIS", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00162", name: "CASTILLO MARTINEZ MIGUEL ANGEL", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00163", name: "LOPEZ PALOMARES JUAN CARLOS", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00164", name: "MARTINEZ HERRERA CARLOS MIGUEL", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00165", name: "GALVAN RIVERA MIGUEL ANGEL", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00167", name: "CARRIZALES ALVARADO JOSE DANIEL", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00169", name: "JIMENEZ ORTEGA OSCAR HUMBERTO", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00170", name: "MORALES CRUZ EDGAR ANTONIO", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00173", name: "HERNANDEZ MARTINEZ MOISES", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00175", name: "LOPEZ GONZALEZ LUIS ANTONIO", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00176", name: "TORRES HERRERA JOSE DAVID", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00177", name: "CHAVEZ ROMERO EDGAR ADRIAN", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00178", name: "MIRANDA GONZALEZ EDWIN", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00179", name: "LEAL TORRES JOSE EDUARDO", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00180", name: "JIMENEZ HERNANDEZ LUIS MANUEL", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00181", name: "PEREZ MARTINEZ JOSE LUIS", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00182", name: "REYNA MARTINEZ JOSE ARMANDO", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00183", name: "VALDEZ MORALES CESAR AUGUSTO", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00184", name: "CARRASCO TORRES JESUS MANUEL", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00185", name: "GONZALEZ PEREZ LUIS FERNANDO", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00186", name: "MARTINEZ TORRES ALBERTO", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00187", name: "HERNANDEZ FLORES JESUS ALBERTO", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00188", name: "LOPEZ TORRES ANGEL GABRIEL", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00189", name: "GARCIA MARTINEZ JOSE ANTONIO", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00190", name: "RODRIGUEZ HERNANDEZ FERNANDO", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00191", name: "MORALES GONZALEZ CARLOS ALBERTO", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00192", name: "TORRES MARTINEZ JOSE ANGEL", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00193", name: "HERNANDEZ GARCIA MIGUEL ANGEL", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00194", name: "MARTINEZ LOPEZ JOSE LUIS", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00195", name: "GONZALEZ TORRES CARLOS EDUARDO", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00196", name: "LOPEZ MARTINEZ JESUS ADRIAN", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00197", name: "TORRES GONZALEZ LUIS ANGEL", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00198", name: "MARTINEZ HERNANDEZ OSCAR DANIEL", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00199", name: "GARCIA TORRES JOSE MANUEL", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00200", name: "HERNANDEZ MARTINEZ ANGEL GABRIEL", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00201", name: "LOPEZ GARCIA CARLOS JESUS", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00202", name: "TORRES HERNANDEZ MIGUEL EDUARDO", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00203", name: "MARTINEZ TORRES JOSE CARLOS", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00204", name: "GONZALEZ MARTINEZ LUIS FERNANDO", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00205", name: "GARCIA HERNANDEZ JESUS MANUEL", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00206", name: "TORRES LOPEZ OSCAR ADRIAN", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00207", name: "HERNANDEZ TORRES CARLOS MIGUEL", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00208", name: "MARTINEZ GONZALEZ ANGEL LUIS", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00209", name: "LOPEZ TORRES JOSE EDUARDO", position: "SOLDADOR I B", department: "PRODUCCION" },
        { id: "S00235", name: "SANTOS VAZQUEZ LUIS ANGEL", position: "SOLDADOR I B", department: "PRODUCCION" }
    ];
}

// Inicialización de la aplicación
document.addEventListener('DOMContentLoaded', async function() {
    console.log('🚀 Iniciando aplicación MMTO...');
    
    // Cargar empleados
    try {
        peopleDatabase = await fetchEmployees();
        console.log(`✅ Cargados ${peopleDatabase.length} empleados desde API`);
    } catch (error) {
        console.error('❌ Error cargando empleados desde API:', error);
    }
    
    // Si no hay empleados en la API, usar datos locales como respaldo
    if (peopleDatabase.length === 0) {
        peopleDatabase = getLocalEmployeeData();
        console.log(`📦 Usando datos locales: ${peopleDatabase.length} empleados`);
    }
    
    // Configurar eventos
    setupEventListeners();
    
    // Inicializar modal de rechazo
    initializeRejectionModal();
    
    // Cargar vista inicial
    updateCalendar();
    updatePeopleList();
    updateNavigationButtons();
    
    console.log('✨ Aplicación iniciada correctamente');
});

// Configurar event listeners
function setupEventListeners() {
    // Selectores de año y mes
    const yearSelect = document.getElementById('year-select');
    const monthSelect = document.getElementById('month-select');
    
    if (yearSelect) {
        yearSelect.addEventListener('change', (e) => {
            currentDate.setFullYear(parseInt(e.target.value));
            updateCalendar();
        });
    }
    
    if (monthSelect) {
        monthSelect.addEventListener('change', (e) => {
            currentDate.setMonth(parseInt(e.target.value));
            updateCalendar();
        });
    }
    
    // Botón de volver al calendario desde la pantalla de personas
    const backBtn = document.getElementById('back-btn');
    if (backBtn) {
        backBtn.addEventListener('click', () => switchView('calendar'));
    }
    
    // Filtros en la pantalla de personas
    const nameFilter = document.getElementById('name-filter');
    const positionFilter = document.getElementById('position-filter');
    
    if (nameFilter) {
        nameFilter.addEventListener('input', (e) => {
            updatePeopleList(e.target.value);
        });
    }
    
    if (positionFilter) {
        positionFilter.addEventListener('change', () => {
            updatePeopleList();
        });
    }
}

// Cambiar entre vistas
function switchView(view) {
    currentView = view;
    
    // Mostrar/ocultar pantallas
    const calendarScreen = document.getElementById('calendar-screen');
    const peopleScreen = document.getElementById('people-screen');
    
    if (view === 'calendar') {
        calendarScreen.classList.add('active');
        peopleScreen.classList.remove('active');
        updateCalendar();
    } else if (view === 'people') {
        calendarScreen.classList.remove('active');
        peopleScreen.classList.add('active');
        updatePeopleList();
    }
}

// Actualizar calendario
async function updateCalendar() {
    // Actualizar los selectores de año y mes
    const yearSelect = document.getElementById('year-select');
    const monthSelect = document.getElementById('month-select');
    
    if (yearSelect) {
        // Llenar opciones de año si está vacío
        if (yearSelect.options.length === 0) {
            const currentYear = new Date().getFullYear();
            for (let year = currentYear - 5; year <= currentYear + 5; year++) {
                const option = document.createElement('option');
                option.value = year;
                option.textContent = year;
                yearSelect.appendChild(option);
            }
        }
        yearSelect.value = currentDate.getFullYear();
    }
    
    if (monthSelect) {
        monthSelect.value = currentDate.getMonth();
    }
    
    const calendarGrid = document.getElementById('calendar-grid');
    if (!calendarGrid) {
        console.error('No se encontró el elemento calendar-grid');
        return;
    }
    
    calendarGrid.innerHTML = '';
    
    // Generar días del mes
    const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    // Calcular cuántos días mostrar (6 semanas completas)
    const totalDays = 42;
    
    // Crear todos los días del calendario
    const dayElements = [];
    for (let i = 0; i < totalDays; i++) {
        const currentLoopDate = new Date(startDate);
        currentLoopDate.setDate(startDate.getDate() + i);
        
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        
        if (currentLoopDate.getMonth() !== currentDate.getMonth()) {
            dayElement.classList.add('other-month');
        }
        
        // Marcar el día actual
        const today = new Date();
        if (currentLoopDate.toDateString() === today.toDateString()) {
            dayElement.classList.add('today');
        }
        
        dayElement.innerHTML = `
            <span class="day-number">${currentLoopDate.getDate()}</span>
            <div class="day-attendance-indicators"></div>
        `;
        
        // Agregar click listener para ir a la vista de personas
        dayElement.addEventListener('click', () => {
            const dateStr = currentLoopDate.toISOString().split('T')[0];
            showPeopleScreen(dateStr);
        });
        
        calendarGrid.appendChild(dayElement);
        
        // Cargar indicadores de asistencia para este día
        const dateStr = currentLoopDate.toISOString().split('T')[0];
        await loadDayAttendanceIndicators(dayElement, dateStr);
    }
}

// Cargar indicadores de asistencia para un día en el calendario
async function loadDayAttendanceIndicators(dayElement, dateStr) {
    try {
        const dayAttendance = await getAttendance(dateStr);
        const indicatorsContainer = dayElement.querySelector('.day-attendance-indicators');
        
        if (!indicatorsContainer) return;
        
        if (dayAttendance && dayAttendance.length > 0) {
            const present = dayAttendance.filter(record => record.status === 'present').length;
            const absent = dayAttendance.filter(record => record.status === 'absent').length;
            
            if (present > 0 || absent > 0) {
                // Agregar clase CSS para día con registros
                dayElement.classList.add('has-attendance');
                
                // Crear indicadores visuales
                let indicators = '';
                if (present > 0) {
                    indicators += `<span class="attendance-indicator present-indicator" title="${present} presente(s)">✅${present}</span>`;
                }
                if (absent > 0) {
                    indicators += `<span class="attendance-indicator absent-indicator" title="${absent} ausente(s)">❌${absent}</span>`;
                }
                
                indicatorsContainer.innerHTML = indicators;
                
                // Si tiene registros completos (suponiendo ~111 empleados), marcar como completo
                const totalRegistered = present + absent;
                if (totalRegistered >= 50) { // Ajusta este número según tus necesidades
                    dayElement.classList.add('attendance-complete');
                }
            }
        }
    } catch (error) {
        console.error('Error cargando indicadores de asistencia:', error);
        // En caso de error, no mostrar nada para no interrumpir la experiencia
    }
}

// Cargar asistencia del día
async function loadDayAttendance(dayElement, dateStr) {
    try {
        const dayAttendance = await getAttendance(dateStr);
        
        if (dayAttendance && dayAttendance.length > 0) {
            const present = dayAttendance.filter(record => record.status === 'present').length;
            const absent = dayAttendance.filter(record => record.status === 'absent').length;
            
            if (present > 0 || absent > 0) {
                const statsDiv = document.createElement('div');
                statsDiv.className = 'day-stats';
                statsDiv.innerHTML = `
                    <span class="present-count">✅ ${present}</span>
                    <span class="absent-count">❌ ${absent}</span>
                `;
                dayElement.appendChild(statsDiv);
                
                dayElement.classList.add('has-attendance');
            }
        }
    } catch (error) {
        console.error('Error cargando asistencia del día:', error);
    }
}

// Mostrar pantalla de personas para una fecha específica
function showPeopleScreen(dateStr) {
    // Cambiar a la vista de personas
    document.getElementById('calendar-screen').classList.remove('active');
    document.getElementById('people-screen').classList.add('active');
    
    // Actualizar el título con la fecha
    const title = document.getElementById('selected-date-title');
    if (title) {
        const date = new Date(dateStr + 'T00:00:00');
        const dateFormatted = date.toLocaleDateString('es-ES', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
        title.textContent = `� Revisión de TPMS - ${dateFormatted}`;
    }
    
    // Guardar la fecha seleccionada
    selectedDate = dateStr;
    
    // Actualizar la lista de personas
    updatePeopleList();
    
    // Cambiar vista actual
    currentView = 'people';
}

// Mostrar detalle del día
async function showDayDetail(dateStr) {
    try {
        const dayAttendance = await getAttendance(dateStr);
        
        // Crear modal o panel para mostrar detalles
        const modal = document.createElement('div');
        modal.className = 'day-detail-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>� Revisión de TPMS ${formatDateDisplay(dateStr)}</h3>
                    <button class="close-modal" onclick="this.closest('.day-detail-modal').remove()">✖</button>
                </div>
                <div class="modal-body">
                    <div id="day-attendance-list" class="attendance-list">
                        <div class="loading">Cargando...</div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Cargar lista de asistencia
        const listContainer = modal.querySelector('#day-attendance-list');
        if (dayAttendance && dayAttendance.length > 0) {
            listContainer.innerHTML = '';
            dayAttendance.forEach(record => {
                const recordDiv = document.createElement('div');
                recordDiv.className = 'attendance-record';
                recordDiv.innerHTML = `
                    <div class="employee-info">
                        <span class="employee-name">${record.name}</span>
                        <span class="employee-id">${record.employee_id}</span>
                        <span class="employee-department">${record.department}</span>
                    </div>
                    <div class="attendance-status ${record.status}">
                        ${record.status === 'present' ? '✅' : '❌'}
                    </div>
                `;
                listContainer.appendChild(recordDiv);
            });
        } else {
            listContainer.innerHTML = '<div class="no-records">Sin registros de revisión TPMS</div>';
        }
        
        // Cerrar modal al hacer clic fuera
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
        
    } catch (error) {
        console.error('Error mostrando detalle del día:', error);
        alert('Error cargando los detalles del día');
    }
}

// Actualizar lista de personas con estados de asistencia
async function updatePeopleList(searchTerm = '') {
    const peopleList = document.getElementById('people-list');
    peopleList.innerHTML = '<div class="loading">Cargando empleados...</div>';
    
    let filteredPeople = peopleDatabase;
    
    // Filtrar por posición
    const positionFilter = document.getElementById('position-filter');
    if (positionFilter && positionFilter.value) {
        filteredPeople = filteredPeople.filter(person => person.position === positionFilter.value);
    }
    
    // Filtrar por término de búsqueda
    if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        filteredPeople = filteredPeople.filter(person =>
            person.name.toLowerCase().includes(searchLower) ||
            person.id.toLowerCase().includes(searchLower) ||
            person.position.toLowerCase().includes(searchLower)
        );
    }
    
    if (filteredPeople.length === 0) {
        peopleList.innerHTML = '<div class="no-results">No se encontraron empleados</div>';
        return;
    }
    
    // Limpiar la lista
    peopleList.innerHTML = '';
    
    // Obtener fecha actual para verificar asistencia
    const currentDateStr = selectedDate || formatDate(new Date());
    
    // Cargar asistencias existentes para la fecha
    let existingAttendances = {};
    try {
        const attendanceData = await getAttendance(currentDateStr);
        if (attendanceData && Array.isArray(attendanceData)) {
            attendanceData.forEach(record => {
                existingAttendances[record.employee_id] = {
                    status: record.status,
                    rejection_reason: record.rejection_reason
                };
            });
        }
    } catch (error) {
        console.error('Error cargando asistencias:', error);
    }
    
    filteredPeople.forEach(person => {
        const personElement = document.createElement('div');
        personElement.className = 'person-item';
        
        // Verificar si ya tiene asistencia marcada
        const attendanceRecord = existingAttendances[person.id];
        const currentStatus = attendanceRecord ? attendanceRecord.status : null;
        const rejectionReason = attendanceRecord ? attendanceRecord.rejection_reason : null;
        
        if (currentStatus === 'present') {
            personElement.classList.add('marked-check');
        } else if (currentStatus === 'absent') {
            personElement.classList.add('marked-x');
            if (rejectionReason) {
                personElement.classList.add('has-rejection');
            }
        }
        
        personElement.innerHTML = `
            <div class="person-info">
                <div class="person-name">${person.name}</div>
                <div class="person-details">
                    <span class="person-id">ID: ${person.id}</span> • 
                    <span class="person-position">${person.position}</span> • 
                    <span class="person-department">${person.department}</span>
                </div>
            </div>
            <div class="person-actions">
                <button class="action-button check-button ${currentStatus === 'present' ? 'selected' : ''}" 
                    onclick="markAttendanceVisual('${person.id}', '${currentDateStr}', 'present', this)" 
                    title="Marcar presente" aria-label="Marcar presente a ${person.name}">
                    ✅
                </button>
                <button class="action-button x-button ${currentStatus === 'absent' ? 'selected' : ''}" 
                    onclick="markAttendanceVisual('${person.id}', '${currentDateStr}', 'absent', this)" 
                    title="Marcar ausente" aria-label="Marcar ausente a ${person.name}">
                    ❌
                </button>
                <button class="clear-btn" onclick="clearAttendanceVisual('${person.id}', '${currentDateStr}', this)" 
                    title="Limpiar registro" aria-label="Limpiar registro de ${person.name}">
                    🗑️
                </button>
            </div>
        `;
        
        peopleList.appendChild(personElement);
        
        // Si tiene una razón de rechazo, agregar el collapse
        if (currentStatus === 'absent' && rejectionReason) {
            addRejectionCollapse(personElement, rejectionReason);
        }
    });
    
    // Actualizar contador si existe el elemento
    const peopleCountElement = document.getElementById('people-count');
    if (peopleCountElement) {
        peopleCountElement.textContent = `${filteredPeople.length} empleados`;
    }
}

// Marcar asistencia con feedback visual inmediato
async function markAttendanceVisual(employeeId, date, status, buttonElement) {
    console.log('🎯 FUNCIÓN NUEVA markAttendanceVisual llamada:', { employeeId, date, status });
    console.log('🎯 Esta función DEBERÍA ejecutarse para absent');
    
    try {
        // Si es un rechazo (absent), mostrar el modal para obtener la razón
        if (status === 'absent') {
            console.log('❌ Status es absent, intentando mostrar modal...');
            
            // Encontrar el nombre del empleado
            const personItem = buttonElement.closest('.person-item');
            const personName = personItem.querySelector('.person-name').textContent;
            
            console.log('👤 Nombre del empleado:', personName);
            
            // Guardar los datos para el modal
            rejectionModalData = {
                employeeId: employeeId,
                employeeName: personName,
                date: date,
                buttonElement: buttonElement
            };
            
            console.log('💾 Datos del modal guardados:', rejectionModalData);
            
            // Mostrar el modal
            console.log('🔍 Llamando showRejectionModal...');
            showRejectionModal();
            console.log('✅ showRejectionModal ejecutado');
            return;
        }
        
        // Para status 'present', proceder normalmente
        console.log('✅ Status es present, procesando normalmente...');
        await processAttendanceVisual(employeeId, date, status, buttonElement, null);
        
    } catch (error) {
        console.error('Error marcando asistencia:', error);
        showNotification('❌ Error al guardar la revisión TPMS', 'error');
    }
}

// Función para procesar la asistencia con feedback visual
async function processAttendanceVisual(employeeId, date, status, buttonElement, rejectionReason) {
    try {
        // Encontrar el elemento padre (person-item)
        const personItem = buttonElement.closest('.person-item');
        
        // Feedback visual inmediato
        personItem.classList.remove('marked-check', 'marked-x', 'has-rejection');
        
        if (status === 'present') {
            personItem.classList.add('marked-check');
            buttonElement.classList.add('selected');
            // Remover selección del botón de ausente
            const xButton = personItem.querySelector('.x-button');
            if (xButton) xButton.classList.remove('selected');
        } else if (status === 'absent') {
            personItem.classList.add('marked-x');
            if (rejectionReason) {
                personItem.classList.add('has-rejection');
            }
            buttonElement.classList.add('selected');
            // Remover selección del botón de presente
            const checkButton = personItem.querySelector('.check-button');
            if (checkButton) checkButton.classList.remove('selected');
        }
        
        // Guardar en la base de datos
        await saveAttendance(employeeId, date, status, rejectionReason);
        
        // Mostrar notificación
        const message = status === 'present' ? 
            '✅ Presente marcado correctamente' : 
            '❌ Ausente marcado correctamente';
        showNotification(message, 'success');
        
        // Si hay razón de rechazo, agregar collapse
        if (status === 'absent' && rejectionReason) {
            addRejectionCollapse(personItem, rejectionReason);
        }
        
    } catch (error) {
        console.error('Error marcando asistencia:', error);
        showNotification('❌ Error al guardar la revisión TPMS', 'error');
        
        // Revertir cambios visuales en caso de error
        const personItem = buttonElement.closest('.person-item');
        personItem.classList.remove('marked-check', 'marked-x', 'has-rejection');
        buttonElement.classList.remove('selected');
    }
}

// Limpiar asistencia con feedback visual
async function clearAttendanceVisual(employeeId, date, buttonElement) {
    try {
        // Encontrar el elemento padre (person-item)
        const personItem = buttonElement.closest('.person-item');
        
        // Feedback visual inmediato
        personItem.classList.remove('marked-check', 'marked-x');
        
        // Remover selección de todos los botones
        const checkButton = personItem.querySelector('.check-button');
        const xButton = personItem.querySelector('.x-button');
        if (checkButton) checkButton.classList.remove('selected');
        if (xButton) xButton.classList.remove('selected');
        
        // Limpiar de la base de datos
        await clearAttendance(employeeId, date);
        
        // Mostrar notificación
        showNotification('🗑️ Registro limpiado correctamente', 'success');
        
    } catch (error) {
        console.error('Error limpiando asistencia:', error);
        showNotification('❌ Error al limpiar el registro', 'error');
    }
}

// Función de notificación mejorada
function showNotification(message, type = 'info') {
    // Remover notificación anterior si existe
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Estilos inline para la notificación
    Object.assign(notification.style, {
        position: 'fixed',
        top: '20px',
        right: '20px',
        background: type === 'success' ? '#4caf50' : type === 'error' ? '#f44336' : '#2196f3',
        color: 'white',
        padding: '15px 25px',
        borderRadius: '8px',
        fontSize: '16px',
        fontWeight: '600',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
        zIndex: '10000',
        transform: 'translateX(100%)',
        transition: 'transform 0.3s ease'
    });
    
    document.body.appendChild(notification);
    
    // Animación de entrada
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 10);
    
    // Remover después de 3 segundos
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Marcar asistencia
async function markAttendance(employeeId, date, status) {
    console.log('⚠️ FUNCIÓN VIEJA markAttendance ejecutada:', { employeeId, date, status });
    console.log('⚠️ Esta función NO debería ejecutarse para absent');
    
    try {
        await saveAttendance(employeeId, date, status);
        
        // Mostrar feedback visual
        showNotification(`Asistencia marcada: ${status === 'present' ? '✅ Presente' : '❌ Ausente'}`, 'success');
        
        // Refrescar vistas
        if (currentView === 'calendar') {
            updateCalendar();
        } else {
            updatePeopleList();
        }
        
    } catch (error) {
        console.error('Error marcando asistencia:', error);
        showNotification('Error guardando asistencia. Usando respaldo local.', 'warning');
    }
}

// Limpiar asistencia
async function clearAttendance(employeeId, date) {
    try {
        await deleteAttendance(employeeId, date);
        showNotification('Registro eliminado', 'success');
        
        // Refrescar vistas
        if (currentView === 'calendar') {
            updateCalendar();
        } else {
            updatePeopleList();
        }
        
    } catch (error) {
        console.error('Error eliminando asistencia:', error);
        showNotification('Error eliminando registro', 'error');
    }
}

// Funciones de utilidad
function formatDate(date) {
    return date.toISOString().split('T')[0];
}

function formatDateDisplay(dateStr) {
    const date = new Date(dateStr + 'T00:00:00');
    return `${date.getDate()} de ${config.months[date.getMonth()]} ${date.getFullYear()}`;
}

function updateNavigationButtons() {
    // Esta función se podría usar para habilitar/deshabilitar botones según el contexto
    // Por ahora no es necesaria, pero la mantengo para futuras mejoras
}

function showNotification(message, type = 'info') {
    // Crear notificación toast
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button onclick="this.parentElement.remove()">✖</button>
    `;
    
    document.body.appendChild(notification);
    
    // Auto-remover después de 3 segundos
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 3000);
}

// Hacer funciones globales disponibles para eventos onclick
window.markAttendance = markAttendance;
window.clearAttendance = clearAttendance;

// ===== FUNCIONES DEL MODAL DE RECHAZO =====

// Mostrar el modal de rechazo
function showRejectionModal() {
    console.log('🔍 showRejectionModal iniciado');
    
    const modal = document.getElementById('rejection-modal');
    const employeeNameElement = document.getElementById('rejection-employee-name');
    const reasonTextarea = document.getElementById('rejection-reason');
    const charCount = document.getElementById('char-count');
    
    console.log('🔍 Elementos encontrados:', {
        modal: modal ? 'OK' : 'NO ENCONTRADO',
        employeeNameElement: employeeNameElement ? 'OK' : 'NO ENCONTRADO',
        reasonTextarea: reasonTextarea ? 'OK' : 'NO ENCONTRADO',
        charCount: charCount ? 'OK' : 'NO ENCONTRADO'
    });
    
    if (!modal) {
        console.error('❌ No se encontró el modal rejection-modal');
        return;
    }
    
    // Establecer nombre del empleado
    if (employeeNameElement) {
        employeeNameElement.textContent = `Empleado: ${rejectionModalData.employeeName}`;
        console.log('👤 Nombre del empleado establecido:', rejectionModalData.employeeName);
    }
    
    // Limpiar textarea
    if (reasonTextarea) {
        reasonTextarea.value = '';
        console.log('📝 Textarea limpiado');
    }
    
    if (charCount) {
        charCount.textContent = '0';
        charCount.parentElement.classList.remove('warning', 'danger');
        console.log('🔢 Contador de caracteres reiniciado');
    }
    
    // Mostrar modal
    console.log('🎭 Agregando clase show al modal...');
    modal.classList.add('show');
    console.log('✅ Clase show agregada');
    
    // Focus en textarea después de la animación
    setTimeout(() => {
        if (reasonTextarea) {
            reasonTextarea.focus();
            console.log('🎯 Focus puesto en textarea');
        }
    }, 300);
}

// Ocultar el modal de rechazo
function hideRejectionModal() {
    const modal = document.getElementById('rejection-modal');
    modal.classList.remove('show');
    
    // Limpiar datos
    rejectionModalData = {
        employeeId: null,
        employeeName: null,
        date: null,
        buttonElement: null
    };
}

// Agregar collapse de razón de rechazo
function addRejectionCollapse(personItem, rejectionReason) {
    // Remover collapse existente
    const existingCollapse = personItem.querySelector('.rejection-details');
    if (existingCollapse) {
        existingCollapse.remove();
    }
    
    // Crear nuevo collapse
    const collapseHTML = `
        <div class="rejection-details collapsed">
            <div class="rejection-content">
                <div class="rejection-title">
                    ⚠️ Razón de Rechazo
                </div>
                <div class="rejection-text">
                    ${rejectionReason}
                </div>
            </div>
        </div>
    `;
    
    // Agregar el collapse al final del person-item
    personItem.insertAdjacentHTML('beforeend', collapseHTML);
    
    // Hacer el elemento clickeable para expandir/contraer
    const personInfo = personItem.querySelector('.person-info');
    personInfo.style.cursor = 'pointer';
    
    // Agregar event listener para toggle
    const newClickHandler = () => {
        const collapse = personItem.querySelector('.rejection-details');
        if (collapse.classList.contains('collapsed')) {
            collapse.classList.remove('collapsed');
            collapse.classList.add('expanded');
        } else {
            collapse.classList.remove('expanded');
            collapse.classList.add('collapsed');
        }
    };
    
    // Remover listeners anteriores y agregar nuevo
    personInfo.replaceWith(personInfo.cloneNode(true));
    const newPersonInfo = personItem.querySelector('.person-info');
    newPersonInfo.addEventListener('click', newClickHandler);
}

// Inicializar event listeners del modal
function initializeRejectionModal() {
    const modal = document.getElementById('rejection-modal');
    const closeBtn = document.getElementById('modal-close-btn');
    const cancelBtn = document.getElementById('modal-cancel-btn');
    const confirmBtn = document.getElementById('modal-confirm-btn');
    const reasonTextarea = document.getElementById('rejection-reason');
    const charCount = document.getElementById('char-count');
    
    // Cerrar modal - X button
    closeBtn.addEventListener('click', hideRejectionModal);
    
    // Cerrar modal - Cancelar button
    cancelBtn.addEventListener('click', hideRejectionModal);
    
    // Cerrar modal - Click fuera del contenido
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            hideRejectionModal();
        }
    });
    
    // Confirmar rechazo
    confirmBtn.addEventListener('click', async () => {
        const reason = reasonTextarea.value.trim();
        
        if (!reason) {
            showNotification('❌ Debe ingresar una razón de rechazo', 'error');
            reasonTextarea.focus();
            return;
        }
        
        if (reason.length < 10) {
            showNotification('❌ La razón debe tener al menos 10 caracteres', 'error');
            reasonTextarea.focus();
            return;
        }
        
        // Procesar el rechazo
        try {
            await processAttendanceVisual(
                rejectionModalData.employeeId,
                rejectionModalData.date,
                'absent',
                rejectionModalData.buttonElement,
                reason
            );
            
            hideRejectionModal();
        } catch (error) {
            console.error('Error al procesar rechazo:', error);
            showNotification('❌ Error al guardar el rechazo', 'error');
        }
    });
    
    // Contador de caracteres
    reasonTextarea.addEventListener('input', () => {
        const count = reasonTextarea.value.length;
        charCount.textContent = count;
        
        const counterElement = charCount.parentElement;
        counterElement.classList.remove('warning', 'danger');
        
        if (count > 400) {
            counterElement.classList.add('danger');
        } else if (count > 300) {
            counterElement.classList.add('warning');
        }
        
        // Habilitar/deshabilitar botón confirmar
        confirmBtn.disabled = count < 10;
    });
    
    // Enter para confirmar (Ctrl+Enter)
    reasonTextarea.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && e.ctrlKey) {
            confirmBtn.click();
        }
    });
}
