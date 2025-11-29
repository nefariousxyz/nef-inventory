local QBCore = exports['qb-core']:GetCoreObject()

-- Mock Use Item
RegisterNetEvent('qb-modern-inventory:server:UseItem', function(item)
    local src = source
    local Player = QBCore.Functions.GetPlayer(src)
    if not Player or not item then return end

    -- In a real inventory, you would trigger the item's specific function here
    -- For QBCore standard:
    if QBCore.Functions.CanUseItem(item.name) then
        QBCore.Functions.UseItem(src, item.name)
    end
end)

-- Mock Give Item
RegisterNetEvent('qb-modern-inventory:server:GiveItem', function(targetId, item, amount)
    local src = source
    local Player = QBCore.Functions.GetPlayer(src)
    local Target = QBCore.Functions.GetPlayer(targetId)

    if Player and Target then
        if Player.Functions.RemoveItem(item.name, amount, item.slot) then
            Target.Functions.AddItem(item.name, amount)
            TriggerClientEvent('qb-modern-inventory:client:RefreshInventory', src)
            TriggerClientEvent('QBCore:Notify', src, "You gave an item", "success")
            TriggerClientEvent('QBCore:Notify', targetId, "You received an item", "success")
        end
    end
end)

-- Mock Drop Item
RegisterNetEvent('qb-modern-inventory:server:DropItem', function(item, amount)
    local src = source
    local Player = QBCore.Functions.GetPlayer(src)
    
    if Player.Functions.RemoveItem(item.name, amount, item.slot) then
        -- Logic to create a drop object on the ground (qb-target/prop)
        TriggerClientEvent('qb-modern-inventory:client:RefreshInventory', src)
    end
end)