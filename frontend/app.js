const API_URL = 'http://localhost:8000';

const SERVICE_ICONS = {
    'реснички': '👁️',
    'маникюр': '💅',
    'педикюр': '🦶',
    'спа-процедуры': '🌸',
    'укладка': '💇',
    'макияж': '💄'
};

function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    const text = document.getElementById('notificationText');

    text.textContent = message;
    notification.className = `notification ${type}`;
    notification.classList.add('show');

    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

function formatDateTime(dateTimeStr) {
    const date = new Date(dateTimeStr);
    return date.toLocaleString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function getServiceIcon(serviceType) {
    return SERVICE_ICONS[serviceType] || '✨';
}

async function loadAppointments() {
    const list = document.getElementById('appointmentsList');
    const filterDate = document.getElementById('filterDate').value;

    list.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i> Загружаем записи...</div>';

    try {
        const response = await fetch(`${API_URL}/appointments/`);
        const appointments = await response.json();

        let filteredAppointments = appointments;
        if (filterDate) {
            filteredAppointments = appointments.filter(apt =>
                apt.appointment_date.startsWith(filterDate)
            );
        }

        displayAppointments(filteredAppointments);
        updateStats(appointments);
    } catch (error) {
        list.innerHTML = '<div class="error">Ошибка загрузки записей</div>';
        console.error('Error loading appointments:', error);
        showNotification('Ошибка загрузки записей', 'error');
    }
}

function displayAppointments(appointments) {
    const list = document.getElementById('appointmentsList');

    if (appointments.length === 0) {
        list.innerHTML = '<div class="no-appointments">✨ Нет записей на выбранную дату ✨</div>';
        return;
    }

    list.innerHTML = appointments.map(apt => `
        <div class="appointment-item">
            <div class="appointment-header">
                <span class="client-name">${apt.client_name}</span>
                <span class="appointment-id">ID: ${apt.id}</span>
            </div>

            <div class="service-badge">${getServiceIcon(apt.service_type)} ${apt.service_type}</div>

            <div class="appointment-details">
                <div class="detail-item">
                    <i class="far fa-calendar"></i>
                    <span>${formatDateTime(apt.appointment_date)}</span>
                </div>

                ${apt.phone_number ? `
                <div class="detail-item">
                    <i class="fas fa-phone"></i>
                    <span>${apt.phone_number}</span>
                </div>
                ` : ''}

                ${apt.notes ? `
                <div class="detail-item">
                    <i class="fas fa-sticky-note"></i>
                    <span>${apt.notes}</span>
                </div>
                ` : ''}

                <div class="detail-item">
                    <i class="far fa-clock"></i>
                    <span>Создано: ${formatDateTime(apt.created_at)}</span>
                </div>
            </div>
        </div>
    `).join('');
}

function updateStats(appointments) {
    const today = new Date().toISOString().split('T')[0];

    document.getElementById('totalClients').textContent = appointments.length;

    const todayApps = appointments.filter(apt =>
        apt.appointment_date.startsWith(today)
    );
    document.getElementById('todayAppointments').textContent = todayApps.length;

    const serviceCount = {};
    appointments.forEach(apt => {
        serviceCount[apt.service_type] = (serviceCount[apt.service_type] || 0) + 1;
    });

    const popularService = Object.entries(serviceCount)
        .sort((a, b) => b[1] - a[1])[0];

    document.getElementById('popularService').textContent =
        popularService ? `${popularService[0]} (${popularService[1]})` : '-';
}

async function createAppointment(event) {
    event.preventDefault();

    const appointment = {
        client_name: document.getElementById('clientName').value,
        service_type: document.getElementById('serviceType').value,
        appointment_date: document.getElementById('appointmentDate').value + ':00',
        phone_number: document.getElementById('phoneNumber').value || null,
        notes: document.getElementById('notes').value || null
    };

    try {
        const response = await fetch(`${API_URL}/appointments/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(appointment)
        });

        if (response.ok) {
            showNotification('✨ Запись успешно создана! ✨');
            document.getElementById('appointmentForm').reset();
            loadAppointments();
        } else {
            showNotification('Ошибка при создании записи', 'error');
        }
    } catch (error) {
        console.error('Error creating appointment:', error);
        showNotification('Ошибка при создании записи', 'error');
    }
}

async function rescheduleAppointment() {
    const appointmentId = document.getElementById('appointmentId').value;
    const newDate = document.getElementById('newDate').value;

    if (!appointmentId || !newDate) {
        showNotification('Заполните ID записи и новую дату', 'error');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/appointments/${appointmentId}/date`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                appointment_date: newDate + ':00'
            })
        });

        if (response.ok) {
            showNotification('✨ Запись успешно перенесена! ✨');
            document.getElementById('appointmentId').value = '';
            document.getElementById('newDate').value = '';
            loadAppointments();
        } else {
            showNotification('Ошибка при переносе записи', 'error');
        }
    } catch (error) {
        console.error('Error rescheduling appointment:', error);
        showNotification('Ошибка при переносе записи', 'error');
    }
}

async function deleteAppointment() {
    const appointmentId = document.getElementById('appointmentId').value;

    if (!appointmentId) {
        showNotification('Введите ID записи для удаления', 'error');
        return;
    }

    if (!confirm(`Удалить запись #${appointmentId}?`)) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/appointments/${appointmentId}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            showNotification('🗑️ Запись успешно удалена!');
            document.getElementById('appointmentId').value = '';
            loadAppointments();
        } else {
            showNotification('Ошибка при удалении записи', 'error');
        }
    } catch (error) {
        console.error('Error deleting appointment:', error);
        showNotification('Ошибка при удалении записи', 'error');
    }
}

document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('appointmentForm').addEventListener('submit', createAppointment);

    const today = new Date().toISOString().split('T')[0];
    document.getElementById('filterDate').value = today;

    loadAppointments();

    setInterval(loadAppointments, 30000);
});