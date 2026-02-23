// Reusable UI Components

// Reusable UI Components

// Generate Sidebar Navigation
function generateSidebar(role, activePage) {
    const adminLinks = [
        { icon: '📊', text: 'Dashboard', href: '/admin/dashboard.html', page: 'dashboard' },
        { icon: '📦', text: 'Orders', href: '/admin/orders.html', page: 'orders' },
        { icon: '📷', text: 'Equipment', href: '/admin/equipment.html', page: 'equipment' },
        { icon: '👥', text: 'Users', href: '/admin/users.html', page: 'users' }
    ];

    const userLinks = [
        { icon: '🏠', text: 'Dashboard', href: '/user/dashboard.html', page: 'dashboard' },
        { icon: '📷', text: 'Equipment', href: '/user/equipment.html', page: 'equipment' },
        { icon: '📦', text: 'My Orders', href: '/user/orders.html', page: 'orders' },
        { icon: '❤️', text: 'Wishlist', href: '/user/wishlist.html', page: 'wishlist' },
        { icon: '👤', text: 'Profile', href: '/user/profile.html', page: 'profile' }
    ];

    const links = role === 'admin' ? adminLinks : userLinks;
    const user = getCurrentUser();

    return `
        <div class="sidebar border-r border-white/10 h-full flex flex-col justify-between">
            <div class="p-6">
                <a href="/" class="flex items-center gap-2 mb-8 group">
                    <span class="text-2xl animate-bounce">🎥</span>
                    <span class="font-display font-bold text-xl tracking-wider text-white group-hover:text-Camera transition-colors">
                        Camera<span class="text-action">RENTAL</span>
                    </span>
                </a>
                <p class="text-gray-500 text-xs uppercase tracking-wider font-bold mb-4 px-2">${role === 'admin' ? 'Admin Panel' : 'User Portal'}</p>
            </div>
            
            <nav class="flex-1 px-4 space-y-2">
                ${links.map(link => `
                    <a href="${link.href}" class="flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${activePage === link.page ? 'bg-action text-white shadow-lg shadow-action/20' : 'text-gray-400 hover:bg-white/5 hover:text-white'}">
                        <span class="text-xl group-hover:scale-110 transition-transform">${link.icon}</span>
                        <span class="font-medium">${link.text}</span>
                    </a>
                `).join('')}
            </nav>
            
            <div class="p-6 mt-auto">
                <div class="glass-card rounded-xl p-4 mb-4 border border-white/5">
                    <div class="flex items-center gap-3 mb-3">
                        <div class="w-10 h-10 rounded-full bg-gradient-to-br from-action to-Camera flex items-center justify-center text-black font-bold text-lg">
                            ${(user.name || user.username).charAt(0).toUpperCase()}
                        </div>
                        <div class="overflow-hidden">
                            <p class="text-white text-sm font-bold truncate">${user.name || user.username}</p>
                            <p class="text-gray-500 text-xs truncate">${user.email}</p>
                        </div>
                    </div>
                </div>
                <button onclick="logout()" class="w-full bg-white/5 hover:bg-red-500/20 hover:text-red-500 text-gray-400 font-medium py-3 px-4 rounded-xl transition-all duration-300 border border-white/5 hover:border-red-500/50 flex items-center justify-center gap-2">
                    <i class="fas fa-sign-out-alt"></i> Logout
                </button>
            </div>
        </div>
    `;
}

