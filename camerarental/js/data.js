// Data Management using Backend API

// Initialize equipment data (No longer need to seed in localstorage)
function initEquipment() {
    // Migration logic if needed, otherwise empty
}

// Get all equipment
async function getAllEquipment() {
    const result = await apiCall('/equipment');
    return result.success ? result.data : [];
}

// Get equipment by ID
async function getEquipmentById(id) {
    const all = await getAllEquipment();
    // In our DB id is numeric, in frontend it was 'eq_...'
    // We should handle both or normalize. Backend returns int IDs.
    const numericId = typeof id === 'string' && id.startsWith('eq_') ? parseInt(id.replace('eq_', '')) : id;
    return all.find(eq => eq.id == numericId);
}

// Add Equipment
async function addEquipment(equipment) {
    const result = await apiCall('/equipment', 'POST', equipment);
    return result.success ? result.data : null;
}

// Update Equipment
async function updateEquipment(id, updatedData) {
    const numericId = typeof id === 'string' && id.startsWith('eq_') ? parseInt(id.replace('eq_', '')) : id;
    const result = await apiCall(`/equipment/${numericId}`, 'PUT', updatedData);
    return result.success;
}

// Delete Equipment
async function deleteEquipment(id) {
    const numericId = typeof id === 'string' && id.startsWith('eq_') ? parseInt(id.replace('eq_', '')) : id;
    const result = await apiCall(`/equipment/${numericId}`, 'DELETE');
    return result.success;
}

// Search equipment (can be local for now)
async function searchEquipment(query, category = 'all') {
    let equipment = await getAllEquipment();

    if (category !== 'all') {
        equipment = equipment.filter(eq => eq.category.toLowerCase() === category.toLowerCase());
    }

    if (query) {
        equipment = equipment.filter(eq =>
            eq.name.toLowerCase().includes(query.toLowerCase()) ||
            eq.description.toLowerCase().includes(query.toLowerCase())
        );
    }

    return equipment;
}

// Wishlist Management
async function addToWishlist(equipmentId) {
    const numericId = typeof equipmentId === 'string' && equipmentId.startsWith('eq_') ? parseInt(equipmentId.replace('eq_', '')) : equipmentId;
    const result = await apiCall('/wishlist', 'POST', { equipmentId: numericId });
    return result.success;
}

async function removeFromWishlist(equipmentId) {
    const numericId = typeof equipmentId === 'string' && equipmentId.startsWith('eq_') ? parseInt(equipmentId.replace('eq_', '')) : equipmentId;
    const result = await apiCall(`/wishlist/${numericId}`, 'DELETE');
    return result.success;
}

async function getWishlist() {
    const result = await apiCall('/wishlist');
    return result.success ? result.data : [];
}

async function isInWishlist(equipmentId) {
    const wishlist = await getWishlist();
    const numericId = typeof equipmentId === 'string' && equipmentId.startsWith('eq_') ? parseInt(equipmentId.replace('eq_', '')) : equipmentId;
    return wishlist.some(item => item.id == numericId);
}

// Order Management
async function createOrder(orderData) {
    // Normalize equipmentId for backend
    if (typeof orderData.equipmentId === 'string' && orderData.equipmentId.startsWith('eq_')) {
        orderData.equipmentId = parseInt(orderData.equipmentId.replace('eq_', ''));
    }

    const result = await apiCall('/orders', 'POST', orderData);
    return result;
}

async function getAllOrders() {
    const result = await apiCall('/orders');
    return result.success ? result.data : [];
}

async function getUserOrders() {
    // Backend handles filtering
    return await getAllOrders();
}

async function updateOrderStatus(orderId, status) {
    const numericId = typeof orderId === 'string' && orderId.startsWith('order_') ? parseInt(orderId.replace('order_', '')) : orderId;
    const result = await apiCall(`/orders/${numericId}`, 'PATCH', { status });
    return result.success;
}

// Notification System
async function getNotifications() {
    const result = await apiCall('/notifications');
    return result.success ? result.data : [];
}

async function getUsers() {
    const result = await apiCall('/admin/users');
    return result.success ? result.data : [];
}

async function addNotification(type, message, relatedId = null) {
    // Backend triggers most notifications automatically now. 
    // This could call a generic notification endpoint if needed.
    return true;
}

async function markNotificationAsRead(notificationId) {
    const result = await apiCall(`/notifications/${notificationId}`, 'PATCH');
    return result.success;
}

async function markAllNotificationsAsRead() {
    const result = await apiCall('/notifications/mark-all-read', 'POST');
    return result.success;
}

function getUnreadNotificationCount() {
    // This would need to be async now. Or we can fetch and cache.
    // For simplicity, pages will handle this via getNotifications().
    return 0;
}

// Late Fee Calculation (Helper remains synchronous)
function calculateLateFee(order) {
    const HOURLY_PENALTY = 50;
    const now = new Date();
    const endDate = new Date(order.endDate);
    endDate.setHours(23, 59, 59, 999);
    if (now <= endDate) return 0;
    const diffTime = now - endDate;
    const overdueHours = Math.ceil(diffTime / (1000 * 60 * 60));
    return overdueHours * HOURLY_PENALTY;
}

// Overdue rentals check (Should be triggered periodically or on dashboard load)
async function checkOverdueRentals() {
    const user = getCurrentUser();
    if (!user || user.role !== 'user') return;

    // Backend should ideally handle automatic overdue notifications.
    // We'll leave the trigger logic for the UI to call getNotifications().
}

// Run check on load (Removed as everything is now async and needs manual triggering)
/*
if (typeof getCurrentUser === 'function' && getCurrentUser()) {
    checkOverdueRentals();
}
*/
