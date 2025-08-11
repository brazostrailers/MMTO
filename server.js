const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');
const os = require('os');

const app = express();
const port = 3001;

// Middleware para parsear JSON
app.use(express.json());

// Crear directorio de base de datos si no existe
const dbDir = path.join(__dirname, 'database');
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
    console.log('Directorio de base de datos creado:', dbDir);
}

// Conectar a la base de datos SQLite con persistencia
const dbPath = path.join(dbDir, 'attendance.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error al conectar con la base de datos:', err.message);
    } else {
        console.log(`Conectado a la base de datos SQLite en ${dbPath}`);
        initializeTables();
    }
});

function initializeTables() {
    // Crear tabla de empleados
    db.run(`
        CREATE TABLE IF NOT EXISTS employees (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            position TEXT NOT NULL,
            department TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `, (err) => {
        if (err) {
            console.error('Error creando tabla employees:', err.message);
        } else {
            console.log('Tabla employees creada/verificada correctamente');
        }
    });

    // Crear tabla de registros de asistencia con campo de razón de rechazo
    db.run(`
        CREATE TABLE IF NOT EXISTS attendance_records (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            employee_id TEXT NOT NULL,
            date DATE NOT NULL,
            status TEXT NOT NULL CHECK(status IN ('present', 'absent')),
            rejection_reason TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (employee_id) REFERENCES employees (id),
            UNIQUE(employee_id, date)
        )
    `, (err) => {
        if (err) {
            console.error('Error creando tabla attendance_records:', err.message);
        } else {
            console.log('Tabla attendance_records creada/verificada correctamente');
            
            // Verificar si la columna rejection_reason existe, si no, agregarla
            db.all("PRAGMA table_info(attendance_records)", (err, columns) => {
                if (err) {
                    console.error('Error verificando estructura de tabla:', err.message);
                } else {
                    const hasRejectionReason = columns.some(col => col.name === 'rejection_reason');
                    if (!hasRejectionReason) {
                        console.log('Agregando columna rejection_reason a la tabla attendance_records...');
                        db.run("ALTER TABLE attendance_records ADD COLUMN rejection_reason TEXT", (alterErr) => {
                            if (alterErr) {
                                console.error('Error agregando columna rejection_reason:', alterErr.message);
                            } else {
                                console.log('Columna rejection_reason agregada exitosamente');
                                // Solo insertar empleados después de que las tablas estén actualizadas
                                insertEmployeesIfNotExists();
                            }
                        });
                    } else {
                        console.log('Columna rejection_reason ya existe');
                        // Solo insertar empleados después de que las tablas estén creadas
                        insertEmployeesIfNotExists();
                    }
                }
            });
        }
    });
}

// Insertar datos de empleados
function insertEmployeesIfNotExists() {
    db.get("SELECT COUNT(*) as count FROM employees", (err, row) => {
        if (err) {
            console.error('Error al verificar empleados:', err.message);
            return;
        }
        
        if (row.count === 0) {
            console.log('Insertando 76 soldadores en la base de datos...');
            
            const employees = [
                { id: "S00006", name: "ESQUIVEL MARTINEZ URIEL", position: "SOLDADOR II D", department: "PRODUCCION" },
                { id: "S00019", name: "GARCIA MILAN JORGE ALBERTO", position: "SOLDADOR I C", department: "PRODUCCION" },
                { id: "S00040", name: "GAMEZ ALMANZA JESUS ALEJANDRO", position: "SOLDADOR I B", department: "PRODUCCION" },
                { id: "S00045", name: "UTRERA ZAVALA CHRISTIAN", position: "SOLDADOR I C", department: "PRODUCCION" },
                { id: "S00056", name: "MARTINEZ CASTILLO JOSE ANGEL", position: "SOLDADOR II A", department: "PRODUCCION" }
            ];
            
            // Solo incluyo los primeros 5 empleados para hacer las pruebas más rápido
            const stmt = db.prepare("INSERT INTO employees (id, name, position, department) VALUES (?, ?, ?, ?)");
            
            let insertedCount = 0;
            employees.forEach(employee => {
                stmt.run([employee.id, employee.name, employee.position, employee.department], function(err) {
                    if (err) {
                        console.error('Error insertando empleado:', employee.name, err.message);
                    } else {
                        insertedCount++;
                        if (insertedCount === employees.length) {
                            console.log(`${insertedCount} Soldadores insertados exitosamente en la base de datos.`);
                        }
                    }
                });
            });
            
            stmt.finalize();
        } else {
            console.log('Soldadores ya existen en la base de datos.');
        }
    });
}

