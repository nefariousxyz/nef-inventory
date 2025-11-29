const app = document.getElementById('app');
const playerGrid = document.getElementById('player-grid');
const groundGrid = document.getElementById('ground-grid');
const fastGrid = document.getElementById('fast-grid');

// Info Panel Elements
const infoPanel = document.getElementById('info-panel');
const emptyInfo = document.getElementById('empty-info');
const itemDetails = document.getElementById('item-details');
const amountInput = document.getElementById('amount-input');
const amountSlider = document.getElementById('amount-slider');

let currentInventory = [];
let selectedItem = null;

// Event Listener for NUI Messages
window.addEventListener('message', (event) => {
    const data = event.data;
    if (data.action === 'openInventory') {
        openInventory(data.data);
    } else if (data.action === 'closeInventory') {
        closeInventory();
    }
});

// Key Listener for ESC
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        fetch(`https://${GetParentResourceName()}/closeUI`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=UTF-8' },
            body: JSON.stringify({})
        });
    }
});

function openInventory(data) {
    app.style.display = 'flex';
    currentInventory = data.inventory;
    
    renderGrid(playerGrid, data.slots, data.inventory, 'player');
    renderGround(groundGrid, 20); // Mock ground slots
    renderFastSlots(5);
    
    updateWeight(data.currentWeight, data.maxWeight);
    resetInfoPanel();
}

function closeInventory() {
    app.style.display = 'none';
    resetInfoPanel();
}

function renderGrid(container, totalSlots, items, type) {
    container.innerHTML = '';
    for (let i = 1; i <= totalSlots; i++) {
        const slot = document.createElement('div');
        slot.classList.add('slot');
        slot.dataset.slot = i;
        
        // Find item in this slot
        // Note: QBCore items usually keyed by slot number in Lua table
        const item = Object.values(items).find(it => it.slot === i);

        if (item) {
            slot.innerHTML = `
                <span class="slot-weight">${(item.weight / 1000).toFixed(1)}</span>
                <img src="./img/${item.name}.png" onerror="this.src='./img/default.png'">
                <span class="slot-count">x${item.amount}</span>
            `;
            slot.onclick = () => selectItem(item, slot);
        }

        container.appendChild(slot);
    }
}

function renderGround(container, slots) {
    container.innerHTML = '';
    for (let i = 1; i <= slots; i++) {
        const slot = document.createElement('div');
        slot.classList.add('slot');
        // Mock empty ground for UI demo
        container.appendChild(slot);
    }
}

function renderFastSlots(count) {
    fastGrid.innerHTML = '';
    for (let i = 1; i <= count; i++) {
        const slot = document.createElement('div');
        slot.classList.add('fast-slot');
        slot.innerHTML = `<span class="key-number">${i}</span>`;
        fastGrid.appendChild(slot);
    }
}

function updateWeight(current, max) {
    const percentage = (current / max) * 100;
    const circle = document.getElementById('player-weight-circle');
    const radius = circle.r.baseVal.value;
    const circumference = radius * 2 * Math.PI;
    
    circle.style.strokeDasharray = `${circumference} ${circumference}`;
    const offset = circumference - (percentage / 100) * circumference;
    circle.style.strokeDashoffset = offset;

    document.getElementById('player-weight-text').innerText = `${(current/1000).toFixed(1)} / ${(max/1000).toFixed(0)}kg`;
}

function selectItem(item, element) {
    // Remove active class from all slots
    document.querySelectorAll('.slot').forEach(el => el.classList.remove('active'));
    element.classList.add('active');

    selectedItem = item;
    emptyInfo.style.display = 'none';
    itemDetails.style.display = 'flex';

    // Populate Info
    document.getElementById('info-name').innerText = item.label;
    document.getElementById('info-category').innerText = item.type || 'Item';
    document.getElementById('info-desc').innerText = item.description || 'No description available.';
    
    // Durability (Mock)
    const durability = item.info && item.info.quality ? item.info.quality : 100;
    document.getElementById('durability-text').innerText = durability + '%';
    document.getElementById('durability-fill').style.width = durability + '%';

    // Amount Logic
    amountInput.value = 1;
    amountInput.max = item.amount;
    amountSlider.max = item.amount;
    amountSlider.value = 1;
}

function resetInfoPanel() {
    selectedItem = null;
    emptyInfo.style.display = 'flex';
    itemDetails.style.display = 'none';
    document.querySelectorAll('.slot').forEach(el => el.classList.remove('active'));
}

// Slider & Input Sync
amountSlider.addEventListener('input', (e) => {
    amountInput.value = e.target.value;
});
amountInput.addEventListener('input', (e) => {
    let val = parseInt(e.target.value);
    if(val > selectedItem.amount) val = selectedItem.amount;
    if(val < 1) val = 1;
    amountSlider.value = val;
});

// Buttons
document.getElementById('btn-use').onclick = () => {
    if(!selectedItem) return;
    postData('useItem', { item: selectedItem, amount: 1 });
};

document.getElementById('btn-give').onclick = () => {
    if(!selectedItem) return;
    postData('giveItem', { item: selectedItem, amount: parseInt(amountInput.value) });
};

document.getElementById('btn-trash').onclick = () => {
    if(!selectedItem) return;
    postData('dropItem', { item: selectedItem, amount: parseInt(amountInput.value) });
};

function postData(endpoint, data) {
    fetch(`https://${GetParentResourceName()}/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=UTF-8' },
        body: JSON.stringify(data)
    }).then(resp => resp.text()).then(resp => {
        // Optional: Close inventory or refresh
    });
}