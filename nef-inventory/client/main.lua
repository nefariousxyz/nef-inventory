local QBCore = exports['qb-core']:GetCoreObject()
local isInventoryOpen = false

-- Function to open inventory
local function OpenInventory()
    local playerData = QBCore.Functions.GetPlayerData()
    local items = playerData.items or {}
    
    -- Calculate Weight (Mock calculation, usually done server side)
    local currentWeight = 0
    for _, item in pairs(items) do
        if item then
            currentWeight = currentWeight + (item.weight * item.amount)
        end
    end

    SetNuiFocus(true, true)
    SendNUIMessage({
        action = "openInventory",
        data = {
            inventory = items,
            maxWeight = Config.MaxWeight,
            currentWeight = currentWeight,
            slots = Config.Slots,
            playerName = playerData.charinfo.firstname .. " " .. playerData.charinfo.lastname
        }
    })
    isInventoryOpen = true
    TriggerScreenblurFadeIn(250)
end

local function CloseInventory()
    SetNuiFocus(false, false)
    SendNUIMessage({
        action = "closeInventory"
    })
    isInventoryOpen = false
    TriggerScreenblurFadeOut(250)
end

-- Command and Keymapping
RegisterCommand('inventory', function()
    if not isInventoryOpen then
        OpenInventory()
    else
        CloseInventory()
    end
end)
RegisterKeyMapping('inventory', 'Open Inventory', 'keyboard', Config.OpenKey)

-- NUI Callbacks
RegisterNUICallback('closeUI', function(_, cb)
    CloseInventory()
    cb('ok')
end)

RegisterNUICallback('useItem', function(data, cb)
    TriggerServerEvent('qb-modern-inventory:server:UseItem', data.item)
    cb('ok')
end)

RegisterNUICallback('giveItem', function(data, cb)
    -- Logic to find closest player would go here
    local player, distance = QBCore.Functions.GetClosestPlayer()
    if player ~= -1 and distance < 2.5 then
        local playerId = GetPlayerServerId(player)
        TriggerServerEvent('qb-modern-inventory:server:GiveItem', playerId, data.item, data.amount)
    else
        QBCore.Functions.Notify("No one nearby", "error")
    end
    cb('ok')
end)

RegisterNUICallback('dropItem', function(data, cb)
    TriggerServerEvent('qb-modern-inventory:server:DropItem', data.item, data.amount)
    cb('ok')
end)

-- Event to refresh inventory after actions
RegisterNetEvent('qb-modern-inventory:client:RefreshInventory', function()
    if isInventoryOpen then
        OpenInventory()
    end
end)