// Generate Equipment Card
function generateEquipmentCard(equipment, inWishlist = false, isAdmin = false) {

    // Use image if available, otherwise fallback (though we expect images now)
    const imageContent = equipment.image
        ? `<img src="${equipment.image}" alt="${equipment.name}" class="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500">`
        : `<div class="text-6xl group-hover:scale-110 transition-transform duration-500">📷</div>`;

    return `
        <div class="glass-card equipment-card group fade-in flex flex-col h-full relative overflow-hidden">
            <div class="relative h-48 bg-cinema-medium flex items-center justify-center group-hover:bg-cinema-light transition-colors overflow-hidden">
                ${imageContent}
                
                ${!isAdmin ? `
                    <button onclick="toggleWishlist('${equipment.id}')" class="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 backdrop-blur-sm text-white flex items-center justify-center hover:bg-action hover:text-white transition-all duration-300 z-20 ${inWishlist ? 'text-action' : ''}" id="wishlist-${equipment.id}">
                        ${inWishlist ? '<i class="fas fa-heart"></i>' : '<i class="far fa-heart"></i>'}
                    </button>
                ` : ''}

                <div class="equipment-card-overlay">
                    ${!isAdmin && equipment.available ? `
                        <button onclick="rentEquipment('${equipment.id}')" class="absolute right-0 top-1/2 -translate-y-1/2 bg-action text-white font-bold py-3 px-5 rounded-l-lg shadow-xl translate-x-full group-hover:translate-x-0 transition-transform duration-300 pointer-events-auto flex flex-col items-center justify-center leading-tight hover:bg-orange-600">
                            <span>Rent</span>
                            <span>Now</span>
                        </button>
                    ` : ''}
                </div>
            </div>

            ${isAdmin ? `
                <div class="absolute top-3 right-3 flex gap-2 z-20">
                    <button onclick="editEquipment('${equipment.id}')" class="w-8 h-8 rounded-full bg-blue-500/80 hover:bg-blue-600 text-white flex items-center justify-center backdrop-blur-sm transition-all shadow-lg" title="Edit">
                        <i class="fas fa-pen text-xs"></i>
                    </button>
                    <button onclick="deleteEquipmentConfirm('${equipment.id}')" class="w-8 h-8 rounded-full bg-red-500/80 hover:bg-red-600 text-white flex items-center justify-center backdrop-blur-sm transition-all shadow-lg" title="Delete">
                        <i class="fas fa-trash text-xs"></i>
                    </button>
                </div>
            ` : ''}
            
            <div class="p-5 flex-1 flex flex-col">
                <div class="flex justify-between items-start mb-2">
                    <h3 class="text-lg font-bold text-white group-hover:text-Camera transition-colors line-clamp-1">${equipment.name}</h3>
                    <span class="bg-white/10 text-gray-300 text-[10px] font-bold px-2 py-1 rounded border border-white/5 uppercase tracking-wider">${equipment.category}</span>
                </div>
                
                <p class="text-gray-400 text-sm mb-4 line-clamp-2 flex-1">${equipment.description}</p>
                
                <div class="mb-4 flex flex-wrap gap-1">
                    ${equipment.specs && equipment.specs.slice(0, 3).map(spec => `
                        <span class="inline-block bg-black/30 text-gray-500 text-[10px] px-2 py-1 rounded border border-white/5">${spec}</span>
                    `).join('')}
                </div>
                
                <div class="flex items-center justify-between pt-4 border-t border-white/10 mt-auto">
                    <div>
                        <span class="text-xl font-bold text-Camera">₹${equipment.price}</span>
                        <span class="text-gray-600 text-xs">/${equipment.price_unit}</span>
                    </div>
                    ${equipment.available ?
            '<span class="text-[10px] text-green-400 flex items-center gap-1 bg-green-400/5 px-2 py-1 rounded border border-green-400/20"><i class="fas fa-circle text-[8px]"></i> Available</span>' :
            '<span class="text-[10px] text-red-400 flex items-center gap-1 bg-red-400/5 px-2 py-1 rounded border border-red-400/20"><i class="fas fa-circle text-[8px]"></i> Unavailable</span>'
        }
                </div>
            </div>
        </div>
    `;
}