// Configuración del servidor para escuchar en todas las interfaces
const server = app.listen(port, '0.0.0.0', () => {
    console.log(`Servidor ejecutándose en puerto ${port}`);
    console.log(`Accede desde: http://localhost:${port}`);
    
    // Obtener la IP local
    const interfaces = os.networkInterfaces();
    Object.keys(interfaces).forEach((interfaceName) => {
        interfaces[interfaceName].forEach((iface) => {
            if (iface.family === 'IPv4' && !iface.internal) {
                console.log(`Accede desde red local: http://${iface.address}:${port}`);
            }
        });
    });
});

// ===== RUTAS DE LA API =====

// Obtener todos los empleados
app.get('/api/employees', (req, res) => {
    const sql = `
        SELECT 
            id,
            name,
            position,
            department,
            created_at
        FROM employees 
        ORDER BY name
    `;
    
    db.all(sql, [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// Marcar asistencia con razón de rechazo
app.post('/api/attendance', (req, res) => {
    const { employee_id, date, status, rejection_reason } = req.body;
    
    // Log para debugging
    console.log('Datos recibidos:', {
        employee_id,
        date,
        status,
        rejection_reason,
        body: req.body
    });
    
    if (!employee_id || !date || !status) {
        console.log('Error: Faltan datos requeridos');
        res.status(400).json({ error: 'Faltan datos requeridos', received: req.body });
        return;
    }
    
    if (!['present', 'absent'].includes(status)) {
        console.log('Error: Status inválido:', status);
        res.status(400).json({ error: 'Status debe ser "present" o "absent"' });
        return;
    }
    
    // Si el status es absent, la razón de rechazo es requerida
    if (status === 'absent' && (!rejection_reason || rejection_reason.trim() === '')) {
        console.log('Error: Razón de rechazo requerida para ausente');
        res.status(400).json({ error: 'La razón de rechazo es requerida cuando el status es "absent"' });
        return;
    }
    
    const stmt = db.prepare(`
        INSERT OR REPLACE INTO attendance_records (employee_id, date, status, rejection_reason) 
        VALUES (?, ?, ?, ?)
    `);
    
    stmt.run([employee_id, date, status, rejection_reason || null], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        
        res.json({
            success: true,
            message: 'Asistencia registrada correctamente',
            id: this.lastID
        });
    });
    
    stmt.finalize();
});

// Obtener asistencias por fecha
app.get('/api/attendance/:date', (req, res) => {
    const date = req.params.date;
    
    const sql = `
        SELECT 
            ar.employee_id,
            ar.status,
            ar.rejection_reason,
            ar.timestamp,
            e.name,
            e.position,
            e.department
        FROM attendance_records ar
        JOIN employees e ON ar.employee_id = e.id
        WHERE ar.date = ?
        ORDER BY e.name
    `;
    
    db.all(sql, [date], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// Obtener asistencias por rango de fechas
app.get('/api/attendance/:startDate/:endDate', (req, res) => {
    const { startDate, endDate } = req.params;
    
    const sql = `
        SELECT 
            ar.employee_id,
            ar.date,
            ar.status,
            ar.rejection_reason,
            ar.timestamp,
            e.name,
            e.position,
            e.department
        FROM attendance_records ar
        JOIN employees e ON ar.employee_id = e.id
        WHERE ar.date BETWEEN ? AND ?
        ORDER BY ar.date DESC, e.name
    `;
    
    db.all(sql, [startDate, endDate], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// Eliminar registro de asistencia
app.delete('/api/attendance/:employee_id/:date', (req, res) => {
    const { employee_id, date } = req.params;
    
    const stmt = db.prepare("DELETE FROM attendance_records WHERE employee_id = ? AND date = ?");
    
    stmt.run([employee_id, date], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        
        if (this.changes === 0) {
            res.status(404).json({ error: 'Registro no encontrado' });
            return;
        }
        
        res.json({
            success: true,
            message: 'Registro eliminado correctamente',
            changes: this.changes
        });
    });
    
    stmt.finalize();
});

// Manejo de cierre graceful
process.on('SIGINT', () => {
    console.log('Cerrando servidor...');
    db.close((err) => {
        if (err) {
            console.error('Error al cerrar la base de datos:', err.message);
        } else {
            console.log('Base de datos cerrada correctamente.');
        }
        process.exit(0);
    });
});

process.on('SIGTERM', () => {
    console.log('Cerrando servidor...');
    db.close((err) => {
        if (err) {
            console.error('Error al cerrar la base de datos:', err.message);
        } else {
            console.log('Base de datos cerrada correctamente.');
        }
        process.exit(0);
    });
});