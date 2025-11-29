# QB Modern Inventory

A sleek, modern inventory UI for QBCore Framework featuring a glassmorphism design and teal branding.

## Installation

1. Download and extract to your `resources` folder.
2. Ensure the folder name is `qb-modern-inventory`.
3. Add `ensure qb-modern-inventory` to your `server.cfg`.

## Dependencies

- qb-core
- qb-target (optional, for drop interactions)

## Configuration

Edit `config.lua` to change max weight, slot counts, and keybinds.

## Images

Place your item images in `html/img/`. The file name must match the item name in QBCore `shared/items.lua` (e.g., `sandwich.png`).

## Note

This resource provides the **UI and Interaction Layer**. It mocks backend logic (Use/Give/Drop) for demonstration. To make this a full replacement for `qb-inventory`, you must integrate the SQL queries and Stash logic found in `qb-inventory` into `server/main.lua`.