// Generate Order Card
function generateOrderCard(order, isAdmin = false) {
    const statusConfig = {
        pending: { color: 'yellow', icon: 'clock' },
        confirmed: { color: 'blue', icon: 'check-circle' },
        rented: { color: 'orange', icon: 'Camera' },
        completed: { color: 'green', icon: 'flag-checkered' },
        cancelled: { color: 'red', icon: 'ban' }
    };

    const config = statusConfig[order.status] || statusConfig.pending;
    const date = new Date(order.createdAt);

    return `
        <div class="glass-card p-4 rounded-xl fade-in border-l-4 border-${config.color}-500 mb-3">
            <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-2 mb-3">
                <div>
                    <div class="flex items-center gap-2 mb-0.5">
                        <h3 class="text-base font-bold text-white">Order #${String(order.id).padStart(4, '0')}</h3>
                        <span class="bg-${config.color}-500/10 text-${config.color}-500 text-[10px] font-bold px-1.5 py-0.5 rounded border border-${config.color}-500/20 uppercase flex items-center gap-1">
                            <i class="fas fa-${config.icon}"></i> ${order.status}
                        </span>
                    </div>
                    <p class="text-[11px] text-gray-500"><i class="far fa-calendar-alt mr-1"></i> ${date.toLocaleDateString()} at ${date.toLocaleTimeString()}</p>
                </div>
                <div class="text-right">
                    <span class="text-xl font-bold text-Camera">₹${order.totalPrice}</span>
                </div>
            </div>
            
            <div class="bg-black/20 rounded-lg p-3 mb-2 border border-white/5">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 bg-cinema-medium rounded-lg flex items-center justify-center text-xl">
                        📷
                    </div>
                    <div class="flex-1">
                        <p class="text-sm font-bold text-gray-200 leading-tight">${order.equipmentName}</p>
                        <p class="text-[11px] text-gray-500 mt-0.5"><i class="far fa-clock mr-1"></i> ${order.startDate} to ${order.endDate}</p>
                        <p class="text-xs text-action font-medium mt-1"><i class="fas fa-wallet mr-1"></i> ${order.paymentMethod || 'Cash on Delivery'}</p>
                    </div>
                </div>
                
                ${isAdmin ? `
                <div class="mt-2 pt-2 border-t border-white/5 flex items-center gap-2">
                     <div class="w-6 h-6 rounded-full bg-gradient-to-br from-action to-Camera flex items-center justify-center text-black font-bold text-[10px]">
                        ${order.userName.charAt(0)}
                    </div>
                    <div>
                        <p class="text-xs text-white leading-none">${order.userName}</p>
                        <p class="text-[10px] text-gray-500">${order.userEmail}</p>
                    </div>
                </div>
                ` : ''}
            </div>
            
            ${isAdmin ? `
                <div class="flex justify-end gap-2">
                    <select onchange="updateStatus('${order.id}', this.value)" class="bg-black/30 border border-white/10 text-white text-xs rounded-lg focus:ring-action focus:border-action block px-2 py-1.5">
                        <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Pending</option>
                        <option value="confirmed" ${order.status === 'confirmed' ? 'selected' : ''}>Confirmed</option>
                        <option value="rented" ${order.status === 'rented' ? 'selected' : ''}>Rented (Active)</option>
                        <option value="completed" ${order.status === 'completed' ? 'selected' : ''}>Completed</option>
                        <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
                    </select>
                </div>
            ` : ''}
        </div>
    `;
}

// Generate Stats Card
function generateStatsCard(icon, title, value, colorClassName = 'text-action') {
    // Extract color name if distinct color classes were passed (handling legacy calls)
    let textColorClass = colorClassName;
    if (colorClassName === 'orange') textColorClass = 'text-action';

    return `
        <div class="glass-card p-6 rounded-xl hover:bg-white/5 transition-colors duration-300">
            <div class="flex items-center justify-between">
                <div>
                    <p class="text-gray-400 text-sm font-medium mb-1 uppercase tracking-wider">${title}</p>
                    <h3 class="text-3xl font-bold text-white">${value}</h3>
                </div>
                <div class="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-2xl ${textColorClass}">
                    ${icon}
                </div>
            </div>
        </div>
    `;
}

// Toast Notification
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    const bgColor = type === 'success' ? 'bg-green-500' : 'bg-red-500';
    toast.className = `fixed top-6 right-6 px-6 py-4 rounded-xl text-white font-medium shadow-2xl z-[100] ${bgColor} flex items-center gap-3 animate-float`;
    toast.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
        <span>${message}</span>
    `;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(-20px)';
        toast.style.transition = 'all 0.5s ease';
        setTimeout(() => toast.remove(), 500);
    }, 3000);
}

// Modal
function showModal(title, content, onConfirm = null) {
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[100] p-4';
    modal.innerHTML = `
        <div class="glass-card rounded-2xl p-8 max-w-md w-full border border-white/10 shadow-2xl transform scale-100 transition-all">
            <h3 class="text-2xl font-bold text-white mb-4 font-display">${title}</h3>
            <div class="mb-8 text-gray-300">${content}</div>
            <div class="flex justify-end gap-3">
                <button onclick="this.closest('.fixed').remove()" class="px-6 py-2 rounded-lg border border-white/10 text-white hover:bg-white/5 transition-colors">Cancel</button>
                ${onConfirm ? '<button onclick="confirmModal()" class="btn-primary">Confirm</button>' : ''}
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    if (onConfirm) {
        window.confirmModal = () => {
            onConfirm();
            modal.remove();
        };
    }
}
// Notification UI System
function setupNotificationSystem() {
    const btn = document.getElementById('notificationBtn');
    if (!btn) return;

    // Initial badge update
    updateNotificationBadge();

    // Toggle dropdown on click
    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const existingDropdown = document.getElementById('notificationDropdown');

        if (existingDropdown) {
            existingDropdown.remove();
        } else {
            renderNotificationsDropdown(btn);
        }
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', () => {
        const dropdown = document.getElementById('notificationDropdown');
        if (dropdown) dropdown.remove();
    });
}

function updateNotificationBadge() {
    const btn = document.getElementById('notificationBtn');
    if (!btn) return;

    const count = getUnreadNotificationCount();
    const badge = btn.querySelector('span'); // The span inside the button

    if (count > 0) {
        if (!badge) {
            const newBadge = document.createElement('span');
            newBadge.className = 'absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full border-2 border-black';
            btn.appendChild(newBadge);
        } else {
            badge.style.display = 'block';
        }

        // Optional: animate bell if new notifications
        if (count > 0) {
            // btn.classList.add('animate-bounce'); // Might be too annoying
        }
    } else {
        if (badge) badge.style.display = 'none';
    }
}

function renderNotificationsDropdown(btn) {
    const notifications = getNotifications();

    const dropdown = document.createElement('div');
    dropdown.id = 'notificationDropdown';
    dropdown.className = 'absolute right-0 mt-2 w-80 md:w-96 glass-card rounded-xl border border-white/10 shadow-2xl z-50 overflow-hidden';
    // Position it relative to the button container or body
    // Using simple absolute positioning assuming common parent. 
    // Ideally user sets 'relative' on parent, but we can fix position if needed.

    // Header
    const header = `
        <div class="p-4 border-b border-white/10 flex justify-between items-center bg-black/40">
            <h3 class="font-bold text-white">Notifications</h3>
            ${notifications.length > 0 ?
            `<button onclick="markAllReadAndRefresh()" class="text-xs text-action hover:text-white transition-colors">Mark all read</button>`
            : ''}
        </div>
    `;

    // List
    let content = '';
    if (notifications.length === 0) {
        content = `
            <div class="p-8 text-center text-gray-500">
                <i class="far fa-bell-slash text-2xl mb-2 opacity-50"></i>
                <p class="text-sm">No notifications yet</p>
            </div>
        `;
    } else {
        content = `<div class="max-h-96 overflow-y-auto scrollbar-thin">`;
        content += notifications.map(n => {
            const iconConfig = {
                info: { icon: 'info-circle', color: 'text-blue-400', bg: 'bg-blue-400/10' },
                success: { icon: 'check-circle', color: 'text-green-400', bg: 'bg-green-400/10' },
                warning: { icon: 'exclamation-triangle', color: 'text-Camera', bg: 'bg-Camera/10' },
                error: { icon: 'exclamation-circle', color: 'text-red-500', bg: 'bg-red-500/10' }
            };
            const config = iconConfig[n.type] || iconConfig.info;

            return `
                <div class="p-4 border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer relative group ${n.read ? 'opacity-60' : 'bg-white/2'}" onclick="handleNotificationClick('${n.id}')">
                    <div class="flex gap-3">
                        <div class="mt-1 flex-shrink-0 w-8 h-8 rounded-full ${config.bg} ${config.color} flex items-center justify-center">
                            <i class="fas fa-${config.icon}"></i>
                        </div>
                        <div class="flex-1">
                            <p class="text-sm text-gray-200 leading-snug mb-1">${n.message}</p>
                            <p class="text-[10px] text-gray-500">${new Date(n.createdAt).toLocaleDateString()} ${new Date(n.createdAt).toLocaleTimeString()}</p>
                        </div>
                        ${!n.read ? `<div class="w-2 h-2 rounded-full bg-action mt-2"></div>` : ''}
                    </div>
                </div>
            `;
        }).join('');
        content += `</div>`;
    }

    dropdown.innerHTML = header + content;

    // Append to button's parent which should be the container
    btn.parentElement.classList.add('relative'); // Ensure parent is relative
    btn.parentElement.appendChild(dropdown);

    // Stop propagation within dropdown
    dropdown.addEventListener('click', (e) => e.stopPropagation());
}

// Helper to handle clicks
function handleNotificationClick(id) {
    markNotificationAsRead(id);
    updateNotificationBadge();
    const dropdown = document.getElementById('notificationDropdown');
    // We could either close it or just refresh it. Let's refresh line item style or whole list.
    // Easiest is to close for now, or re-render.
    // Let's re-render to show read state
    if (dropdown) {
        dropdown.remove();
        const btn = document.getElementById('notificationBtn');
        renderNotificationsDropdown(btn);
    }
}

function markAllReadAndRefresh() {
    markAllNotificationsAsRead();
    updateNotificationBadge();
    const dropdown = document.getElementById('notificationDropdown');
    if (dropdown) {
        dropdown.remove();
        const btn = document.getElementById('notificationBtn');
        renderNotificationsDropdown(btn);
    }
}
